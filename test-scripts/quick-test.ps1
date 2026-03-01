# Simple Manual Tests - Testing Core Functionality

Write-Host "`n=== LensUp Platform - Quick Test ===" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost"

# Test 1: Auth Service - Register and Login
Write-Host "Test 1: Auth Service" -ForegroundColor Yellow
$registerData = @{
    email = "quicktest$(Get-Random)@test.com"
    password = "Password123!"
    firstName = "Quick"
    lastName = "Test"
    phone = "555-TEST"
    role = "PHOTOGRAPHER"
} | ConvertTo-Json

try {
    $signupResult = Invoke-RestMethod -Method POST -Uri "$baseUrl`:8081/api/v1/auth/signup" -Body $registerData -ContentType "application/json"
    Write-Host "✓ Signup successful" -ForegroundColor Green
    Write-Host "  User ID: $($signupResult.userId)" -ForegroundColor Gray
    Write-Host "  Email: $($signupResult.email)" -ForegroundColor Gray
    
    $token = $signupResult.token
    
    # Try to login
    $loginData = @{
        email = $signupResult.email
        password = "Password123!"
    } | ConvertTo-Json
    
    $loginResult = Invoke-RestMethod -Method POST -Uri "$baseUrl`:8081/api/v1/auth/signin" -Body $loginData -ContentType "application/json"
    Write-Host "✓ Login successful" -ForegroundColor Green
}
catch {
    Write-Host "✗ Auth test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Feed Service - Get Feed
Write-Host "`nTest 2: Feed Service - Get Feed" -ForegroundColor Yellow
try {
    $feedResult = Invoke-RestMethod -Method GET -Uri "$baseUrl`:8084/api/feed" 
    Write-Host "✓ Feed retrieval successful" -ForegroundColor Green
    Write-Host "  Posts count: $($feedResult.Count)" -ForegroundColor Gray
}
catch {
    Write-Host "✗ Feed test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "  Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Gray
}

# Test 3: Reel Service - Get Reels
Write-Host "`nTest 3: Reel Service - Get Reels" -ForegroundColor Yellow
try {
    $reelsResult = Invoke-RestMethod -Method GET -Uri "$baseUrl`:8085/api/reels"
    Write-Host "✓ Reels retrieval successful" -ForegroundColor Green
    Write-Host "  Reels count: $($reelsResult.Count)" -ForegroundColor Gray
}
catch {
    Write-Host "✗ Reels test failed: $($_.Exception.Message)" -ForegroundColor Red
}

#Test 4: Check service endpoints structure
Write-Host "`nTest 4: Service Endpoints Exploration" -ForegroundColor Yellow

Write-Host "  Testing /api/users endpoint..." -ForegroundColor Cyan
try {
    $headers = @{ Authorization = "Bearer $token" }
    $result = Invoke-RestMethod -Method GET -Uri "$baseUrl`:8082/api/users/me" -Headers $headers
    Write-Host "✓ User Profile Service responding at /api/users" -ForegroundColor Green
    Write-Host "    Profile ID: $($result.id)" -ForegroundColor Gray
}
catch {
    Write-Host "✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Quick Test Complete ===" -ForegroundColor Cyan
Write-Host ""
