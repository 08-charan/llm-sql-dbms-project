import psycopg2

# Database connection details (update password if you set one)
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "placement_db",
    "user": "postgres",
    "password": "Sai@510433"
}

try:
    # 1. Connect to the database
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor()

    # 2. Execute a test query
    print("Connected successfully! Fetching companies...")
    cursor.execute("SELECT name, sector FROM companies;")
    
    # 3. Print the results
    companies = cursor.fetchall()
    for company in companies:
        print(f"- {company[0]} ({company[1]})")

    # 4. Close the connection
    cursor.close()
    conn.close()

except Exception as e:
    print(f"Uh oh, connection failed: {e}")