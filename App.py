# ============================================================
# COLLEGEAI BACKEND
# Flask + MongoDB + Authentication + OTP Password Reset
# ============================================================

from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

import os
import random
import secrets
import bcrypt
import smtplib
import json
import urllib.request
import urllib.error

from pymongo import MongoClient
from bson import ObjectId

from datetime import datetime, timedelta, timezone
from email.message import EmailMessage


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

load_dotenv()


# ============================================================
# FLASK APP
# ============================================================

app = Flask(__name__)

CORS(app)


# ============================================================
# ENVIRONMENT CONFIGURATION
# ============================================================

MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb://localhost:27017/"
)

DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "CollegeAI"
)

EMAIL_USER = os.getenv("EMAIL_USER")

EMAIL_APP_PASSWORD = os.getenv(
    "EMAIL_APP_PASSWORD"
)
# ============================================================
# OLLAMA LOCAL AI CONFIGURATION
# ============================================================

OLLAMA_URL = "http://localhost:11434/api/chat"

OLLAMA_MODEL = "llama3.2"



# ============================================================
# MONGODB CONNECTION
# ============================================================

try:
    client = MongoClient(MONGO_URI)

    # Test MongoDB connection
    client.admin.command("ping")

    db = client[DATABASE_NAME]

    users_collection = db["users"]
    chat_history_collection = db["chat_history"]

    print("===================================")
    print("MongoDB connected successfully!")
    print("DATABASE:", db.name, flush=True)
    print("COLLECTION:", users_collection.name, flush=True)
    print("===================================")
    
except Exception as error:
    print("MongoDB connection error:", error, flush=True)

    client = None
    db = None
    users_collection = None
    chat_history_collection = None

# ============================================================
# HOME TEST
# ============================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "CollegeAI Backend is running!"
    })


# ============================================================
# DATABASE TEST
# ============================================================

@app.route("/api/database-test", methods=["GET"])
def database_test():

    try:

        if client is None:

            return jsonify({
                "success": False,
                "message": "MongoDB is not connected."
            }), 500

        client.admin.command("ping")

        return jsonify({
            "success": True,
            "message": "MongoDB connected successfully!",
            "database": DATABASE_NAME,
            "collection": "users"
        }), 200

    except Exception as error:

        print("MongoDB Error:", error)

        return jsonify({
            "success": False,
            "message": "MongoDB connection failed."
        }), 500

# ============================================================
# SIGNUP API
# ============================================================

