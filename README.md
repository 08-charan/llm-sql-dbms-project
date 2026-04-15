# 🎓 LLM-Based Natural Language to SQL Query System
**IIT Kharagpur — CS DBMS Lab Term Project (Project #31)**

A full-stack, AI-powered Natural Language Interface (NLI) that translates plain English questions into executable SQL queries for the Career Development Centre (CDC) placement database. This system democratises data access, allowing non-technical stakeholders to query complex relational data without knowing SQL.

## ✨ Features
* **Natural Language Processing:** Translates plain English into precise PostgreSQL queries using LLaMA 3.
* **Intelligent Domain Routing:** Automatically intercepts out-of-domain queries (e.g., greetings, random questions) at the FastAPI layer, saving inference time and preventing DB errors.
* **Enterprise-Grade Security:** Utilizes a dedicated `cdc_ai_user` PostgreSQL role with strict read-only (`SELECT`) privileges to physically prevent AI-hallucinated destructive operations (DROP, DELETE, UPDATE).
* **High-Speed Inference:** Achieves 0.5–2 second query generation times using the Groq API (LPU inference).
* **Automated Benchmarking:** Includes a custom evaluation suite validating 50 edge-case and complex JOIN queries with an execution accuracy of 92%.

## 🛠️ Technology Stack
* **Frontend:** React.js (Dark Mode UI)
* **Backend:** Python, FastAPI, Uvicorn
* **Database:** PostgreSQL 16, psycopg2
* **LLM Engine:** LLaMA 3 (via Groq API / Local Ollama)

## 🗄️ Database Architecture
The system operates on a normalised 5-table relational schema designed to track the placement ecosystem:
1. `students` - Demographics and academic metrics.
2. `skills` - Technical competencies (Linked via Many-to-Many).
3. `companies` - Corporate data (Tier, Sector).
4. `drives` - Placement events and role requirements.
5. `offers` - The central fact table linking students, drives, and CTC.

*Database optimized with B-Tree Indexes on frequently queried columns and strict CHECK constraints (e.g., CGPA boundaries, valid Company Tiers).*

## 🚀 Quick Start Guide

### 1. Database Setup
1. Create a PostgreSQL database named `placement_db`.
2. Create a read-only role for the AI:
   ```sql
   CREATE ROLE cdc_ai_user WITH LOGIN PASSWORD 'your_password';
   GRANT CONNECT ON DATABASE placement_db TO cdc_ai_user;
   GRANT SELECT ON ALL TABLES IN SCHEMA public TO cdc_ai_user;