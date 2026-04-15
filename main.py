import re
import psycopg2
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# --- 1. App Initialization ---
app = FastAPI(title="IIT KGP Placement NL-to-SQL API")

# We need CORS so your React frontend can talk to this backend later
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows requests from any frontend for local testing
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. Configurations ---
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "placement_db", # Change to 'placement_db' if you created one
    "user": "cdc_ai_user",
    "password": "kgp_secure_123" # Replace with your password
}

#OLLAMA_URL = "http://localhost:11434/api/generate"
#OLLAMA_MODEL = "qwen2.5-coder:3b"
# --- GROQ (ACTIVATED FOR BLAZING FAST DEMO) ---
GROQ_API_KEY = "YOUR_API_KEY_HERE"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama3-8b-8192" # Groq's super-fast Llama 3


# --- 3. Request & Response Models ---
class QueryRequest(BaseModel):
    question: str

class QueryResponse(BaseModel):
    question: str
    sql_query: str
    results: list
    row_count: int
    success: bool
    error_message: str = ""

# --- 4. The LLM Logic ---
def build_prompt(question):
    schema = """
    TABLE: students (student_id, name, roll_number, branch, degree, cgpa, year)
    TABLE: companies (company_id, name, sector, hq_city, tier)
    TABLE: drives (drive_id, company_id, drive_date, drive_type, roles, min_cgpa)
    TABLE: offers (offer_id, student_id, drive_id, ctc_lpa, offer_date, offer_type)
    TABLE: skills (skill_id, student_id, skill_name, proficiency)
    """
    examples = """
    EXAMPLE 1:
    Question: How many students got offers above 20 LPA?
    SQL: SELECT COUNT(*) FROM offers WHERE ctc_lpa > 20;
    
    EXAMPLE 2:
    Question: Which companies are visiting for on-campus drives?
    SQL: SELECT c.name FROM drives d JOIN companies c ON d.company_id = c.company_id WHERE d.drive_type ILIKE '%on-campus%';
    
    EXAMPLE 3:
    Question: How many students got an offer from Google?
    SQL: SELECT COUNT(DISTINCT o.student_id) FROM offers o JOIN drives d ON o.drive_id = d.drive_id JOIN companies c ON d.company_id = c.company_id WHERE c.name ILIKE '%Google%';
    """  
    return f"""You are an expert PostgreSQL developer. Given this database schema:
    {schema}
    
    Here are examples of how you must format your queries:
    {examples}
    
    CRITICAL RULES:
    1. NEVER multiply LPA by 100000. The ctc_lpa column is already in Lakhs (e.g., 30 LPA = 30).
    2. Generate ONLY the raw SQL query. Do not explain. Do not use markdown backticks.
    3. Company names (like Google, Microsoft) belong in the companies table. Skill names (like Python, Java) belong in the skills table. Never confuse them.
    4. The tier column is an INTEGER. For 'Tier 1' or 'Tier 3', just use the numbers 1 or 3 (e.g., tier = 1).
    5. Do not use table aliases. Always use the full table name (e.g., students.name).
    6. The proficiency column in the skills table is TEXT (e.g., 'Beginner', 'Intermediate', 'Expert'). NEVER treat it as an integer or compare it to numbers.
    7: If a question is only about skills (e.g., "Who knows React?"), only join the students and skills tables. Do not join offers or drives unless specifically asked about placements or companies.
    8: NEVER use the MySQL YEAR() or MONTH() functions. You are writing for PostgreSQL. Always use EXTRACT(YEAR FROM column_name).
    9: If you use a table alias in the WHERE or SELECT clause (like o.ctc_lpa), you MUST explicitly declare that alias in the FROM or JOIN clause (e.g., FROM offers o).
    Question: {question}
    SQL:"""


