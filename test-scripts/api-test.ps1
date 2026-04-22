#!/usr/bin/env pwsh
# Comprehensive API Test Script for SnapzEra Backend
# Tests all major endpoints and creates test users

$BASE = "http://localhost:8089"
$results = @()

function Invoke-Api {
    param(
        [string]$Url,
        [string]$Method = "GET",
        [string]$Body = "",
        [string]$Token = ""
    )
    
    $headers = @{ "Content-Type" = "application/json" }
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $headers
            TimeoutSec = 30
            UseBasicParsing = $true
        }
        if ($Body) { $params["Body"] = $Body }
        
        $resp = Invoke-WebRequest @params
        return @{ status = [int]$resp.StatusCode; body = $resp.Content; ok = $true }
    }
    catch [System.Net.WebException] {
        $stream = $_.Exception.Response?.GetResponseStream()
        $statusCode = [int]$_.Exception.Response.StatusCode
        $body = ""
        if ($stream) {
            $reader = [System.IO.StreamReader]::new($stream)
            $body = $reader.ReadToEnd()
        }
        return @{ status = $statusCode; body = $body; ok = $false }
    }
    catch {
        return @{ status = 0; body = $_.Exception.Message; ok = $false }
    }
}

function Test-Api {
    param([string]$Name, [hashtable]$Result, [int]$ExpectedStatus = 200)
    $pass = $Result.status -eq $ExpectedStatus
    $icon = if ($pass) { "PASS" } else { "FAIL" }
    Write-Host "[$icon] $Name — HTTP $($Result.status)" -ForegroundColor $(if ($pass) { "Green" } else { "Red" })
    if (-not $pass) {
        Write-Host "       Body: $($Result.body | Select-Object -First 1)" -ForegroundColor Yellow
    }
    $script:results += @{ name = $Name; status = $Result.status; pass = $pass; body = $Result.body }
    return $Result
}

Write-Host "`n=============================" -ForegroundColor Cyan
Write-Host " SnapzEra API Test Suite" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan

# ─── HEALTH CHECK ───
Write-Host "`n[AUTH] Health Check" -ForegroundColor Magenta
$r = Test-Api "Health check" (Invoke-Api "$BASE/actuator/health") 200

# ─── AUTH - SIGNUP ───
Write-Host "`n[AUTH] Sign Up Tests" -ForegroundColor Magenta

$r = Test-Api "Signup CLIENT user" (Invoke-Api "$BASE/api/v1/auth/signup" "POST" '{"email":"testclient@snapzera.com","password":"Test@1234","firstName":"Test","lastName":"Client","role":"CLIENT"}') 200
if ($r.status -eq 409) {
    Write-Host "       (User already exists - OK)" -ForegroundColor Gray
}

$r = Test-Api "Signup PHOTOGRAPHER user" (Invoke-Api "$BASE/api/v1/auth/signup" "POST" '{"email":"testphoto@snapzera.com","password":"Test@1234","firstName":"Test","lastName":"Photographer","role":"PHOTOGRAPHER"}') 200
if ($r.status -eq 409) {
    Write-Host "       (User already exists - OK)" -ForegroundColor Gray
}

# Test duplicate signup
$r = Invoke-Api "$BASE/api/v1/auth/signup" "POST" '{"email":"testclient@snapzera.com","password":"Test@1234","firstName":"Test","lastName":"Client","role":"CLIENT"}'
if ($r.status -eq 409 -or $r.status -eq 400) {
    Write-Host "[PASS] Duplicate signup rejected — HTTP $($r.status)" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Duplicate signup should be rejected but got HTTP $($r.status)" -ForegroundColor Red
}

# ─── AUTH - SIGNIN ───
Write-Host "`n[AUTH] Sign In Tests" -ForegroundColor Magenta

$loginResp = Invoke-Api "$BASE/api/v1/auth/signin" "POST" '{"email":"testclient@snapzera.com","password":"Test@1234"}'
if ($loginResp.status -eq 200) {
    $loginData = $loginResp.body | ConvertFrom-Json
    $clientToken = $loginData.token
    Write-Host "[PASS] CLIENT login — HTTP 200, token received: $($clientToken.Substring(0,20))..." -ForegroundColor Green
    $results += @{ name = "CLIENT login"; status = 200; pass = $true; body = $loginResp.body }
} else {
    Write-Host "[FAIL] CLIENT login — HTTP $($loginResp.status): $($loginResp.body)" -ForegroundColor Red
    $results += @{ name = "CLIENT login"; status = $loginResp.status; pass = $false; body = $loginResp.body }
    $clientToken = ""
}

$photoLoginResp = Invoke-Api "$BASE/api/v1/auth/signin" "POST" '{"email":"testphoto@snapzera.com","password":"Test@1234"}'
if ($photoLoginResp.status -eq 200) {
    $photoData = $photoLoginResp.body | ConvertFrom-Json
    $photoToken = $photoData.token
    Write-Host "[PASS] PHOTOGRAPHER login — HTTP 200, token received" -ForegroundColor Green
    $results += @{ name = "PHOTOGRAPHER login"; status = 200; pass = $true; body = $photoLoginResp.body }
} else {
    Write-Host "[FAIL] PHOTOGRAPHER login — HTTP $($photoLoginResp.status): $($photoLoginResp.body)" -ForegroundColor Red
    $results += @{ name = "PHOTOGRAPHER login"; status = $photoLoginResp.status; pass = $false; body = $photoLoginResp.body }
    $photoToken = ""
}

