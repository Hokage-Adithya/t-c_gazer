# Gazer Face Recognition + AI Explanation Project

Complete face recognition system with Terms & Conditions reading verification and AI-powered explanations.

## Project Structure

```
gazer_project/          # Main Flask app (Python 3.8)
├── app.py              # Face recognition + verification
├── reference_db/       # Reference face images
├── templates/
│   └── index.html      # UI with webcam, T&C scroll, and eye tracking
└── static/
    └── script.js       # Client-side logic

gemini_service/         # Gemini AI microservice (Python 3.10+)
├── service_v2.py       # AI explanation service
├── start_service.ps1   # PowerShell startup script
└── requirements.txt    # Service dependencies
```

## Features

✅ **Face Recognition** - Verify identity against reference images
✅ **Smart T&C Flow** - Checkbox enabled only after scrolling to bottom
✅ **Eye Tracking** - Scroll T&C with your gaze (WebGazer.js)
✅ **AI Explanations** - Right-click any T&C statement for explanation
✅ **Microservice Architecture** - Separate services to avoid dependency conflicts

## Setup & Run

### 1. Start Gemini Microservice (Terminal 1)

```powershell
cd d:\project\gemini_service
.\start_service.ps1
```

Or manually:
```powershell
D:/project/.venv/Scripts/python.exe d:\project\gemini_service\service_v2.py
```

Verify it's running:
```powershell
curl http://localhost:5001/health
```

### 2. Start Main Flask App (Terminal 2)

```powershell
cd d:\project\gazer_project
D:/project/.venv/Scripts/python.exe app.py
```

### 3. Open Browser

Navigate to: **http://localhost:5000**

## User Flow

1. **Capture Photo** - Click "Capture Photo" button (allow webcam access)
2. **Scroll T&C** - Scroll to the bottom of Terms & Conditions
3. **Check Box** - Checkbox will be enabled when you reach the bottom
4. **Verify Identity** - Click "Verify Identity" (now enabled)
5. **Start Reading** - Use eye tracking to scroll (if identity verified)
6. **Right-Click Terms** - Get AI explanation for any statement

## Architecture

### Why Two Services?

- **Main App (Python 3.8)**: Uses `face_recognition` and `dlib` (best compatibility on Windows with Python 3.8)
- **Gemini Service (Python 3.10+)**: Uses `google-generativeai` (requires Python 3.10+)
- **Benefit**: Avoids dependency conflicts (protobuf, TensorFlow, etc.)

### Communication Flow

```
Browser → Main App → Gemini Service
         (5000)      (5001)
```

## API Endpoints

### Main App (localhost:5000)
- `GET /` - Serve UI
- `POST /verify` - Verify face + get AI explanation
- `POST /explain` - Forward explanation request to Gemini service

### Gemini Service (localhost:5001)
- `GET /` - Health + usage info
- `GET /health` - Service health check
- `POST /explain` - Generate AI explanation (accepts `prompt` or `statement`)

## Troubleshooting

### Gemini Service Not Running

```powershell
# Check if port 5001 is in use
netstat -ano | findstr :5001

# Kill old processes
Get-Process python | Stop-Process -Force

# Restart service
cd d:\project\gemini_service
D:/project/.venv/Scripts/python.exe service_v2.py
```

### Face Recognition Errors

- Ensure reference images are in `gazer_project/reference_db/`
- Images should be clear, frontal face photos (.jpg, .jpeg, .png)
- Check console for "Total reference images loaded: X"

### Checkbox Not Enabling

- Scroll all the way to the bottom of the T&C div
- The scroll detection triggers when you reach within 10px of bottom

### Verify Button Stuck Disabled

- Must capture photo first
- Must scroll to bottom and check the T&C checkbox
- Both conditions required

## Development

### Add Reference Images

Place face images in `gazer_project/reference_db/`:
```
gazer_project/reference_db/
├── person1.jpg
├── person2.png
└── admin.jpeg
```

### Customize T&C

Edit `gazer_project/templates/index.html`:
```html
<div class="term">Your custom term here</div>
```

### Change Ports

**Gemini Service:**
```python
# service_v2.py
port = int(os.environ.get("PORT", 5001))  # Change 5001
```

**Main App:**
```python
# app.py
def get_gemini_explanation(prompt):
    url = "http://localhost:5001/explain"  # Update port
```

## Production Notes

⚠️ Flask development server is NOT for production
⚠️ Add authentication before deploying
⚠️ Use HTTPS for webcam access in production
⚠️ Consider using gunicorn/waitress for production WSGI

## License

Educational/Demo Project
