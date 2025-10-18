// Eye-Controlled Reading Verification - With Camera Debuglet capturedImage=null;const video=document.getElementById("video");const captureBtn=document.getElementById("capture-btn");const statusDiv=document.getElementById("status");const resultDiv=document.getElementById("result");const explanationDiv=document.getElementById("explanation");const termsDiv=document.getElementById("terms");const readingStatusDiv=document.getElementById("reading-status");const readingTextDiv=document.getElementById("reading-text");const progressFill=document.getElementById("progress-fill");let streamStarted=false;let webgazerStarted=false;let isVerified=false;let readingStartTime=null;let maxScrollReached=0;let totalScrollableHeight=0;navigator.mediaDevices.getUserMedia({video:true}).then(stream=>{video.srcObject=stream;streamStarted=true;video.onloadedmetadata=()=>{video.play();statusDiv.innerText="Webcam ready.";}}).catch(()=>{statusDiv.innerText="Webcam denied."});captureBtn.onclick=async()=>{if(!streamStarted||video.videoWidth===0)return;const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext("2d").drawImage(video,0,0,canvas.width,canvas.height);capturedImage=canvas.toDataURL("image/jpeg");captureBtn.disabled=true;statusDiv.innerText="Verifying...";await verifyIdentity()};async function verifyIdentity(){if(!capturedImage)return;try{const res=await fetch("/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({selfie:capturedImage})});const data=await res.json();resultDiv.innerText=data.message;if(data.explanation)explanationDiv.innerText="AI: "+data.explanation;if(data.message&&data.message.includes("Verified")){isVerified=true;statusDiv.innerText="Verified!";setTimeout(()=>startEyeTracking(),1500)}else{statusDiv.innerText="Not verified";captureBtn.disabled=false}}catch(err){statusDiv.innerText="Error";captureBtn.disabled=false}}function startEyeTracking(){if(webgazerStarted)return;totalScrollableHeight=termsDiv.scrollHeight-termsDiv.clientHeight;readingStartTime=Date.now();readingStatusDiv.style.display="block";statusDiv.innerText="Monitoring...";webgazer.setRegression('ridge').setGazeListener((data,timestamp)=>{if(data==null||!isVerified)return;const relativeY=data.y/window.innerHeight;if(relativeY>0.7)termsDiv.scrollTop+=2;else if(relativeY<0.3)termsDiv.scrollTop-=2;if(termsDiv.scrollTop>maxScrollReached){maxScrollReached=termsDiv.scrollTop;updateReadingProgress()}}).begin();webgazer.showVideo(false).showFaceOverlay(false).showFaceFeedbackBox(false);webgazerStarted=true}function updateReadingProgress(){const progress=Math.min(100,(maxScrollReached/totalScrollableHeight)*100);progressFill.style.width=progress+"%";const time=Math.floor((Date.now()-readingStartTime)/1000);readingTextDiv.innerText=Progress: % | Time: s;if(progress>=95)statusDiv.innerText="Reading complete!"}termsDiv.addEventListener("contextmenu",async(e)=>{e.preventDefault();if(e.target.classList.contains("term")){const statement=e.target.innerText;explanationDiv.innerText="Getting...";try{const res=await fetch("/explain",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({statement})});const data=await res.json();explanationDiv.innerText="AI: "+data.explanation}catch(err){explanationDiv.innerText="Error"}}});

let capturedImage = null;
const video = document.getElementById("video");
const captureBtn = document.getElementById("capture-btn");
const statusDiv = document.getElementById("status");
const resultDiv = document.getElementById("result");
const explanationDiv = document.getElementById("explanation");
const termsDiv = document.getElementById("terms");
const readingStatusDiv = document.getElementById("reading-status");
const readingTextDiv = document.getElementById("reading-text");
const progressFill = document.getElementById("progress-fill");
const checkboxContainer = document.getElementById("checkbox-container");
const agreeCheckbox = document.getElementById("agree-checkbox");
const checkboxStatus = document.getElementById("checkbox-status");

let streamStarted = false;
let webgazerStarted = false;
let isVerified = false;
let readingStartTime = null;
let maxScrollReached = 0;
let totalScrollableHeight = 0;
let checkboxShown = false;

// Camera access with detailed error handling
console.log("Requesting camera access...");
statusDiv.innerText = "🔄 Requesting camera access...";

navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
        console.log("Camera access granted!");
        video.srcObject = stream;
        streamStarted = true;
        video.onloadedmetadata = () => {
            video.play();
            statusDiv.innerText = "✓ Webcam ready. Click Capture Photo to start.";
            console.log("Video playing, dimensions:", video.videoWidth, "x", video.videoHeight);
        };
    })
    .catch(error => {
        console.error("Camera error:", error);
        if (error.name === 'NotAllowedError') {
            statusDiv.innerText = "❌ Camera permission denied. Please allow camera access and refresh the page.";
        } else if (error.name === 'NotFoundError') {
            statusDiv.innerText = "❌ No camera found. Please connect a camera.";
        } else if (error.name === 'NotReadableError') {
            statusDiv.innerText = "❌ Camera is in use by another application. Please close other apps.";
        } else {
            statusDiv.innerText = "❌ Camera error: " + error.message;
        }
    });