@app.route("/api/signup", methods=["POST"])
def signup():

    try:

        data = request.get_json()

        if not data:
            return jsonify({
                "success": False,
                "message": "No data received."
            }), 400

        # =========================
        # GET VALUES
        # =========================

        name = data.get("name", "").strip()

        email = data.get("email", "").strip().lower()

        password = data.get("password", "")

        confirm_password = data.get("confirm_password", "")

        # =========================
        # REQUIRED FIELDS
        # =========================

        if not name or not email or not password or not confirm_password:

            return jsonify({
                "success": False,
                "message": "All fields are required."
            }), 400

        # =========================
        # NAME VALIDATION
        # =========================

        if len(name) < 3:

            return jsonify({
                "success": False,
                "message": "Name must contain at least 3 characters."
            }), 400

        # =========================
        # EMAIL VALIDATION
        # =========================

        if "@" not in email or "." not in email.split("@")[-1]:

            return jsonify({
                "success": False,
                "message": "Please enter a valid email address."
            }), 400

        # =========================
        # PASSWORD LENGTH
        # =========================

        if len(password) < 8:

            return jsonify({
                "success": False,
                "message": "Password must contain at least 8 characters."
            }), 400

        # bcrypt supports a maximum of 72 password bytes
        if len(password.encode("utf-8")) > 72:

            return jsonify({
                "success": False,
                "message": "Password is too long. Please use a shorter password."
            }), 400

        # =========================
        # UPPERCASE VALIDATION
        # =========================

        if not any(char in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" for char in password):

            return jsonify({
                "success": False,
                "message": "Password must contain at least one uppercase letter."
            }), 400

        # =========================
        # LOWERCASE VALIDATION
        # =========================

        if not any(char in "abcdefghijklmnopqrstuvwxyz" for char in password):

            return jsonify({
                "success": False,
                "message": "Password must contain at least one lowercase letter."
            }), 400

        # =========================
        # NUMBER VALIDATION
        # =========================

        if not any(char in "0123456789" for char in password):

            return jsonify({
                "success": False,
                "message": "Password must contain at least one number."
            }), 400

        # =========================
        # SPECIAL CHARACTER
        # =========================

        if not any(not char.isalnum() for char in password):

            return jsonify({
                "success": False,
                "message": "Password must contain at least one special character."
            }), 400

        # =========================
        # CONFIRM PASSWORD
        # =========================

        if password != confirm_password:

            return jsonify({
                "success": False,
                "message": "Passwords do not match."
            }), 400

        # =========================
        # CHECK EXISTING EMAIL
        # =========================

        existing_user = users_collection.find_one({
            "email": email
        })

        if existing_user:

            return jsonify({
                "success": False,
                "message": "An account with this email already exists."
            }), 409

        # =========================
        # HASH PASSWORD
        # =========================

        password_hash = bcrypt.hashpw(
            password.encode("utf-8"),
            bcrypt.gensalt()
        )

        # =========================
        # CREATE USER
        # =========================

        user = {

            "name": name,

            "email": email,

            "passwordHash": password_hash.decode("utf-8"),

            "created_at": datetime.now(timezone.utc)
        }

        # =========================
        # SAVE USER
        # =========================

        result = users_collection.insert_one(user)

        print("===================================")
        print("NEW USER CREATED")
        print("User ID:", result.inserted_id)
        print("Name:", name)
        print("Email:", email)
        print("===================================")

        return jsonify({

            "success": True,

            "message": "Account created successfully."

        }), 201

    except Exception as error:

        print("Signup Error:", error)

        return jsonify({

            "success": False,

            "message": "Something went wrong on the server."

        }), 500



# ============================================================
# LOGIN API
# ============================================================

@app.route("/api/login", methods=["POST"])
def login():

    try:
        # =========================
        # GET DATA
        # =========================

        data = request.get_json()

        if not data:
            return jsonify({
                "success": False,
                "message": "No data received."
            }), 400

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        # =========================
        # VALIDATION
        # =========================

        if not email or not password:
            return jsonify({
                "success": False,
                "message": "Email and password are required."
            }), 400

        # =========================
        # FIND USER
        # =========================

        user = users_collection.find_one({
            "email": email
        })

        print("LOGIN EMAIL:", email, flush=True)
        print("USER FOUND:", user is not None, flush=True)

        if user:
            print(
                "DATABASE USER EMAIL:",
                user.get("email"),
                flush=True
            )

        if not user:
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        # =========================
        # GET PASSWORD HASH
        # =========================

        stored_password = user.get("passwordHash")

        print(
            "STORED PASSWORD EXISTS:",
            bool(stored_password),
            flush=True
        )

        if not stored_password:
            return jsonify({
                "success": False,
                "message": "Password data not found for this account."
            }), 500

        print(
            "PASSWORD LENGTH:",
            len(stored_password),
            flush=True
        )

        # =========================
        # CHECK PASSWORD
        # =========================

        try:
            password_match = bcrypt.checkpw(
                password.encode("utf-8"),
                stored_password.encode("utf-8")
            )

        except Exception as password_error:

            print(
                "PASSWORD CHECK ERROR:",
                password_error,
                flush=True
            )

            return jsonify({
                "success": False,
                "message": "Password verification failed."
            }), 500

        print(
            "PASSWORD MATCH:",
            password_match,
            flush=True
        )

        if not password_match:
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        # =========================
        # LOGIN SUCCESS
        # =========================

        print("===================================", flush=True)
        print("LOGIN SUCCESSFUL", flush=True)
        print(
            "User:",
            user.get("email"),
            flush=True
        )
        print("===================================", flush=True)

        return jsonify({
            "success": True,
            "message": "Login successful!",
            "user": {
                "id": str(user["_id"]),
                "name": user.get("name"),
                "email": user.get("email")
            }
        }), 200

    # =========================
    # SERVER ERROR
    # =========================

    except Exception as error:

        print("===================================", flush=True)
        print("LOGIN ERROR:", error, flush=True)
        print("===================================", flush=True)

        return jsonify({
            "success": False,
            "message": "Something went wrong on the server."
        }), 500


# ============================================================
# FORGOT PASSWORD - SEND OTP
# ============================================================

@app.route("/api/forgot-password", methods=["POST"])
def forgot_password():

    try:

        data = request.get_json()


        if not data:

            return jsonify({
                "success": False,
                "message": "No data received."
            }), 400


        email = data.get(
            "email",
            ""
        ).strip().lower()


        # ====================================================
        # VALIDATION
        # ====================================================

        if not email:

            return jsonify({
                "success": False,
                "message": "Email is required."
            }), 400


        # ====================================================
        # FIND USER
        # ====================================================

        user = users_collection.find_one({
            "email": email
        })


        if not user:

            return jsonify({
                "success": False,
                "message":
                    "No account found with this email."
            }), 404


        # ====================================================
        # CHECK EMAIL CONFIGURATION
        # ====================================================

        if not EMAIL_USER or not EMAIL_APP_PASSWORD:

            print(
                "Email configuration is missing."
            )

            return jsonify({
                "success": False,
                "message":
                    "Email service is not configured."
            }), 500


        # ====================================================
        # GENERATE 6 DIGIT OTP
        # ====================================================

        otp = str(
            random.randint(
                100000,
                999999
            )
        )


        otp_expiry = (
            datetime.now(timezone.utc)
            + timedelta(minutes=5)
        )


        # ====================================================
        # SAVE OTP IN MONGODB
        # ====================================================

        users_collection.update_one(

            {
                "_id": user["_id"]
            },

            {
                "$set": {

                    "reset_otp": otp,

                    "reset_otp_expiry":
                        otp_expiry
                }
            }
        )


        # ====================================================
        # CREATE EMAIL
        # ====================================================

        message = EmailMessage()

        message["Subject"] = (
            "CollegeAI - Password Reset OTP"
        )

        message["From"] = EMAIL_USER

        message["To"] = email


        message.set_content(
            f"""
Hello {user.get("name", "")},

Your CollegeAI password reset OTP is:

{otp}

This OTP is valid for 5 minutes.

If you did not request a password reset,
please ignore this email.

Regards,
CollegeAI Team
"""
        )


        # ====================================================
        # SEND EMAIL
        # ====================================================

        with smtplib.SMTP_SSL(
            "smtp.gmail.com",
            465,
            timeout=30
        ) as server:

             server.login(
                    EMAIL_USER,
                    EMAIL_APP_PASSWORD
    )

             server.send_message(message)


        print("===================================")
        print("OTP SENT SUCCESSFULLY")
        print("===================================")

        return jsonify({

            "success": True,

            "message":
                "OTP sent successfully."

        }), 200


    except Exception:

     app.logger.exception(
        "FORGOT PASSWORD FULL ERROR"
    )

    return jsonify({

        "success": False,

        "message": "Unable to send OTP."

    }), 500


# ============================================================
# VERIFY OTP
# ============================================================

@app.route("/api/verify-otp", methods=["POST"])
def verify_otp():

    try:

        data = request.get_json()


        if not data:

            return jsonify({
                "success": False,
                "message": "No data received."
            }), 400


        email = data.get(
            "email",
            ""
        ).strip().lower()

        otp = data.get(
            "otp",
            ""
        ).strip()


        # ====================================================
        # VALIDATION
        # ====================================================

        if not email or not otp:

            return jsonify({
                "success": False,
                "message":
                    "Email and OTP are required."
            }), 400


        # ====================================================
        # FIND USER
        # ====================================================

        user = users_collection.find_one({
            "email": email
        })


        if not user:

            return jsonify({
                "success": False,
                "message":
                    "User not found."
            }), 404


        saved_otp = user.get(
            "reset_otp"
        )

        otp_expiry = user.get(
            "reset_otp_expiry"
        )


        # ====================================================
        # CHECK OTP
        # ====================================================

        if not saved_otp or not otp_expiry:

            return jsonify({
                "success": False,
                "message":
                    "OTP not found. Please request a new OTP."
            }), 400


        # ====================================================
        # CHECK EXPIRY
        # ====================================================

        current_time = datetime.now(
            timezone.utc
        )


        # MongoDB datetime can sometimes be naive
        if otp_expiry.tzinfo is None:

            otp_expiry = otp_expiry.replace(
                tzinfo=timezone.utc
            )


        if current_time > otp_expiry:

            users_collection.update_one(

                {
                    "_id": user["_id"]
                },

                {
                    "$unset": {

                        "reset_otp": "",

                        "reset_otp_expiry": ""
                    }
                }
            )


            return jsonify({
                "success": False,
                "message":
                    "OTP has expired. Please request a new OTP."
            }), 400


        # ====================================================
        # CHECK OTP VALUE
        # ====================================================

        if otp != saved_otp:

            return jsonify({
                "success": False,
                "message":
                    "Invalid OTP."
            }), 400


        # ====================================================
        # GENERATE RESET TOKEN
        # ====================================================

        reset_token = secrets.token_urlsafe(
            32
        )


        reset_token_expiry = (
            current_time
            + timedelta(minutes=10)
        )


        # ====================================================
        # SAVE RESET TOKEN
        # ====================================================

        users_collection.update_one(

            {
                "_id": user["_id"]
            },

            {
                "$set": {
                    "reset_token": reset_token,
                    "reset_token_expiry": reset_token_expiry
                },

                "$unset": {
                    "reset_otp": "",
                    "reset_otp_expiry": ""
                }
            }
        )

        print("===================================")
        print("OTP VERIFIED")
        print("Reset Token Generated: YES")
        print("===================================")


        # ====================================================
        # RETURN RESET TOKEN TO FRONTEND
        # ====================================================

        return jsonify({

            "success": True,

            "message":
                "OTP verified successfully.",

            "reset_token":
                reset_token

        }), 200


    except Exception as error:

        print(
            "OTP Verification Error:",
            error,
            flush=True
        )

        return jsonify({

            "success": False,

            "message":
                "Something went wrong while verifying OTP."

        }), 500


# ============================================================
# RESET PASSWORD
# ============================================================

@app.route("/api/reset-password", methods=["POST"])
def reset_password():

    try:

        data = request.get_json()


        if not data:

            return jsonify({
                "success": False,
                "message": "No data received."
            }), 400


        reset_token = data.get(
            "reset_token",
            ""
        ).strip()

        new_password = data.get(
            "new_password",
            ""
        )


        # ====================================================
        # VALIDATION
        # ====================================================

        if not reset_token or not new_password:

            return jsonify({

                "success": False,

                "message":
                    "Reset token and new password are required."

            }), 400


        if len(new_password) < 6:

            return jsonify({

                "success": False,

                "message":
                    "Password must contain at least 6 characters."

            }), 400


        # ====================================================
        # FIND USER BY RESET TOKEN
        # ====================================================

        user = users_collection.find_one({

            "reset_token":
                reset_token

        })


        if not user:

            return jsonify({

                "success": False,

                "message":
                    "Invalid or expired reset token."

            }), 400


        # ====================================================
        # CHECK TOKEN EXPIRY
        # ====================================================

        token_expiry = user.get(
            "reset_token_expiry"
        )


        if not token_expiry:

            return jsonify({

                "success": False,

                "message":
                    "Invalid reset token."

            }), 400


        if token_expiry.tzinfo is None:

            token_expiry = token_expiry.replace(
                tzinfo=timezone.utc
            )


        if datetime.now(
            timezone.utc
        ) > token_expiry:

            users_collection.update_one(

                {
                    "_id": user["_id"]
                },

                {
                    "$unset": {

                        "reset_token": "",

                        "reset_token_expiry": ""
                    }
                }
            )


            return jsonify({

                "success": False,

                "message":
                    "Reset token has expired."

            }), 400


        # ====================================================
        # HASH NEW PASSWORD
        # ====================================================

        hashed_password = bcrypt.hashpw(

            new_password.encode("utf-8"),

            bcrypt.gensalt()

        ).decode("utf-8")


        # ====================================================
        # UPDATE MONGODB
        # ====================================================

        result = users_collection.update_one(

            {
                "_id":
                    user["_id"]
            },

            {
                "$set": {

                    "passwordHash":
                        hashed_password,

                    "updated_at":
                        datetime.now(timezone.utc)
                },

                "$unset": {

                    "reset_token": "",

                    "reset_token_expiry": ""
                }
            }
        )


        # ====================================================
        # SUCCESS
        # ====================================================

        if result.modified_count == 1:

            print("===================================")
            print("PASSWORD RESET SUCCESSFUL")
            print("MongoDB Password Updated: YES")
            print("===================================")

            return jsonify({

                "success": True,

                "message":
                    "Password reset successfully."

            }), 200


        # ====================================================
        # UPDATE FAILED
        # ====================================================

        return jsonify({

            "success": False,

            "message":
                "Password update failed."

        }), 500


    except Exception:

        app.logger.exception("RESET PASSWORD FAILED")

        return jsonify({

            "success": False,

            "message":
                "Password reset failed."

        }), 500


# ========================================
# SMART FOLLOW-UP QUESTION DETECTION
# ========================================

def is_follow_up_question(question):

    text = question.lower().strip()

    follow_up_phrases = [

        # English
        "what about",
        "how about",
        "tell me more",
        "explain more",
        "more details",
        "elaborate",
        "continue",
        "and then",
        "what else",
        "same for",
        "its fees",
        "their fees",

        # Roman Gujarati
        "ane ",
        "tema",
        "ema",
        "eno",
        "eni",
        "ena",
        "aama",
        "pachi",
        "vadhare",
        "vadhu",
        "enathi",
        "te nu",
        "tenu",

        # Gujarati script
        "એમાં",
        "તેમાં",
        "એના",
        "તેના",
        "એની",
        "તેની",
        "વધારે",
        "વધુ",
        "અને",
        "પછી",

        # Hindi
        "उसमें",
        "इसमें",
        "उसका",
        "उसकी",
        "इसके बारे में",
        "और बताइए",
        "थोड़ा और",
        "आगे बताओ"
    ]

    return any(
        phrase in text
        for phrase in follow_up_phrases
    )

# ============================================================
# COLLEGEAI LOCAL AI RESPONSE FUNCTION - ENGLISH ONLY
# ============================================================

def generate_local_ai_response(question, knowledge_base, chat_context):

    system_prompt = f"""
You are CollegeAI, a professional college enquiry assistant.

LANGUAGE RULES:
1. ALWAYS reply in English only.
2. Understand questions written in English, Gujarati, Hindi,
   Roman Gujarati, Roman Hindi, or any other language.
3. Regardless of the question language, answer only in English.
4. Never write Gujarati or Hindi in your response.
5. Never change the response language based on chat history.

COLLEGE INFORMATION RULES:
1. Use ONLY the supplied college knowledge base.
2. Never invent college information.
3. Never guess fees, faculty details, contact numbers,
   admission dates or eligibility.
4. If information is unavailable, explain in English that
   verified information is currently unavailable.

QUESTION RULES:
1. Answer only the current question.
2. Use previous messages only to understand relevant follow-ups.
3. Ignore unrelated previous topics.
4. Do not repeat previous answers.
5. If a follow-up is unclear, ask for clarification in English.

ANSWER FORMAT:
- Give a direct answer first.
- Use short bullet points when useful.
- Include only relevant information.
- Always answer in clear and simple English.

COLLEGE KNOWLEDGE BASE:

{knowledge_base}
"""

    messages = [
        {
            "role": "system",
            "content": system_prompt
        }
    ]

    # ========================================
    # SMART CONTEXT MANAGEMENT
    # ========================================

    if is_follow_up_question(question):

        recent_context = chat_context[-4:] if chat_context else []

        print("FOLLOW-UP QUESTION: CONTEXT ENABLED", flush=True)

    else:

        recent_context = []

        print("NEW QUESTION: OLD CONTEXT IGNORED", flush=True)

    # ========================================
    # ADD RELEVANT CHAT CONTEXT
    # ========================================

    for item in recent_context:

        role = item.get("role")
        previous_message = item.get("message", "").strip()

        if role in ["user", "assistant"] and previous_message:

            messages.append({
                "role": role,
                "content": previous_message
            })

    # ========================================
    # ADD CURRENT QUESTION
    # ========================================

    messages.append({
        "role": "user",
        "content": (
            "Understand this question in its original language, "
            "but answer entirely in English. "
            "Use previous messages only if relevant to this question.\n\n"
            "CURRENT QUESTION:\n"
            + question
            + "\n\nRemember: Reply in English only."
        )
    })

    # ========================================
    # SEND REQUEST TO OLLAMA
    # ========================================

    payload = {
        "model": OLLAMA_MODEL,
        "messages": messages,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_predict": 300
        }
    }

    request_data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(
        OLLAMA_URL,
        data=request_data,
        headers={
            "Content-Type": "application/json"
        },
        method="POST"
    )

    with urllib.request.urlopen(req, timeout=180) as response:

        result = json.loads(
            response.read().decode("utf-8")
        )

    answer = result.get(
        "message", {}
    ).get("content", "").strip()

    if not answer:
        raise ValueError("Ollama returned an empty response.")

    return answer



