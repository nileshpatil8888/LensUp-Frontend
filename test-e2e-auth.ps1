# ====================================================================
# LensUp Backend - End-to-End Authentication Testing Script
# ====================================================================

$ErrorActionPreference = "Continue"
$global:testsPassed = 0
$global:testsFailed = 0
$global:jwtToken = ""
$global:testUserId = ""

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LensUp E2E Authentication Test Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# ====================================================================
# Step 1: Check Service Health
# ====================================================================
Write-Host "[Step 1] Checking all services health..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor  DarkGray

$services = @(
    @{Name="Auth Service"; Port=8081},
    @{Name="User Profile Service"; Port=8082},
    @{Name="Booking Service"; Port=8083},
    @{Name="Feed Service"; Port=8084},
    @{Name="Reel Service"; Port=8085},
    @{Name="Photographer Service"; Port=8087},
    @{Name="Review Service"; Port=8088},
    @{Name="API Gateway"; Port=8089}
)

$allServicesUp = $true
foreach($service in $services) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$($service.Port)/actuator/health" -Method GET -Time outSec 3 -UseBasicParsing -ErrorAction Stop
        Write-Host "  OK $($service.Name) (Port $($service.Port)): UP" -ForegroundColor Green
    } catch {
        Write-Host "  XX $($service.Name) (Port $($service.Port)): DOWN" -ForegroundColor Red
        $allServicesUp = $false
    }
}

if (-not $allServicesUp) {
    Write-Host ""
    Write-Host "ERROR: Not all services are running. Please start all services first." -ForegroundColor Red
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "All services are UP and healthy!" -ForegroundColor Green
Write-Host ""

# ====================================================================
# Step 2: Test User Registration
# ====================================================================
Write-Host "[Step 2] Testing User Registration..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

$timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$testEmail = "testuser_$timestamp@lensup.com"
$testPassword = "SecurePass123!"

$registerPayload = @{
    email = $testEmail
    password = $testPassword
    fullName = "Test User $timestamp"
    role = "CLIENT"
} | ConvertTo-Json

Write-Host "  -> Registering user: $testEmail" -ForegroundColor Cyan

try {
    $registerResponse = Invoke-WebRequest -Uri "http://localhost:8081/api/v1/auth/register" -Method POST -Body $registerPayload -ContentType "application/json" -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    if ($registerResponse.StatusCode -eq 200 -or $registerResponse.StatusCode -eq 201) {
        Write-Host "  OK Registration successful!" -ForegroundColor Green
        Write-Host "     Status: $($registerResponse.StatusCode)" -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected status code: $($registerResponse.StatusCode)" -ForegroundColor Red
        $global:testsFailed++
    }
} catch {
    Write-Host "  XX Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    $global:testsFailed++
}

Start-Sleep -Seconds 2

# ====================================================================
# Step 3: Test User Sign-In and JWT Token Generation
# ====================================================================
Write-Host ""
Write-Host "[Step 3] Testing User Sign-In (JWT Token)..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

$signinPayload = @{
    email = $testEmail
    password = $testPassword
} | ConvertTo-Json

Write-Host "  -> Signing in as: $testEmail" -ForegroundColor Cyan

try {
    $signinResponse = Invoke-WebRequest -Uri "http://localhost:8081/api/v1/auth/signin" -Method POST -Body $signinPayload -ContentType "application/json" -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    if ($signinResponse.StatusCode -eq 200) {
        $signinData = $signinResponse.Content | ConvertFrom-Json
        $global:jwtToken = $signinData.token
        $global:testUserId = $signinData.id
        
        Write-Host "  OK Sign-in successful!" -ForegroundColor Green
        Write-Host "     User ID: $global:testUserId" -ForegroundColor DarkGray
        Write-Host "     Token (first 50 chars): $($global:jwtToken.Substring(0, [Math]::Min(50, $global:jwtToken.Length)))..." -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected status code: $($signinResponse.StatusCode)" -ForegroundColor Red
        $global:testsFailed++
    }
} catch {
    Write-Host "  XX Sign-in failed: $($_.Exception.Message)" -ForegroundColor Red
    $global:testsFailed++
    Write-Host ""
    Write-Host "Cannot continue without JWT token. Exiting." -ForegroundColor Red
    Write-Host ""
    exit 1
}

# ====================================================================
# Step 4: Test Protected Endpoint - User Profile Service
# ====================================================================
Write-Host ""
Write-Host "[Step 4] Testing Protected Endpoint - User Profile..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

Write-Host "  -> Accessing User Profile with JWT token" -ForegroundColor Cyan

try {
    $headers = @{
        "Authorization" = "Bearer $global:jwtToken"
    }
    
    $profileResponse = Invoke-WebRequest -Uri "http://localhost:8082/api/v1/profile" -Method GET -Headers $headers -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    if ($profileResponse.StatusCode -eq 200) {
        $profileData = $profileResponse.Content | ConvertFrom-Json
        Write-Host "  OK Successfully accessed User Profile!" -ForegroundColor Green
        Write-Host "     Profile ID: $($profileData.id)" -ForegroundColor DarkGray
        Write-Host "     Email: $($profileData.email)" -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected status code: $($profileResponse.StatusCode)" -ForegroundColor Red
        $global:testsFailed++
    }
} catch {
    Write-Host "  XX Failed to access User Profile: $($_.Exception.Message)" -ForegroundColor Red
    $global:testsFailed++
}

# ====================================================================
# Step 5: Test Protected Endpoint - Booking Service
# ====================================================================
Write-Host ""
Write-Host "[Step 5] Testing Protected Endpoint - Booking Service..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

Write-Host "  -> Accessing My Bookings with JWT token" -ForegroundColor Cyan

try {
    $headers = @{
        "Authorization" = "Bearer $global:jwtToken"
    }
    
    $bookingsResponse = Invoke-WebRequest -Uri "http://localhost:8083/api/v1/bookings/my-bookings" -Method GET -Headers $headers -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    if ($bookingsResponse.StatusCode -eq 200) {
        Write-Host "  OK Successfully accessed Booking Service!" -ForegroundColor Green
        Write-Host "     Status: $($bookingsResponse.StatusCode)" -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected status code: $($bookingsResponse.StatusCode)" -ForegroundColor Red
        $global:testsFailed++
    }
} catch {
    Write-Host "  XX Failed to access Booking Service: $($_.Exception.Message)" -ForegroundColor Red
    $global:testsFailed++
}

# ====================================================================
# Step 6: Test Protected Endpoint - Feed Service
# ====================================================================
Write-Host ""
Write-Host "[Step 6] Testing Protected Endpoint - Feed Service..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

Write-Host "  -> Accessing Feed with JWT token" -ForegroundColor Cyan

try {
    $headers = @{
        "Authorization" = "Bearer $global:jwtToken"
    }
    
    $feedResponse = Invoke-WebRequest -Uri "http://localhost:8084/api/v1/feed?page=0&size=10" -Method GET -Headers $headers -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    if ($feedResponse.StatusCode -eq 200) {
        Write-Host "  OK Successfully accessed Feed Service!" -ForegroundColor Green
        Write-Host "     Status: $($feedResponse.StatusCode)" -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected status code: $($feedResponse.StatusCode)" -ForegroundColor Red
        $global:testsFailed++
    }
} catch {
    Write-Host "  XX Failed to access Feed Service: $($_.Exception.Message)" -ForegroundColor Red
    $global:testsFailed++
}

# ====================================================================
# Step 7: Test Unauthorized Access (No JWT Token)
# ====================================================================
Write-Host ""
Write-Host "[Step 7] Testing Unauthorized Access (No JWT)..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

Write-Host "  -> Attempting to access protected endpoint without token" -ForegroundColor Cyan

try {
    $unauthorizedResponse = Invoke-WebRequest -Uri "http://localhost:8082/api/v1/profile" -Method GET -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    # If we reach here, it means the endpoint didnt require auth (BAD!)
    Write-Host "  XX SECURITY ISSUE: Endpoint accessible without JWT!" -ForegroundColor Red
    Write-Host "     Status: $($unauthorizedResponse.StatusCode)" -ForegroundColor DarkGray
    $global:testsFailed++
} catch {
    # Expected to fail with 401 or 403
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401 -or $statusCode -eq 403) {
        Write-Host "  OK Correctly denied access without JWT!" -ForegroundColor Green
        Write-Host "     Status: $statusCode" -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
        $global:testsFailed++
    }
}

