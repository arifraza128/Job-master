# Start all Job Master services + unified frontend in separate PowerShell windows
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Job Master Unified Stack..." -ForegroundColor Cyan
Write-Host "  1. Job Master Node API      -> http://localhost:5000" -ForegroundColor Green
Write-Host "  2. JobGuard AI FastAPI      -> http://localhost:8000" -ForegroundColor Green
Write-Host "  3. ATS Analyzer FastAPI     -> http://localhost:8001" -ForegroundColor Green
Write-Host "  4. Unified Frontend (Vite)  -> http://localhost:5173" -ForegroundColor Green

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\services\ats_analyzer'; python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8001 --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"