# ============================================================
# COLLEGEAI SMART GREETING - ENGLISH ONLY
# ============================================================

def get_greeting_response(message):

    text = message.lower().strip()
    text = text.strip(" \t\n.,!?;:")

    greetings = {
        "hi", "hii", "hiii", "hello",
        "hey", "heyy", "hello there",
        "hi collegeai", "hello collegeai",
        "good morning", "good afternoon",
        "good evening", "how are you",

        "kem cho", "kem chho", "majama",
        "su chale chhe", "su chale che",
        "tame kem cho",

        "namaste", "namaskar", "kaise ho",
        "aap kaise ho", "kya haal hai",

        "કેમ છો", "નમસ્તે", "નમસ્કાર",
        "नमस्ते", "नमस्कार", "कैसे हो"
    }

    if text not in greetings:
        return None

    if text == "good morning":
        return (
            "Good morning! Welcome to CollegeAI. "
            "How can I help you with your college enquiry today?"
        )

    if text == "good afternoon":
        return (
            "Good afternoon! Welcome to CollegeAI. "
            "What would you like to know about the college?"
        )

    if text == "good evening":
        return (
            "Good evening! Welcome to CollegeAI. "
            "How can I assist you today?"
        )

    if text == "how are you":
        return (
            "I'm doing great! Thank you for asking. "
            "How can I help you with your college enquiry?"
        )

    return (
        "Hello! Welcome to CollegeAI. "
        "How can I help you with your college enquiry today?"
    )