// Capture and auto-verify
captureBtn.onclick = async () => {
    console.log("Capture button clicked");
    if (!streamStarted) {
        statusDiv.innerText = "❌ Camera not ready yet!";
        return;
    }
    if (video.videoWidth === 0 || video.videoHeight === 0) {
        statusDiv.innerText = "❌ Video not loaded. Please wait...";
        return;
    }
    
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    capturedImage = canvas.toDataURL("image/jpeg");
    
    console.log("Photo captured, size:", capturedImage.length);
    captureBtn.disabled = true;
    statusDiv.innerText = "📸 Photo captured! Verifying identity...";
    
    await verifyIdentity();
};

// Verify identity
async function verifyIdentity() {
    if (!capturedImage) {
        console.error("No image captured");
        return;
    }
    
    console.log("Sending verification request...");
    try {
        const res = await fetch("/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ selfie: capturedImage })
        });
        const data = await res.json();
        console.log("Verification response:", data);
        
        resultDiv.innerText = data.message;
        
        if (data.explanation) {
            explanationDiv.innerText = "💡 AI Analysis: " + data.explanation;
        }
        
        if (data.message && data.message.includes("Verified")) {
            isVerified = true;
            statusDiv.innerText = "✅ Identity verified! Starting eye-tracking in 1.5 seconds...";
            console.log("Verification successful, starting eye tracking...");
            setTimeout(() => startEyeTracking(), 1500);
        } else {
            statusDiv.innerText = "❌ Identity not verified. Try again.";
            captureBtn.disabled = false;
        }
    } catch (err) {
        console.error("Verification error:", err);
        statusDiv.innerText = "❌ Network error. Check if server is running.";
        captureBtn.disabled = false;
    }
}

// Start eye tracking
function startEyeTracking() {
    if (webgazerStarted) {
        console.log("Eye tracking already started");
        return;
    }
    
    console.log("Starting eye tracking...");
    totalScrollableHeight = termsDiv.scrollHeight - termsDiv.clientHeight;
    readingStartTime = Date.now();
    readingStatusDiv.style.display = "block";
    statusDiv.innerText = "👀 Monitoring your reading... Look at bottom to scroll down, top to scroll up.";
    
    webgazer.setRegression('ridge')
        .setGazeListener((data, timestamp) => {
            if (data == null || !isVerified) return;
            
            const relativeY = data.y / window.innerHeight;
            
            if (relativeY > 0.7) {
                termsDiv.scrollTop += 2;
            } else if (relativeY < 0.3) {
                termsDiv.scrollTop -= 2;
            }
            
            if (termsDiv.scrollTop > maxScrollReached) {
                maxScrollReached = termsDiv.scrollTop;
                updateReadingProgress();
            }
        })
        .begin();
    
    webgazer.showVideo(false).showFaceOverlay(false).showFaceFeedbackBox(false);
    webgazerStarted = true;
    console.log("Eye tracking started successfully");
}

// Update reading progress
function updateReadingProgress() {
    const progress = Math.min(100, (maxScrollReached / totalScrollableHeight) * 100);
    progressFill.style.width = progress + "%";
    const time = Math.floor((Date.now() - readingStartTime) / 1000);
    
    readingTextDiv.innerText = `Progress: ${Math.floor(progress)}% | Time: ${time}s`;
    
    // Show checkbox at 90%+
    if (progress >= 90 && !checkboxShown) {
        checkboxShown = true;
        checkboxContainer.style.display = "block";
        statusDiv.innerText = "✅ Reading threshold reached! Please check the box below to confirm.";
        console.log("Reading threshold reached (90%+), showing checkbox");
    }
    
    if (progress >= 95) {
        console.log("Reading completed:", progress + "%");
    }
}

// Right-click for AI explanation
termsDiv.addEventListener("contextmenu", async (e) => {
    e.preventDefault();
    if (e.target.classList.contains("term")) {
        const statement = e.target.innerText;
        console.log("Getting explanation for:", statement);
        explanationDiv.innerText = "🤔 Getting AI explanation...";
        
        try {
            const res = await fetch("/explain", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ statement })
            });
            const data = await res.json();
            explanationDiv.innerText = "💡 AI Explanation: " + data.explanation;
            console.log("Explanation received");
        } catch (err) {
            console.error("Explanation error:", err);
            explanationDiv.innerText = "❌ Error getting explanation. Check if Gemini service is running.";
        }
    }
});

// Checkbox agreement handler
agreeCheckbox.addEventListener("change", () => {
    if (agreeCheckbox.checked) {
        checkboxStatus.innerText = "✅ Thank you! You have agreed to the Terms & Conditions.";
        statusDiv.innerText = "✅ Agreement complete! You may now proceed.";
        console.log("User agreed to terms");
    } else {
        checkboxStatus.innerText = "";
        statusDiv.innerText = "⚠️ Please check the box to confirm your agreement.";
    }
});

console.log("Script loaded successfully");
