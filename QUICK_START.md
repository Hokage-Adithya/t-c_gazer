# QUICK START GUIDE - EYE-CONTROLLED READING VERIFICATION

## ✅ READY TO USE - Updated Flow

### What This Does Now:
1. **Capture Photo** → **AUTO-VERIFY** (no manual button)
2. **Eye Tracking Starts Automatically** after verification
3. **No Scrollbar** - scroll ONLY with your eyes
4. **Progress Tracking** - monitors if you're actually reading

---

## Start the Application

### Step 1: Gemini Service ✅ RUNNING
Already started on port 5001

### Step 2: Start Main App

```powershell
cd d:\project\gazer_project
D:/project/.venv/Scripts/python.exe app.py
```

### Step 3: Open Browser
http://localhost:5000

---

## How It Works (Eyes Only!)

1. **Click "Capture Photo & Start Verification"**
   - Photo captured
   - Identity verified automatically (no manual button!)
   - Eye tracking starts automatically

2. **Read with Your Eyes**
   - Look at BOTTOM of screen → scroll down
   - Look at TOP of screen → scroll up
   - NO manual scrolling allowed!

3. **Progress Monitored**
   - Progress bar shows how much you've read
   - Timer tracks reading time
   - System knows if you're actually reading

4. **Right-Click for AI Explanation**
   - Right-click any term → get instant AI explanation

---

## What Was Fixed

✅ **Removed scrollbar** - overflow:hidden, eye-control only
✅ **Removed checkbox** - no manual interaction
✅ **Removed verify button** - auto-verify on capture
✅ **Auto-start eye tracking** - no button needed
✅ **Fixed Gemini service** - now responding correctly
✅ **Progress monitoring** - tracks reading behavior

---

## Eye Control Tips

- **Calibrate**: Look at the calibration points when WebGazer starts
- **Scroll Down**: Look at bottom 30% of screen
- **Scroll Up**: Look at top 30% of screen  
- **Hold Gaze**: Stay in middle to stop scrolling
- **Be Patient**: Initial calibration takes ~10 seconds

---

## Troubleshooting

**Gemini not responding:**
```powershell
netstat -ano | findstr :5001
# If nothing, restart:
D:/project/.venv/Scripts/python.exe d:\project\gemini_service\service_v2.py
```

**Eye tracking not working:**
- Ensure good lighting
- Look directly at screen
- Wait for WebGazer to calibrate (~10 sec)
- Try recapturing photo

**No AI explanations:**
- Check Gemini service is running (curl http://localhost:5001/health)
- Check browser console for errors (F12)

---

## What Was Fixed

### ✅ Gemini Service Integration
- Created `service_v2.py` that works reliably
- Running on http://localhost:5001
- Auto-responds to /explain requests from both main app and front-end

### ✅ Checkbox Flow Fixed
- Checkbox starts DISABLED
- Only enables after scrolling to bottom of T&C
- Label shows "(scroll to bottom to enable)"
- Changes to normal label when enabled

### ✅ Verify Button Logic Fixed
- Requires BOTH:
  1. Photo captured
  2. Checkbox checked (after scrolling)
- Clear status messages guide the user

### ✅ AI Explanations Working
- Face verification results include AI explanation
- Right-click T&C terms for instant explanation
- All routed through Gemini service on port 5001

---

## Troubleshooting

### "Gemini service not working"

```powershell
# Check status
curl http://localhost:5001/health

# If not running, restart:
Get-Process python | Stop-Process -Force
cd d:\project\gemini_service
D:/project/.venv/Scripts/python.exe service_v2.py
```

### "Checkbox won't enable"

- Make sure you scroll ALL THE WAY to the bottom
- The scroll container must reach within 10px of the bottom
- Try scrolling a bit past the last term

### "Verify button stays disabled"

Check both requirements:
1. Did you capture a photo? (click "Capture Photo")
2. Did you scroll to bottom AND check the box?

---

## Architecture

```
Browser (localhost:5000)
    ↓
Main Flask App (app.py)
    ↓ HTTP POST
Gemini Service (localhost:5001)
    ↓
Returns AI Explanation
```

**Why separate services?**
- Main app uses Python 3.8 (for face_recognition/dlib)
- Gemini service uses Python 3.10+ (for google-generativeai)
- Avoids dependency conflicts

---

## Files Modified

1. `gazer_project/templates/index.html` - Added disabled checkbox, scroll detection UI
2. `gazer_project/static/script.js` - Scroll detection, proper button state management
3. `gazer_project/app.py` - Added /explain route for front-end
4. `gemini_service/service_v2.py` - Working Gemini service (CREATED NEW)
5. `gemini_service/start_service.ps1` - Easy startup script

---

## Next Time You Want to Run It

Terminal 1:
```powershell
cd d:\project\gemini_service
D:/project/.venv/Scripts/python.exe service_v2.py
```

Terminal 2:
```powershell
cd d:\project\gazer_project
D:/project/.venv/Scripts/python.exe app.py
```

Browser: http://localhost:5000

---

✅ EVERYTHING IS READY TO USE!
