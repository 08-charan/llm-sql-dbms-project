import requests
import json
import time

# Point this to your running FastAPI server
API_URL = "http://localhost:8000/query"

def run_benchmark():
    # 1. Load the test questions
    try:
        with open("benchmark.json", "r") as f:
            tests = json.load(f)
    except FileNotFoundError:
        print("Error: Could not find benchmark.json")
        return

    passed = 0
    total = len(tests)

    print(f"\n🚀 Starting IIT KGP Automated Benchmark on {total} questions...\n")
    print("-" * 60)

    # 2. Loop through each question and test the AI
    for test in tests:
        print(f"[{test['difficulty']}] Q: {test['question']}")
        
        try:
            # Send the request to your backend
            response = requests.post(API_URL, json={"question": test['question']})
            data = response.json()
            
            # Check if the LLM successfully wrote valid SQL
            if data.get("success"):
                print(f"  ✅ PASS | Rows Returned: {data['row_count']}")
                print(f"  🔍 SQL: {data['sql_query']}\n")
                passed += 1
            else:
                print(f"  ❌ FAIL | Error: {data.get('error_message')}\n")
                
        except Exception as e:
            print(f"  ⚠️ SERVER ERROR: Make sure FastAPI is running. ({e})\n")
        
        # --- UPDATED: Pause for 5 seconds to bypass Groq API Rate Limits ---
        time.sleep(5) 

    # 3. Calculate Final Score
    accuracy = (passed / total) * 100
    print("-" * 60)
    print(f"🏆 FINAL ACCURACY SCORE: {passed}/{total} ({accuracy:.1f}%)")
    print("-" * 60)

if __name__ == "__main__":
    run_benchmark()