# =========================
# CHAT API
# =========================

# ============================================
# COLLEGEAI - AI CHATBOT
# Gujarat Institude Of Technology
# ============================================


# ============================================================
# COLLEGEAI CHAT API - OLLAMA LOCAL AI + SMART GREETING
# ============================================================

@app.route("/api/chat", methods=["POST"])
def chat():

    try:

        # ========================================
        # GET REQUEST DATA
        # ========================================

        data = request.get_json()

        if not data:
            return jsonify({
                "success": False,
                "message": "No data received."
            }), 400

        message = data.get("message", "").strip()

        if not message:
            return jsonify({
                "success": False,
                "message": "Please enter your question."
            }), 400

        # ========================================
        # VALIDATE USER
        # ========================================

        user_id = data.get("user_id", "").strip()

        if not user_id or not ObjectId.is_valid(user_id):
            return jsonify({
                "success": False,
                "message": "Please login first."
            }), 401

        if users_collection is None or chat_history_collection is None:
            return jsonify({
                "success": False,
                "message": "Database is not connected."
            }), 500

        user = users_collection.find_one({
            "_id": ObjectId(user_id)
        })

        if not user:
            return jsonify({
                "success": False,
                "message": "User not found."
            }), 404

        # ========================================
        # CONVERSATION ID
        # ========================================

        conversation_id = data.get("conversation_id")

        if not conversation_id:
            conversation_id = secrets.token_urlsafe(16)

        # ========================================
        # COLLEGE KNOWLEDGE BASE
        # ========================================

        knowledge_base = """
COLLEGE NAME:
Gujarat Institude Of Technology

DEPARTMENTS:
- Computer Engineering (CE)
- Information Technology (IT)
- Electronics & Communication Engineering (EC)
- Mechanical Engineering (ME)
- Civil Engineering
- Electrical Engineering (EE)

COURSES:
- B.E. Computer Engineering
- B.E. Information Technology
- B.E. Electronics & Communication Engineering
- B.E. Mechanical Engineering
- B.E. Civil Engineering
- B.E. Electrical Engineering

ADMISSION PROCESS:
1. Course Selection
2. Check Eligibility
3. Application Form
4. Document Verification
5. Merit / Admission Allotment
6. Fee Payment
7. Admission Confirmation

REQUIRED DOCUMENTS (GENERAL PROJECT INFORMATION):
- Aadhaar Card
- 10th Marksheet and Passing Certificate
- 12th Marksheet and Passing Certificate
- School Leaving / Transfer Certificate
- Entrance Exam / Admission Score Card (if applicable)
- Domicile / Residence Certificate (if applicable)
- Caste Certificate (if applicable)
- Income Certificate (if applicable)
- Passport-size Photographs
- Bank Account Details (if applicable)

ABOUT COLLEGE:
Gujarat Institude Of Technology is described in this
project as an engineering and technology institution
focused on academic learning, practical skills,
innovation and student development.

VISION:
To provide quality technical education and develop
skilled, innovative and responsible professionals.

MISSION:
To promote knowledge, practical skills, innovation
and professional development through education.

IMPORTANT - INFORMATION NOT VERIFIED:
- College fees are demo data and are not verified.
- Faculty names are demo data and are not verified.
- Contact number is demo data and is not verified.
- College timings are demo data and are not verified.

Do not provide demo fees, faculty names, contact numbers
or timings as official information.

If a student asks about these details, politely explain
that verified official information is currently unavailable.
Do not guess or invent any details.
"""

        # ========================================
        # GET PREVIOUS CHAT CONTEXT
        # ========================================

        previous_messages = list(
            chat_history_collection.find(
                {
                    "user_id": user_id,
                    "conversation_id": conversation_id
                },
                {
                    "_id": 0,
                    "role": 1,
                    "message": 1
                }
            ).sort("created_at", -1).limit(8)
        )

        chat_context = list(reversed(previous_messages))

        

        # ========================================
        # SMART GREETING OR OLLAMA AI RESPONSE
        # ========================================

        greeting_answer = get_greeting_response(message)

        if greeting_answer:

            answer = greeting_answer

            print("SMART GREETING DETECTED", flush=True)

        else:

            answer = generate_local_ai_response(
                message,
                knowledge_base,
                chat_context
            )

            print("OLLAMA AI RESPONSE GENERATED", flush=True)

        # ========================================
        # SAVE CHAT HISTORY IN MONGODB
        # ========================================

        current_time = datetime.now(timezone.utc)

        chat_history_collection.insert_many([

            {
                "user_id": user_id,
                "conversation_id": conversation_id,
                "role": "user",
                "message": message,
                "created_at": current_time
            },

            {
                "user_id": user_id,
                "conversation_id": conversation_id,
                "role": "assistant",
                "message": answer,
                "created_at": current_time
            }

        ])

        print("===================================")
        print("COLLEGEAI CHAT SUCCESSFUL", flush=True)
        print("USER ID:", user_id, flush=True)
        print("CONVERSATION ID:", conversation_id, flush=True)
        print("CHAT HISTORY SAVED", flush=True)
        print("CHAT ANSWER:", answer, flush=True)
        print("===================================")

        # ========================================
        # SEND RESPONSE TO FRONTEND
        # ========================================

        return jsonify({
            "success": True,
            "message": answer,
            "conversation_id": conversation_id
        }), 200

    # ========================================
    # OLLAMA CONNECTION ERROR
    # ========================================

    except urllib.error.URLError as error:

        print("OLLAMA CONNECTION ERROR:", error, flush=True)

        return jsonify({
            "success": False,
            "message": (
                "Local AI is not responding. "
                "Please make sure Ollama is running."
            )
        }), 503

    # ========================================
    # OTHER ERRORS
    # ========================================

    except Exception as error:

        print("CHAT ERROR:", error, flush=True)

        return jsonify({
            "success": False,
            "message": "Something went wrong while processing your question."
        }), 500



    
