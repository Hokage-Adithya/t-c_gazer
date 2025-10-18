"""
Gemini Microservice - Fresh implementation
"""
from flask import Flask, request, jsonify
import os

app = Flask(__name__)


def _simple_explain(text: str) -> str:
    """Create a short explanation from the input text"""
    t = text.strip()
    if not t:
        return "No statement provided."
    
    t_low = t.lower()
    if any(k in t_low for k in ("match", "verified", "succeeded", "success")):
        return "This indicates a successful match: the system found similar facial features between the selfie and a stored reference. Typical reasons: clear frontal photo, good lighting, and stable face pose."
    if any(k in t_low for k in ("fail", "not match", "does not match", "failed")):
        return "This indicates a mismatch: the selfie did not match reference images. Possible reasons include different lighting, occlusion (glasses/hair), different angle, or no face detected."
    if "no face" in t_low:
        return "No face was detected in the image. Ensure the camera sees a clear, frontal view of the face and that the image is not too dark or too small."
    
    snippet = t if len(t) < 160 else t[:157] + "..."
    return f"Explanation: {snippet}"


@app.route("/")
def home():
    return jsonify({
        "status": "ok",
        "service": "Gemini Explanation Service",
        "usage": "POST /explain with JSON { 'prompt': '...' } or { 'statement': '...' }"
    })


@app.route("/health")
def health():
    return jsonify({"status": "healthy"})


@app.route("/explain", methods=["GET"])
def explain_info():
    return jsonify({
        "message": "Send a POST request with JSON { 'prompt' } or { 'statement' } to get an explanation."
    })


@app.route("/explain", methods=["POST"])
def explain():
    data = request.get_json(force=True, silent=True) or {}
    prompt = data.get("prompt") or data.get("statement") or ""
    explanation = _simple_explain(prompt)
    return jsonify({"explanation": explanation})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    print(f"\nGemini Service starting on port {port}")
    print(f"Registered routes:")
    for rule in app.url_map.iter_rules():
        print(f"  {rule.rule} [{', '.join(rule.methods - {'HEAD', 'OPTIONS'})}]")
    print()
    app.run(host="127.0.0.1", port=port, debug=False)