# ====================================================================
# Step 8: Test Invalid JWT Token
# ====================================================================
Write-Host ""
Write-Host "[Step 8] Testing Invalid JWT Token..." -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray

Write-Host "  -> Attempting to access with invalid token" -ForegroundColor Cyan

try {
    $headers = @{
        "Authorization" = "Bearer invalid.jwt.token.here"
    }
    
    $invalidTokenResponse = Invoke-WebRequest -Uri "http://localhost:8082/api/v1/profile" -Method GET -Headers $headers -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    
    # If we reach here, it means invalid token was accepted (BAD!)
    Write-Host "  XX SECURITY ISSUE: Invalid JWT token accepted!" -ForegroundColor Red
    $global:testsFailed++
} catch {
    # Expected to fail with 401 or 403
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401 -or $statusCode -eq 403) {
        Write-Host "  OK Correctly rejected invalid JWT!" -ForegroundColor Green
        Write-Host "     Status: $statusCode" -ForegroundColor DarkGray
        $global:testsPassed++
    } else {
        Write-Host "  XX Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
        $global:testsFailed++
    }
}

# ====================================================================
# Test Summary
# ====================================================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Results Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$totalTests = $global:testsPassed + $global:testsFailed
Write-Host ""
Write-Host "  Total Tests: $totalTests" -ForegroundColor White
Write-Host "  Passed: $global:testsPassed" -ForegroundColor Green
Write-Host "  Failed: $global:testsFailed" -ForegroundColor Red

if ($totalTests -gt 0) {
    $successRate = [math]::Round(($global:testsPassed / $totalTests) * 100, 2)
    Write-Host "  Success Rate: $successRate%" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

if ($global:testsFailed -eq 0) {
    Write-Host "  ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "  JWT Authentication is working correctly!" -ForegroundColor Green
} else {
    Write-Host "  SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "  Please review the failed test cases above." -ForegroundColor Yellow
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

exit $global:testsFailed
