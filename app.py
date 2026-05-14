from flask import Flask, render_template, request, jsonify, session
from pymongo import MongoClient
import mysql.connector
from datetime import datetime
import os
import pymysql

app = Flask(__name__)
app.secret_key = "medilense_secure_key_123" # Session tracking ke liye

# --- 1. MONGODB CONFIGURATION (For Contact Queries) ---
try:
    mongo_client = MongoClient("mongodb://localhost:27017/")
    mongo_db = mongo_client['medilense_query']
    mongo_col = mongo_db['contact_messages']
    print("✓ MongoDB Connected (medilense_query)")
except Exception as e:
    print(f"✗ MongoDB Error: {e}")

# --- 2. MYSQL CONFIGURATION (For User Auth & Profile) ---
# Note: MySQL mein 'medilense_auth' database pehle se bana hona chahiye
def get_mysql_conn():
    return mysql.connector.connect(
        host="localhost",
        user="root",          
        password="root",         
        database="medilense_auth",
        charset='utf8'            
    )

# --- ROUTES ---

@app.route('/')
def home():
    return render_template('index.html')

# --- SIGNUP API (MySQL Store) ---
@app.route('/api/register', methods=['POST'])
def register():
    try:
        # Saare inputs frontend se lena
        data = {
            "name": request.form.get('name'),
            "age": request.form.get('age'),
            "email": request.form.get('email'),
            "phone": request.form.get('phone'),
            "country": request.form.get('country'),
            "height": request.form.get('height'),
            "weight": request.form.get('weight'),
            "gender": request.form.get('gender'),
            "blood": request.form.get('blood'),
            "diabetes": request.form.get('diabetes'),
            "conditions": request.form.get('conditions'),
            "password": request.form.get('password')
        }

        conn = get_mysql_conn()
        cursor = conn.cursor()

        # SQL Query for all inputs
        sql = """INSERT INTO users 
                 (name, age, email, phone, country, height, weight, gender, blood_group, diabetes, conditions, password) 
                 VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
        
        values = (data['name'], data['age'], data['email'], data['phone'], data['country'], 
                  data['height'], data['weight'], data['gender'], data['blood'], 
                  data['diabetes'], data['conditions'], data['password'])

        cursor.execute(sql, values)
        conn.commit()
        
        cursor.close()
        conn.close()

        print(f"✓ User {data['name']} saved in MySQL!")
        return jsonify({"status": "success", "message": "Signup successful!"})

    except Exception as e:
        print(f"✗ MySQL Signup Error: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

# --- LOGIN API (MySQL Auth) ---
@app.route('/api/login', methods=['POST'])
def login():
    try:
        email = request.form.get('email')
        password = request.form.get('password')

        conn = get_mysql_conn()
        cursor = conn.cursor(dictionary=True)
        
        # MySQL mein user check karna
        cursor.execute("SELECT * FROM users WHERE email = %s AND password = %s", (email, password))
        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if user:
            session['user_id'] = user['id']
            session['user_name'] = user['name']
            print(f"✓ User {user['name']} logged in!")
            return jsonify({"status": "success", "user": user})
        else:
            return jsonify({"status": "error", "message": "Invalid email or password"})

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

# --- CONTACT QUERY (MongoDB Store) ---
@app.route('/submit_query', methods=['POST'])
def submit_query():
    try:
        query_data = {
            "name": request.form.get('name'),
            "email": request.form.get('email'),
            "subject": request.form.get('subject'),
            "message": request.form.get('message'),
            "submitted_at": datetime.now()
        }
        mongo_col.insert_one(query_data)
        print("✓ Query saved in MongoDB!")
        return jsonify({"status": "success", "message": "Query saved"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
    
    
    