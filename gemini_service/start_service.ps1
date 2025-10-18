# Start Gemini Microservice
# This script starts the Gemini explanation service on port 5001

Write-Host "Starting Gemini Microservice..." -ForegroundColor Green

# Check if service is already running
$existingProcess = Get-Process python -ErrorAction SilentlyContinue | Where-Object {
    $_.MainWindowTitle -like "*service_v2*" -or 
    (Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue | Where-Object { $_.OwningProcess -eq $_.Id })
}

if ($existingProcess) {
    Write-Host "Gemini service already running on port 5001" -ForegroundColor Yellow
    exit 0
}

# Start the service
$pythonPath = "D:/project/.venv/Scripts/python.exe"
$servicePath = "d:\project\gemini_service\service_v2.py"

Write-Host "Starting service at $servicePath" -ForegroundColor Cyan
Start-Process -FilePath $pythonPath -ArgumentList $servicePath -WindowStyle Minimized

# Wait a moment and verify it started
Start-Sleep -Seconds 2

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5001/health" -UseBasicParsing -TimeoutSec 3
    Write-Host "✓ Gemini service started successfully!" -ForegroundColor Green
    Write-Host "  Health check: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to start Gemini service" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
}