# ============================================================
# GET ALL PREVIOUS CONVERSATIONS API
# ============================================================

@app.route("/api/conversations", methods=["GET"])
def get_conversations():

    try:
        user_id = request.args.get("user_id", "").strip()

        if not user_id or not ObjectId.is_valid(user_id):
            return jsonify({
                "success": False,
                "message": "Valid user ID is required."
            }), 400

        user = users_collection.find_one({
            "_id": ObjectId(user_id)
        })

        if not user:
            return jsonify({
                "success": False,
                "message": "User not found."
            }), 404

        conversation_ids = chat_history_collection.distinct(
            "conversation_id",
            {"user_id": user_id}
        )

        conversations = []

        for cid in conversation_ids:

            if not cid:
                continue

            first_message = chat_history_collection.find_one(
                {
                    "user_id": user_id,
                    "conversation_id": cid,
                    "role": "user"
                },
                sort=[("created_at", 1)]
            )

            latest_message = chat_history_collection.find_one(
                {
                    "user_id": user_id,
                    "conversation_id": cid
                },
                sort=[("created_at", -1)]
            )

            if first_message and latest_message:
                conversations.append({
                    "conversation_id": cid,
                    "title": first_message.get(
                        "message", "New Chat"
                    )[:50],
                    "updated_at": latest_message.get(
                        "created_at"
                    ).isoformat()
                })

        conversations.sort(
            key=lambda item: item["updated_at"],
            reverse=True
        )

        return jsonify({
            "success": True,
            "conversations": conversations
        }), 200

    except Exception as error:

        print("CONVERSATIONS ERROR:", error, flush=True)

        return jsonify({
            "success": False,
            "message": "Unable to load conversations."
        }), 500



