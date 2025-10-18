import os
import base64
import numpy as np
import cv2
import face_recognition
import requests
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), "api.env"))

app = Flask(__name__)

# Gemini microservice integration
def get_gemini_explanation(prompt):
    url = "http://localhost:5001/explain"  # Update if Gemini service runs elsewhere
    try:
        response = requests.post(url, json={"prompt": prompt}, timeout=30)
        response.raise_for_status()
        return response.json().get("explanation", "No explanation received.")
    except Exception as e:
        return f"Error contacting Gemini service: {e}"

# Load all reference images from 'reference_db/' folder
REFERENCE_ENCODINGS = []
REFERENCE_NAMES = []
ref_folder = os.path.join(os.path.dirname(__file__), "reference_db")
if not os.path.exists(ref_folder):
    os.makedirs(ref_folder)
for fname in os.listdir(ref_folder):
    if fname.lower().endswith((".jpg", ".jpeg", ".png")):
        img_path = os.path.join(ref_folder, fname)
        print(f"Trying to load: {img_path}")
        img = face_recognition.load_image_file(img_path)
        if not isinstance(img, np.ndarray):
            print(f"Skipping {fname}: not a valid image array")
            continue
        print(f"Image shape: {img.shape}, dtype: {img.dtype}")
        if img.ndim == 2:  # grayscale
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2RGB)
        elif img.ndim == 3 and img.shape[2] == 4:  # RGBA
            img = cv2.cvtColor(img, cv2.COLOR_RGBA2RGB)
        elif img.ndim != 3 or img.shape[2] != 3:
            print(f"Skipping {fname}: unsupported image shape {img.shape}")
            continue
        try:
            encs = face_recognition.face_encodings(img)
            print(f"Loaded {fname}, found {len(encs)} face(s)")
            if encs:
                REFERENCE_ENCODINGS.append(encs[0])
                REFERENCE_NAMES.append(fname)
        except Exception as e:
            print(f"Skipping {fname}: {e}")
print(f"Total reference images loaded: {len(REFERENCE_ENCODINGS)}")

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/explain", methods=["POST"])
def explain():
    """Forward explanation requests to Gemini microservice"""
    data = request.get_json()
    statement = data.get("statement", "")
    if not statement:
        return jsonify({"explanation": "No statement provided."}), 400
    
    explanation = get_gemini_explanation(statement)
    return jsonify({"explanation": explanation})

@app.route("/verify", methods=["POST"])
def verify():
    data = request.get_json()
    selfie_b64 = data.get("selfie")
    if not selfie_b64:
        return jsonify({"message": "No selfie provided!"}), 400
    if not REFERENCE_ENCODINGS:
        return jsonify({"message": "No reference images found in database!"}), 400
    try:
        img_data = base64.b64decode(selfie_b64.split(",")[1])
        nparr = np.frombuffer(img_data, np.uint8)
        selfie = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if selfie is None or not isinstance(selfie, np.ndarray):
            return jsonify({"message": "Invalid selfie image!"}), 400
        if selfie.ndim == 2:
            selfie = cv2.cvtColor(selfie, cv2.COLOR_GRAY2RGB)
        elif selfie.ndim == 3 and selfie.shape[2] == 4:
            selfie = cv2.cvtColor(selfie, cv2.COLOR_RGBA2RGB)
        elif selfie.ndim != 3 or selfie.shape[2] != 3:
            return jsonify({"message": "Unsupported selfie image format!"}), 400
        encodings = face_recognition.face_encodings(selfie)
        if not encodings:
            explanation = get_gemini_explanation("No face detected in the selfie. Why might this happen?")
            return jsonify({"message": "No face detected!", "explanation": explanation}), 400
        matches = face_recognition.compare_faces(REFERENCE_ENCODINGS, encodings[0])
        if True in matches:
            idx = matches.index(True)
            name = REFERENCE_NAMES[idx]
            explanation = get_gemini_explanation(f"Face recognition succeeded. The selfie matches reference image {name}. Explain why this is a successful match.")
            return jsonify({"message": f"Identity Verified ✅ ({name})", "explanation": explanation})
        else:
            explanation = get_gemini_explanation("Face recognition failed. The selfie does not match any reference image. Explain possible reasons for failure.")
            return jsonify({"message": "Identity does not match ❌", "explanation": explanation})
    except Exception as e:
        explanation = get_gemini_explanation(f"Error processing image: {str(e)}. What could cause this?")
        return jsonify({"message": f"Error processing image: {str(e)}", "explanation": explanation}), 500

if __name__ == "__main__":
    app.run(debug=True)