def get_sql_from_llm(question):
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": "llama-3.1-8b-instant", # <-- Updated to Groq's newest, safest model ID
        "messages": [
            {"role": "user", "content": build_prompt(question)}
        ],
        "temperature": 0.0
    }
    
    response = requests.post(GROQ_URL, headers=headers, json=payload)
    
    # --- NEW: Smart Error Handling ---
    if response.status_code != 200:
        # This will print the EXACT reason Groq rejected it into your terminal
        print("🚨 GROQ API ERROR:", response.text) 
        raise Exception(f"Groq API Error: {response.json().get('error', {}).get('message', 'Unknown Error')}")
    # ---------------------------------
    
    # Extract the text from Groq's JSON response
    sql = response.json()["choices"][0]["message"]["content"].strip()
    
    # Clean up any markdown blocks the AI tries to add
    sql = re.sub(r"```sql\s*", "", sql, flags=re.IGNORECASE)
    sql = re.sub(r"```\s*", "", sql)
    
    return sql.strip()

"""def get_sql_from_llm(question):
    payload = {
    "model": OLLAMA_MODEL,
    "prompt": build_prompt(question),
    "stream": False,
    "options": {
        "temperature": 0.0,
        "num_ctx": 1024  # Add this line! (Default is usually 4096+)
    }
}
    response = requests.post(OLLAMA_URL, json=payload)
    response.raise_for_status()
    sql = response.json().get("response", "").strip()
    sql = re.sub(r"```sql\s*", "", sql, flags=re.IGNORECASE)
    sql = re.sub(r"```\s*", "", sql)
    return sql.strip()"""

# --- 5. Database Execution ---
def execute_sql(sql):
    conn = psycopg2.connect(**DB_CONFIG)
    try:
        cursor = conn.cursor()
        cursor.execute(sql)
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        return [dict(zip(columns, row)) for row in rows]
    finally:
        cursor.close()
        conn.close()

# --- 6. The API Endpoints ---
@app.get("/health")
def health_check():
    return {"status": "Backend is running flawlessly, Nani!"}

@app.post("/query", response_model=QueryResponse)
def process_query(request: QueryRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # --- UPGRADED: Domain Keyword Router ---
    user_q = request.question.lower().strip()
    
    # 1. Is it a simple greeting?
    is_greeting = user_q in ["hi", "hello", "hey", "hii", "good morning", "good evening"]
    
    # 2. Does it contain database keywords?
    domain_keywords = [
        "student", "company", "companies", "drive", "offer", "package", "lpa", 
        "cgpa", "branch", "tier", "skill", "placed", "highest", "average", "ctc",
        "react", "python", "java", "c++", "department", "name", "who", "how many", "list"
    ]
    is_in_domain = any(keyword in user_q for keyword in domain_keywords)
    
    # If it is a greeting OR completely out of domain (like "how to cook pasta"), intercept it!
    if is_greeting or not is_in_domain:
        return QueryResponse(
            question=request.question,
            sql_query="-- Intercepted by FastAPI Domain Filter",
            results=[
                {
                    "message": "Hello 👋 I am your CDC Placement Intelligence assistant. Ask me about students, companies, offers, CTC, or skills."
                }
            ],
            row_count=1,
            success=True
        )
    # ---------------------------------------

    try:
        # Step A: Get SQL from LLM
        generated_sql = get_sql_from_llm(request.question)

        # Step B: Basic Safety Check
        if not generated_sql.upper().startswith("SELECT"):
            return QueryResponse(
                question=request.question,
                sql_query=generated_sql,
                results=[],
                row_count=0,
                success=False,
                error_message="LLM did not generate a SELECT query."
            )

        # Step C: Execute on DB
        results = execute_sql(generated_sql)

        return QueryResponse(
            question=request.question,
            sql_query=generated_sql,
            results=results,
            row_count=len(results),
            success=True
        )

    except Exception as e:
        return QueryResponse(
            question=request.question,
            sql_query=generated_sql if 'generated_sql' in locals() else "",
            results=[],
            row_count=0,
            success=False,
            error_message=str(e)
        )