import psycopg2
import requests
import re

# 1. Database & LLM Configuration
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "placement_db", # Change if you used 'placement_db'
    "user": "postgres",
    "password": "Sai@510433" # Replace with your password
}

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3"

# 2. The Prompt Engineer: Giving the LLM your schema AND examples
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
    """
    
    return f"""You are an expert PostgreSQL developer. 
    Given this database schema:
    {schema}
    
    Here are examples of how you must format your queries:
    {examples}
    
    CRITICAL RULES:
    1. NEVER multiply LPA by 100000. The ctc_lpa column is already in Lakhs (e.g., 30 LPA = 30).
    2. Generate ONLY the raw SQL query. Do not explain. Do not use markdown backticks.
    
    Question: {question}
    SQL:"""""
# 3. Generate SQL using Ollama
def get_sql_from_llm(question):
    print("Thinking...")
    prompt = build_prompt(question)
    
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": 0.0} # Keep it strict and logical
    }
    
    response = requests.post(OLLAMA_URL, json=payload)
    response.raise_for_status()
    
    # Clean up the output to get just the raw SQL
    sql = response.json().get("response", "").strip()
    sql = re.sub(r"```sql\s*", "", sql, flags=re.IGNORECASE)
    sql = re.sub(r"```\s*", "", sql)
    
    print(f"\nGenerated SQL:\n{sql}\n")
    return sql.strip()

# 4. Execute the SQL on your database
def run_query(sql):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute(sql)
        
        # Get column names
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        
        print("Results:")
        print(" | ".join(columns))
        print("-" * 40)
        for row in rows:
            print(" | ".join(str(item) for item in row))
            
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Database Error: {e}")

# 5. The Main Loop
if __name__ == "__main__":
    print("\n--- IIT KGP Placement Query System ---")
    print("Type 'exit' to quit.\n")
    
    while True:
        user_question = input("\nAsk a question: ")
        if user_question.lower() == 'exit':
            break
            
        generated_sql = get_sql_from_llm(user_question)
        
        # Basic safety check
        if generated_sql.upper().startswith("SELECT"):
            run_query(generated_sql)
        else:
            print("Error: The LLM did not generate a valid SELECT query.")