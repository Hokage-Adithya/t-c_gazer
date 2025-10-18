from flask import Flask, jsonify

app = Flask(__name__)

@app.route("/")
def index():
    return jsonify({"status": "ok", "message": "minimal test"})

if __name__ == "__main__":
    print(f"Routes: {[r.rule for r in app.url_map.iter_rules()]}")
    app.run(host="127.0.0.1", port=5002, debug=True)
