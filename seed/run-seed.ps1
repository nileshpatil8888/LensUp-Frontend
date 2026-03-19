# LensUp Platform - Database Seeder Runner
# ==========================================
# Usage: .\seed\run-seed.ps1
# 
# Prerequisites: Node.js, npm, PostgreSQL running
# Password for all seeded users: Test@1234

param(
    [switch]$ResetOnly,
    [switch]$SkipReset
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " LensUp Platform - Master Seeder" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check PostgreSQL is accessible
Write-Host "Checking PostgreSQL connection..." -ForegroundColor Yellow
try {
    $testResult = node -e "
        const pg = require('pg');
        const pool = new pg.Pool({ host:'localhost', port:5432, database:'Lensup', user:'postgres', password:'password' });
        pool.query('SELECT 1').then(() => { console.log('OK'); pool.end(); }).catch(e => { console.log('FAIL:' + e.message); pool.end(); process.exit(1); });
    " 2>&1
    if ($testResult -match "FAIL") {
        Write-Host "ERROR: Cannot connect to PostgreSQL. Is it running?" -ForegroundColor Red
        Write-Host "  Start with: docker-compose up -d postgres" -ForegroundColor Gray
        exit 1
    }
    Write-Host "  PostgreSQL: Connected" -ForegroundColor Green
} catch {
    Write-Host "ERROR: pg module not found. Run: npm install pg" -ForegroundColor Red
    exit 1
}

# Build args
$args = @()
if ($ResetOnly) { $args += "--reset-only" }
if ($SkipReset) { $args += "--skip-reset" }

# Run seeder
Write-Host ""
Write-Host "Running seeder..." -ForegroundColor Yellow
Write-Host ""

Push-Location $RootDir
try {
    node seed/seeder.mjs @args
    if ($LASTEXITCODE -ne 0) {
        Write-Host "" 
        Write-Host "Seeder FAILED with exit code $LASTEXITCODE" -ForegroundColor Red
        exit $LASTEXITCODE
    }
} finally {
    Pop-Location
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host " Seeder completed successfully!" -ForegroundColor Green
Write-Host " Login: any seeded email / Test@1234" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
