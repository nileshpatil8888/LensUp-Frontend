#!/usr/bin/env pwsh
# Snapzera - Full Stack Startup Script (Backend + Frontend)

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Snapzera - Full Stack Startup" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check Docker is installed
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Docker is not installed or not in PATH." -ForegroundColor Red
    Write-Host "Install Docker Desktop from https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Check Docker is running
$dockerInfo = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Docker Desktop is not running. Please start it first." -ForegroundColor Red
    exit 1
}

# Check Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js is not installed." -ForegroundColor Red
    exit 1
}

Write-Host "[1/3] Starting backend (Docker Compose)..." -ForegroundColor Yellow
Write-Host "  - PostgreSQL 15 (port 5432)"
Write-Host "  - Snapzera Server (port 8089)"
Write-Host ""

Push-Location "$PSScriptRoot\LensUp-Backend"
docker compose up --build -d
$exitCode = $LASTEXITCODE
Pop-Location

if ($exitCode -ne 0) {
    Write-Host "ERROR: Docker Compose failed to start." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[2/3] Waiting for backend to be ready..." -ForegroundColor Yellow
$maxAttempts = 30
$attempt = 0
$ready = $false
while ($attempt -lt $maxAttempts -and -not $ready) {
    $attempt++
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:8089/actuator/health" -TimeoutSec 2 -ErrorAction Stop
        if ($response.status -eq "UP") {
            $ready = $true
        }
    } catch {
        Write-Host "  Waiting... ($attempt/$maxAttempts)" -ForegroundColor DarkGray -NoNewline
        Write-Host "`r" -NoNewline
    }
}

if (-not $ready) {
    Write-Host "WARNING: Backend may still be starting. Check logs with: docker compose -f LensUp-Backend/docker-compose.yml logs -f" -ForegroundColor Yellow
} else {
    Write-Host "  Backend is UP!" -ForegroundColor Green
}

Write-Host ""
Write-Host "[3/3] Starting frontend (Vite dev server)..." -ForegroundColor Yellow
Write-Host ""

# Install deps if needed
if (-not (Test-Path "$PSScriptRoot\node_modules")) {
    Write-Host "  Installing dependencies..." -ForegroundColor DarkGray
    Push-Location $PSScriptRoot
    npm install
    Pop-Location
}

Write-Host "============================================" -ForegroundColor Green
Write-Host "  Snapzera is running!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend: " -NoNewline; Write-Host "http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend:  " -NoNewline; Write-Host "http://localhost:8089" -ForegroundColor Cyan
Write-Host "  Health:   " -NoNewline; Write-Host "http://localhost:8089/actuator/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "  To stop backend:  " -NoNewline; Write-Host "docker compose -f LensUp-Backend/docker-compose.yml down" -ForegroundColor DarkGray
Write-Host "  To stop frontend: " -NoNewline; Write-Host "Ctrl+C in this window" -ForegroundColor DarkGray
Write-Host "============================================" -ForegroundColor Green
Write-Host ""

# Start frontend (blocks this terminal - user sees Vite output)
Push-Location $PSScriptRoot
npm run dev
Pop-Location
Write-Host "============================================" -ForegroundColor Green
