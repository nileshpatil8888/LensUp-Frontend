# LensUp Backend - Startup Script
# PowerShell Version

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "  LensUp Backend - Startup Script" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $scriptPath "LensUp-Backend"

Write-Host "[1/3] Building all services..." -ForegroundColor Yellow
Write-Host ""
Set-Location $backendPath
& .\gradlew clean build -x test
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Build failed!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "[2/3] Starting all services..." -ForegroundColor Yellow
Write-Host ""

function Start-LensUpService {
    param (
        [string]$ServiceName,
        [int]$Port,
        [string]$ServicePath
    )
    
    Write-Host "Starting $ServiceName on port $Port..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host 'Starting $ServiceName...' -ForegroundColor Cyan; .\gradlew :$ServicePath:bootRun"
    Start-Sleep -Seconds 3
}

# Start all services
Start-LensUpService -ServiceName "Auth Service" -Port 8081 -ServicePath "auth-service"
Start-LensUpService -ServiceName "User Profile Service" -Port 8082 -ServicePath "user-profile-service"
Start-LensUpService -ServiceName "Booking Service" -Port 8083 -ServicePath "booking-service"
Start-LensUpService -ServiceName "Feed Service" -Port 8084 -ServicePath "feed-service"
Start-LensUpService -ServiceName "Reel Service" -Port 8085 -ServicePath "reel-service"
Start-LensUpService -ServiceName "Photographer Service" -Port 8087 -ServicePath "photographer-service"
Start-LensUpService -ServiceName "Review Service" -Port 8088 -ServicePath "review-service"
Start-LensUpService -ServiceName "API Gateway" -Port 8089 -ServicePath "api-gateway"

Write-Host ""
Write-Host "[3/3] Starting Frontend..." -ForegroundColor Yellow
Start-Sleep -Seconds 5
Set-Location $scriptPath
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptPath'; Write-Host 'Starting Frontend...' -ForegroundColor Magenta; npm run dev"

Write-Host ""
Write-Host "====================================" -ForegroundColor Green
Write-Host "  All Services Started!" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend Services:" -ForegroundColor Cyan
Write-Host "  - Auth Service:         http://localhost:8081"
Write-Host "  - User Profile Service: http://localhost:8082"
Write-Host "  - Booking Service:      http://localhost:8083"
Write-Host "  - Feed Service:         http://localhost:8084"
Write-Host "  - Reel Service:         http://localhost:8085"
Write-Host "  - Photographer Service: http://localhost:8087"
Write-Host "  - Review Service:       http://localhost:8088"
Write-Host "  - API Gateway:          http://localhost:8089"
Write-Host ""
Write-Host "Frontend:" -ForegroundColor Magenta
Write-Host "  - React App:            http://localhost:8086"
Write-Host ""
Write-Host "Press Enter to exit (services will continue running)..."
Read-Host
