Local Gemini microservice (stub)

This folder contains a small Flask microservice that mimics the behavior of a Gemini explain endpoint so you can test your main app locally without external API keys.

Files:
- gemini_service.py — Flask app exposing POST /explain which accepts JSON { "prompt": "..." } or { "statement": "..." } and returns { "explanation": "..." }.
- requirements.txt — minimal dependencies to run the service.

Run (PowerShell):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python gemini_service.py
```

Test (PowerShell):

```powershell
Invoke-WebRequest -Uri "http://localhost:5001/explain" -Method POST -Headers @{ 'Content-Type' = 'application/json' } -Body '{"prompt": "Test prompt"}'
```

When you want to swap in the real Gemini API:
- Install the official client (e.g. `google-generativeai`) in this venv only.
- Implement API key handling (use `api.env` or OS env vars) and call the real client from `explain()`.
- Keep this service isolated from your face-recognition environment to avoid dependency conflicts.