# ============================================================
# GET CHAT HISTORY API
# ============================================================

@app.route("/api/chat-history", methods=["GET"])
def get_chat_history():

    try:

        user_id = request.args.get("user_id", "").strip()
        conversation_id = request.args.get(
            "conversation_id", ""
        ).strip()

        # Validate user ID

        if not user_id or not ObjectId.is_valid(user_id):

            return jsonify({
                "success": False,
                "message": "Valid user ID is required."
            }), 400

        # Check whether user exists

        user = users_collection.find_one({
            "_id": ObjectId(user_id)
        })

        if not user:

            return jsonify({
                "success": False,
                "message": "User not found."
            }), 404

        # Find this user's chat messages

        query = {
            "user_id": user_id
        }

        if conversation_id:
            query["conversation_id"] = conversation_id

        messages = list(
            chat_history_collection.find(
                query,
                {
                    "_id": 0,
                    "role": 1,
                    "message": 1,
                    "created_at": 1
                }
            ).sort("created_at", 1).limit(200)
        )

        # Convert datetime into JSON-friendly format

        for item in messages:

            if item.get("created_at"):
                item["created_at"] = (
                    item["created_at"].isoformat()
                )

        return jsonify({
            "success": True,
            "messages": messages
        }), 200

    except Exception as error:

        print("CHAT HISTORY ERROR:", error, flush=True)

        return jsonify({
            "success": False,
            "message": "Unable to load chat history."
        }), 500


# ============================================================
# LOGOUT API
# ============================================================

@app.route("/api/logout", methods=["POST"])
def logout():

    print("User logged out.", flush=True)

    return jsonify({
        "success": True,
        "message": "Logout successful."
    }), 200


# ============================================================
# RUN SERVER
# ============================================================

if __name__ == "__main__":

    print("REGISTERED ROUTES:", app.url_map, flush=True)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )