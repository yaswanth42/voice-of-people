# Voice of the People - Enterprise Start Script
# This script starts the AI Service, Backend API, and Frontend Application.

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "  Starting Voice of the People Platform...   " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

$WorkspacePath = $PSScriptRoot

# 1. Start AI Microservice (Port 8000)
Write-Host "-> Starting AI Service on Port 8000..." -ForegroundColor Yellow
$AiScript = @"
cd `"$WorkspacePath\ai-service`"
if (Test-Path 'venv\Scripts\activate.ps1') {
    . .\venv\Scripts\activate.ps1
}
uvicorn main:app --reload --port 8000
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $AiScript -WindowStyle Normal

# 2. Start Backend API (Port 5000)
Write-Host "-> Starting Node.js Backend on Port 5000..." -ForegroundColor Yellow
$BackendScript = @"
cd `"$WorkspacePath\backend`"
node server.js
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $BackendScript -WindowStyle Normal

# 3. Start React Frontend (Port 5173/5174)
Write-Host "-> Starting React Frontend..." -ForegroundColor Yellow
$FrontendScript = @"
cd `"$WorkspacePath\frontend`"
npm run dev
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $FrontendScript -WindowStyle Normal

Write-Host "`nAll services have been started in separate windows." -ForegroundColor Green
Write-Host "If you closed the windows and want to stop everything, you can close the individual PowerShell windows."
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Frontend URL: http://localhost:5173"
Write-Host "Test Accounts:"
Write-Host " Admin: admin@vop.com / password123"
Write-Host " Citizen: citizen@vop.com / password123"
Write-Host " Department: publicworks@vop.com / password123"
Write-Host "=============================================" -ForegroundColor Cyan