# Test wrong password
$r = Test-Api "Wrong password rejected" (Invoke-Api "$BASE/api/v1/auth/signin" "POST" '{"email":"testclient@snapzera.com","password":"WrongPass99"}') 401

# Test nonexistent user
$r = Test-Api "Nonexistent user rejected" (Invoke-Api "$BASE/api/v1/auth/signin" "POST" '{"email":"notexist@snapzera.com","password":"Test@1234"}') 401

# ─── AUTH - PROFILE ───
Write-Host "`n[AUTH] Profile Tests" -ForegroundColor Magenta

if ($clientToken) {
    Test-Api "GET my profile (authenticated)" (Invoke-Api "$BASE/api/v1/auth/profile" "GET" "" $clientToken) 200
    Test-Api "GET profile without token (401)" (Invoke-Api "$BASE/api/v1/auth/profile") 401
}

# ─── PHOTOGRAPHERS ───
Write-Host "`n[PHOTOGRAPHERS] Endpoint Tests" -ForegroundColor Magenta

$searchResp = Test-Api "Search photographers" (Invoke-Api "$BASE/api/photographers/search?page=0&size=10") 200
if ($searchResp.ok) {
    $searchData = $searchResp.body | ConvertFrom-Json
    Write-Host "       Found $($searchData.totalElements) photographers" -ForegroundColor Gray
}

if ($photoToken) {
    Test-Api "GET my photographer profile" (Invoke-Api "$BASE/api/photographers/my" "GET" "" $photoToken) 200
}

# ─── BOOKINGS ───
Write-Host "`n[BOOKINGS] Endpoint Tests" -ForegroundColor Magenta

if ($clientToken) {
    Test-Api "GET my bookings (client)" (Invoke-Api "$BASE/api/bookings/my" "GET" "" $clientToken) 200
    Test-Api "GET bookings without auth (401)" (Invoke-Api "$BASE/api/bookings/my") 401
}

if ($photoToken) {
    Test-Api "GET bookings as photographer" (Invoke-Api "$BASE/api/bookings/my" "GET" "" $photoToken) 200
}

# ─── FEED ───
Write-Host "`n[FEED] Endpoint Tests" -ForegroundColor Magenta

if ($clientToken) {
    Test-Api "GET feed posts" (Invoke-Api "$BASE/api/posts/feed?page=0&size=10" "GET" "" $clientToken) 200
    Test-Api "Feed requires auth (401)" (Invoke-Api "$BASE/api/posts/feed") 401
}

# ─── USER PROFILE SERVICE ───
Write-Host "`n[USER PROFILES] Endpoint Tests" -ForegroundColor Magenta

if ($clientToken) {
    Test-Api "GET my user profile" (Invoke-Api "$BASE/api/user-profiles/me" "GET" "" $clientToken) 200
}

# ─── NOTIFICATIONS ───
Write-Host "`n[NOTIFICATIONS] Endpoint Tests" -ForegroundColor Magenta

if ($clientToken) {
    Test-Api "GET notifications" (Invoke-Api "$BASE/api/notifications" "GET" "" $clientToken) 200
}

# ─── ADMIN ENDPOINTS ───
Write-Host "`n[ADMIN] Endpoint Tests" -ForegroundColor Magenta

if ($clientToken) {
    $r = Invoke-Api "$BASE/api/admin/stats" "GET" "" $clientToken
    if ($r.status -eq 403) {
        Write-Host "[PASS] Admin stats rejected for non-admin (HTTP 403)" -ForegroundColor Green
        $results += @{ name = "Admin stats blocked for client"; status = 403; pass = $true; body = $r.body }
    } else {
        Write-Host "[FAIL] Admin stats should return 403 for CLIENT, got HTTP $($r.status)" -ForegroundColor Red
        $results += @{ name = "Admin stats blocked for client"; status = $r.status; pass = $false; body = $r.body }
    }
}

# ─── SECURITY CHECKS ───
Write-Host "`n[SECURITY] Injection & Abuse Tests" -ForegroundColor Magenta

# SQL injection attempt in search
$r = Invoke-Api "$BASE/api/photographers/search?q=' OR 1=1 --"
if ($r.status -ne 500) {
    Write-Host "[PASS] SQL injection in search — responded HTTP $($r.status) (no 500)" -ForegroundColor Green
} else {
    Write-Host "[FAIL] SQL injection caused 500 — possible vulnerability!" -ForegroundColor Red
}

# XSS attempt in signup
$r = Invoke-Api "$BASE/api/v1/auth/signup" "POST" '{"email":"xss@test.com","password":"Test@1234","firstName":"<script>alert(1)</script>","lastName":"XSS","role":"CLIENT"}'
Write-Host "[INFO] XSS in name field — HTTP $($r.status)" -ForegroundColor Gray

# ─── SUMMARY ───
Write-Host "`n=============================" -ForegroundColor Cyan
Write-Host " Test Results Summary" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan

$passed = ($results | Where-Object { $_.pass }).Count
$total = $results.Count
Write-Host "Passed: $passed / $total" -ForegroundColor $(if ($passed -eq $total) { "Green" } else { "Yellow" })

$failed = $results | Where-Object { -not $_.pass }
if ($failed) {
    Write-Host "`nFailed tests:" -ForegroundColor Red
    foreach ($f in $failed) {
        Write-Host "  - $($f.name) (HTTP $($f.status))" -ForegroundColor Red
    }
}

Write-Host "`nDone!" -ForegroundColor Cyan
