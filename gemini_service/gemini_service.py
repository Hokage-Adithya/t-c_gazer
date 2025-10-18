from flask import Flask, request, jsonify
from dotenv import load_dotenv
import os

# Load environment variables from .env in this folder (optional)
load_dotenv()

app = Flask(__name__)

# Simple, local "Gemini" microservice stub.
# It accepts POST /explain with JSON { "prompt": "..." } or { "statement": "..." }
# and returns { "explanation": "..." }.
#
# This stub intentionally does not call the real Gemini API. To integrate the
# real API, follow the README and add secure API-key handling.


def _simple_explain(text: str) -> str:
    """Create a short, helpful explanation from the input text.
    This is a deterministic fallback so you can test integration without
    depending on external APIs or credentials.
    """
    t = text.strip()
    if not t:
        return "No statement provided."
    # Very small heuristic-based explanation
    t_low = t.lower()
    if any(k in t_low for k in ("match", "verified", "succeeded", "success")):
        return f"This statement indicates a successful match: the system found similar facial features between the selfie and a stored reference. Typical reasons: clear frontal photo, good lighting, and a stable face pose."
    if any(k in t_low for k in ("fail", "not match", "does not match", "failed")):
        return f"This statement indicates a mismatch: the selfie did not match reference images. Possible reasons include different lighting, occlusion (glasses/hair), different angle, or no face detected."
    if "no face" in t_low or "no face detected" in t_low:
        return "No face was detected in the image. Ensure the camera sees a clear, frontal view of the face and that the image is not too dark or too small."
    # Default short rewrite/explanation
    snippet = t if len(t) < 160 else t[:157] + "..."
    return f"Explanation: {snippet}"


@app.route("/explain", methods=["POST"])
def explain():
    data = request.get_json(force=True, silent=True) or {}
    # Accept both keys for compatibility with different clients
    prompt = data.get("prompt") or data.get("statement") or ""
    explanation = _simple_explain(prompt)
    return jsonify({"explanation": explanation})


@app.route("/", methods=["GET"])
def index():
    return jsonify({
        "status": "ok",
        "usage": "POST /explain with JSON { \"prompt\" : \"...\" } or { \"statement\" : \"...\" }"
    })


@app.route("/explain", methods=["GET"])
def explain_get():
    # Helpful plain text / JSON when visiting the endpoint with a browser
    return jsonify({"explanation": "Send a POST request with JSON { 'prompt' } or { 'statement' } to get an explanation."})


if __name__ == "__main__":
    # Default host/port: localhost:5001
    port = int(os.environ.get("PORT", 5001))
    print(f"Registered routes: {[rule.rule for rule in app.url_map.iter_rules()]}")
    app.run(host="127.0.0.1", port=port, debug=False)  # Disable debug mode
