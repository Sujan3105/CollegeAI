# CollegeAI – AI Chatbot for College Enquiry

## About the Project

CollegeAI is an AI-powered chatbot developed to help students get information about college departments, courses, admission procedures and general college enquiries.

The project uses a local AI model to understand student questions and provide responses using the available college knowledge base.

## Features

- User Registration and Login
- Password Hashing using bcrypt
- Forgot Password with Email OTP Verification
- Password Reset
- AI-powered College Enquiry Chatbot
- English Responses for Multilingual Questions
- Smart Greeting Responses
- Follow-up Question Understanding
- New Chat and Previous Chat History
- MongoDB Database Integration
- User Logout

## Technologies Used

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Python
- Flask
- Flask-CORS

**Database**
- MongoDB
- PyMongo

**AI**
- Ollama
- Llama 3.2

**Security**
- bcrypt
- Environment Variables (.env)
- Gmail SMTP for OTP Verification

## Project Structure

- `App.py` – Flask backend and API routes
- `Database.py` – MongoDB connection
- `README.md` – Project documentation
- `.gitignore` – Excludes sensitive and unnecessary files

## Requirements

- Python
- MongoDB
- Ollama
- Llama 3.2 model
- Required Python packages

## How to Run the Project

1. Clone the repository:

   `git clone https://github.com/Sujan3105/CollegeAI.git`

2. Open the project folder.

3. Install the required Python packages using your dependency file.

4. Configure your local `.env` file with the required MongoDB and email settings.

5. Make sure MongoDB is running.

6. Start Ollama and ensure the Llama 3.2 model is available.

7. Run the Flask backend:

   `python App.py`

8. Open the frontend using your local development setup.

## Important Notes

- This project uses a local Ollama AI model.
- Email OTP functionality requires valid Gmail SMTP configuration.
- College information is limited to the supplied knowledge base.
- Fees, faculty details and contact information are not verified official data.

## Developer

**Individual Minor Project**

**Project Name:** CollegeAI – AI Chatbot for College Enquiry

**University:** Sigma University

**Program:** Bachelor of Computer Applications (BCA)

## GitHub Repository

https://github.com/Sujan3105/CollegeAI

Created By : Pathan Sujan
