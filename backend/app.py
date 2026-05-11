from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)

# 🔑 YOUR GEMINI API KEY
API_KEY = "AIzaSyCOXN4LzHXVzKDh_i7MHRMkTy4TOVkLlgg"

URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={API_KEY}"


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.json

        if not data or "messages" not in data:
            return jsonify({"reply": "No messages received"}), 400

        messages = data["messages"]

        gemini_messages = []

        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content", "")

            if role == "assistant":
                role = "model"

            gemini_messages.append({
                "role": role,
                "parts": [{"text": content}]
            })

        payload = {
            "contents": gemini_messages,
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 1024
            }
        }

        response = requests.post(URL, json=payload)
        result = response.json()

        # 🔥 SAFE PARSING (prevents crashes)
        try:
            reply = result["candidates"][0]["content"]["parts"][0]["text"]
        except:
            reply = "AI did not return a valid response."

        return jsonify({"reply": reply})

    except Exception as e:
        return jsonify({"reply": f"Server error: {str(e)}"}), 500


# 🚀 REQUIRED FOR HOSTING (Render / Railway / etc.)
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)