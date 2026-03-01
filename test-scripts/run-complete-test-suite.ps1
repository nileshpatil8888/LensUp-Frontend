# ========================================
# LensUp Platform - Complete Test Suite Runner
# ========================================
# This master script runs the complete test automation:
# 1. Verifies services are running
# 2. Populates dummy data
# 3. Runs comprehensive E2E tests
# 4. Generates final report

$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LENSUP PLATFORM - AUTOMATED TEST SUITE" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$startTime = Get-Date

# ========================================
# Step 1: Verify Services
# ========================================
Write-Host "Step 1: Verifying Backend Services..." -ForegroundColor Yellow
Write-Host ""

$requiredPorts = @(8081, 8082, 8083, 8084, 8085)
$serviceNames = @{
    8081 = "Auth Service"
    8082 = "User Profile Service"
    8083 = "Booking Service"
    8084 = "Feed Service"
    8085 = "Reel Service"
}

$allServicesRunning = $true

foreach ($port in $requiredPorts) {
    $listening = netstat -ano | Select-String "LISTENING" | Select-String ":$port "
    
    if ($listening) {
        Write-Host "✓ $($serviceNames[$port]) (Port $port) - Running" -ForegroundColor Green
    }
    else {
        Write-Host "✗ $($serviceNames[$port]) (Port $port) - NOT Running" -ForegroundColor Red
        $allServicesRunning = $false
    }
}

Write-Host ""

if (-not $allServicesRunning) {
    Write-Host "ERROR: Not all services are running!" -ForegroundColor Red
    Write-Host "Please start all backend services before running tests." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To start services, navigate to each service directory and run:" -ForegroundColor Yellow
    Write-Host "  ./gradlew bootRun" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

Write-Host "✓ All backend services are running!" -ForegroundColor Green
Write-Host ""

# ========================================
# Step 2: Populate Dummy Data
# ========================================
Write-Host "Step 2: Populating Database with Test Data..." -ForegroundColor Yellow
Write-Host ""

$populateScript = Join-Path $PSScriptRoot "populate-dummy-data.ps1"

if (Test-Path $populateScript) {
    & $populateScript
    Write-Host ""
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "WARNING: Data population script encountered issues" -ForegroundColor Yellow
        Write-Host "Continuing with tests..." -ForegroundColor Yellow
    }
}
else {
    Write-Host "WARNING: Data population script not found at $populateScript" -ForegroundColor Yellow
    Write-Host "Skipping data population..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Waiting 3 seconds for data to be committed..." -ForegroundColor Cyan
Start-Sleep -Seconds 3
Write-Host ""

# ========================================
# Step 3: Run E2E Tests
# ========================================
Write-Host "Step 3: Running End-to-End Tests..." -ForegroundColor Yellow
Write-Host ""

$testScript = Join-Path $PSScriptRoot "run-e2e-tests.ps1"

if (Test-Path $testScript) {
    & $testScript
    Write-Host ""
}
else {
    Write-Host "ERROR: Test script not found at $testScript" -ForegroundColor Red
    exit 1
}

# ========================================
# Step 4: Final Report
# ========================================
$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  COMPLETE TEST SUITE FINISHED" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Execution Time: $([math]::Round($duration, 2)) seconds" -ForegroundColor White
Write-Host ""
Write-Host "Generated Reports:" -ForegroundColor Yellow
Write-Host "  - test-data-exported.json (Test data details)" -ForegroundColor Cyan
Write-Host "  - test-results-report.json (Detailed test results)" -ForegroundColor Cyan
Write-Host ""
Write-Host "Review the test results above and check the JSON reports for details." -ForegroundColor White
Write-Host ""

# Check if test results report exists and show summary
$reportFile = "test-results-report.json"
if (Test-Path $reportFile) {
    try {
        $report = Get-Content $reportFile -Raw | ConvertFrom-Json
        
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  FINAL TEST SUMMARY" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Total Tests:    $($report.Summary.TotalTests)" -ForegroundColor White
        Write-Host "Passed:         $($report.Summary.PassedTests)" -ForegroundColor Green
        Write-Host "Failed:         $($report.Summary.FailedTests)" -ForegroundColor Red
        Write-Host "Success Rate:   $($report.Summary.SuccessRate)%" -ForegroundColor $(if ($report.Summary.SuccessRate -ge 90) { "Green" } else { "Yellow" })
        Write-Host ""
        
        if ($report.Summary.SuccessRate -eq 100) {
            Write-Host "🎉 PERFECT! All features are working correctly!" -ForegroundColor Green
        }
        elseif ($report.Summary.SuccessRate -ge 90) {
            Write-Host "✅ GOOD! Most features working, minor issues detected." -ForegroundColor Yellow
        }
        elseif ($report.Summary.SuccessRate -ge 70) {
            Write-Host "⚠️  WARNING! Some features have issues." -ForegroundColor Yellow
        }
        else {
            Write-Host "❌ CRITICAL! Multiple features failing." -ForegroundColor Red
        }
        
        Write-Host ""
    }
    catch {
        Write-Host "Could not parse test results report" -ForegroundColor Yellow
    }
}

Write-Host "Test suite execution complete!" -ForegroundColor Cyan
Write-Host ""
