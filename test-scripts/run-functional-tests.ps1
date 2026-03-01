# ===========================================
# LensUp Platform - Corrected Quick Functional Test
# ===========================================
# Tests all services with correct API endpoints

$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  LENSUP FUNCTIONAL TEST SUITE" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$totalTests = 0
$passedTests = 0

function Test-Endpoint {
    param(
        [string]$Name,
        [scriptblock]$TestBlock
    )
    
    $script:totalTests++
    Write-Host "Testing: $Name" -ForegroundColor Yellow
    
    try {
        & $TestBlock
        $script:passedTests++
        Write-Host "  [PASS]" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
    Write-Host ""
}

# ====================================
# Test 1: Auth Service
# ====================================
Write-Host "`n--- AUTH SERVICE (Port 8081) ---" -ForegroundColor Magenta

$testEmail = "functionaltest$(Get-Random)@test.com"
$testPassword = "Password123!"
$token = $null
$userId = $null

Test-Endpoint "Register Photographer" {
    $body = @{
        email = $testEmail
        password = $testPassword
        firstName = "Functional"
        lastName = "Test"
        phone = "555-FUNC"
        role = "PHOTOGRAPHER"
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Method POST `
        -Uri "$baseUrl`:8081/api/v1/auth/signup" `
        -Body $body `
        -ContentType "application/json"
    
    $script:token = $result.token
    $script:userId = $result.userId
    Write-Host "    User ID: $($result.userId)" -ForegroundColor Gray
    Write-Host "    Email: $($result.email)" -ForegroundColor Gray
}

Test-Endpoint "Login with Created Account" {
    $body = @{
        email = $testEmail
        password = $testPassword
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Method POST `
        -Uri "$baseUrl`:8081/api/v1/auth/signin" `
        -Body $body `
        -ContentType "application/json"
    
    Write-Host "    Login successful, token received" -ForegroundColor Gray
}

# ====================================
# Test 2: Feed Service
# ====================================
Write-Host "`n--- FEED SERVICE (Port 8084) ---" -ForegroundColor Magenta

$postId = $null

Test-Endpoint "Get Feed (All Posts)" {
    $result = Invoke-RestMethod -Method GET `
        -Uri "$baseUrl`:8084/api/v1/feed"
    
    Write-Host "    Feed contains $($result.Count) posts" -ForegroundColor Gray
}

Test-Endpoint "Create Post (Photographer)" {
    $headers = @{ Authorization = "Bearer $token" }
    $body = @{
        userId = [int]$userId
        imageUrl = "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4"
        caption = "Functional test post - Beautiful photography"
        price = 599
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Method POST `
        -Uri "$baseUrl`:8084/api/v1/feed" `
        -Headers $headers `
        -Body $body `
        -ContentType "application/json"
    
    $script:postId = $result.postId
    Write-Host "    Created post ID: $postId" -ForegroundColor Gray
}

if ($postId) {
    Test-Endpoint "Get User Posts" {
        $result = Invoke-RestMethod -Method GET `
            -Uri "$baseUrl`:8084/api/v1/feed/users/$userId"
        
        Write-Host "    User has $($result.Count) posts" -ForegroundColor Gray
    }
    
    Test-Endpoint "Like Post" {
        $headers = @{ Authorization = "Bearer $token" }
        $result = Invoke-RestMethod -Method POST `
            -Uri "$baseUrl`:8084/api/v1/feed/$postId/like?userId=$userId" `
            -Headers $headers
        
        Write-Host "    Post liked successfully" -ForegroundColor Gray
    }
    
    Test-Endpoint "Add Comment to Post" {
        $headers = @{ Authorization = "Bearer $token" }
        $body = @{
            userId = [int]$userId
            text = "Great photo! Love the composition."
        } | ConvertTo-Json
        
        $result = Invoke-RestMethod -Method POST `
            -Uri "$baseUrl`:8084/api/v1/feed/$postId/comments" `
            -Headers $headers `
            -Body $body `
            -ContentType "application/json"
        
        Write-Host "    Comment added successfully" -ForegroundColor Gray
    }
    
    Test-Endpoint "Get Comments" {
        $headers = @{ Authorization = "Bearer $token" }
        $result = Invoke-RestMethod -Method GET `
            -Uri "$baseUrl`:8084/api/v1/feed/$postId/comments" `
            -Headers $headers
        
        Write-Host "    Post has $($result.Count) comments" -ForegroundColor Gray
    }
    
    Test-Endpoint "Share Post" {
        $headers = @{ Authorization = "Bearer $token" }
        $result = Invoke-RestMethod -Method POST `
            -Uri "$baseUrl`:8084/api/v1/feed/$postId/share?userId=$userId" `
            -Headers $headers
        
        Write-Host "    Post shared successfully" -ForegroundColor Gray
    }
    
    Test-Endpoint "Get Engagement Metrics" {
        $result = Invoke-RestMethod -Method GET `
            -Uri "$baseUrl`:8084/api/v1/feed/$postId/metrics"
        
        Write-Host "    Likes: $($result.likes), Comments: $($result.comments), Shares: $($result.shares)" -ForegroundColor Gray
    }
    
    Test-Endpoint "Unlike Post" {
        $headers = @{ Authorization = "Bearer $token" }
        Invoke-RestMethod -Method DELETE `
            -Uri "$baseUrl`:8084/api/v1/feed/$postId/like?userId=$userId" `
            -Headers $headers
        
        Write-Host "    Post unliked successfully" -ForegroundColor Gray
    }
}

# ====================================
# Test 3: Reel Service
# ====================================
Write-Host "`n--- REEL SERVICE (Port 8085) ---" -ForegroundColor Magenta

$reelId = $null

Test-Endpoint "Get Reels Feed" {
    $result = Invoke-RestMethod -Method GET `
        -Uri "$baseUrl`:8085/api/v1/reels"
    
    Write-Host "    Feed contains $($result.Count) reels" -ForegroundColor Gray
}

Test-Endpoint "Create Reel (Photographer)" {
    $headers = @{ Authorization = "Bearer $token" }
    $body = @{
        photographerId = [guid]::NewGuid().ToString()
        mediaUrl = "https://storage.googleapis.com/sample-videos/test-reel.mp4"
        caption = "Functional test reel - Photography tutorial"
        audioName = "Original Audio"
        photographerName = "Functional Test"
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Method POST `
        -Uri "$baseUrl`:8085/api/v1/reels" `
        -Headers $headers `
        -Body $body `
        -ContentType "application/json"
    
    $script:reelId = $result.id
    Write-Host "    Created reel ID: $reelId" -ForegroundColor Gray
}

if ($reelId) {
    Test-Endpoint "Like Reel" {
        $headers = @{ Authorization = "Bearer $token" }
        $body = @{
            userId = [guid]::NewGuid().ToString()
            username = "Functional Test"
        } | ConvertTo-Json
        
        Invoke-RestMethod -Method POST `
            -Uri "$baseUrl`:8085/api/v1/reels/$reelId/like" `
            -Headers $headers `
            -Body $body `
            -ContentType "application/json"
        
        Write-Host "    Reel liked successfully" -ForegroundColor Gray
    }
    
    Test-Endpoint "Comment on Reel" {
        $headers = @{ Authorization = "Bearer $token" }
        $body = @{
            userId = [guid]::NewGuid().ToString()
            username = "Functional Test"
            comment = "Excellent tutorial!"
        } | ConvertTo-Json
        
        Invoke-RestMethod -Method POST `
            -Uri "$baseUrl`:8085/api/v1/reels/$reelId/comment" `
            -Headers $headers `
            -Body $body `
            -ContentType "application/json"
        
        Write-Host "    Comment added to reel" -ForegroundColor Gray
    }
    
    Test-Endpoint "Get Reel Comments" {
        $result = Invoke-RestMethod -Method GET `
            -Uri "$baseUrl`:8085/api/v1/reels/$reelId/comments"
        
        Write-Host "    Reel has $($result.Count) comments" -ForegroundColor Gray
    }
}

# ====================================
# Test 4: Booking Service
# ====================================
Write-Host "`n--- BOOKING SERVICE (Port 8083) ---" -ForegroundColor Magenta

# Register a client for booking test
$clientEmail = "client$(Get-Random)@test.com"
$clientToken = $null
$clientId = $null

Test-Endpoint "Register Client User" {
    $body = @{
        email = $clientEmail
        password = $testPassword
        firstName = "Client"
        lastName = "Test"
        phone = "555-CLIENT"
        role = "CLIENT"
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Method POST `
        -Uri "$baseUrl`:8081/api/v1/auth/signup" `
        -Body $body `
        -ContentType "application/json"
    
    $script:clientToken = $result.token
    $script:clientId = $result.userId
    Write-Host "    Client ID: $clientId" -ForegroundColor Gray
}

$bookingId = $null

Test-Endpoint "Create Booking" {
    $headers = @{ Authorization = "Bearer $clientToken" }
    $futureDate = (Get-Date).AddDays(30).ToString("yyyy-MM-dd")
    
    $body = @{
        photographerId = $userId
        serviceType = "Wedding Photography"
        eventDate = $futureDate
        startTime = "14:00"
        endTime = "18:00"
        location = "Grand Hotel, Downtown"
        price = 1500
        clientName = "Client Test"
        clientEmail = $clientEmail
        clientPhone = "555-CLIENT"
        message = "Looking forward to working with you!"
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Method POST `
        -Uri "$baseUrl`:8083/api/bookings" `
        -Headers $headers `
        -Body $body `
        -ContentType "application/json"
    
    $script:bookingId = $result.id
    Write-Host "    Booking ID: $bookingId" -ForegroundColor Gray
}

if ($bookingId) {
    Test-Endpoint "Get Client Bookings" {
        $headers = @{ Authorization = "Bearer $clientToken" }
        $result = Invoke-RestMethod -Method GET `
            -Uri "$baseUrl`:8083/api/bookings/client/$clientId" `
            -Headers $headers
        
        Write-Host "    Client has $($result.Count) bookings" -ForegroundColor Gray
    }
    
    Test-Endpoint "Get Photographer Bookings" {
        $headers = @{ Authorization = "Bearer $token" }
        $result = Invoke-RestMethod -Method GET `
            -Uri "$baseUrl`:8083/api/bookings/photographer/$userId" `
            -Headers $headers
        
        Write-Host "    Photographer has $($result.Count) bookings" -ForegroundColor Gray
    }
    
    Test-Endpoint "Confirm Booking" {
        $headers = @{ Authorization = "Bearer $token" }
        Invoke-RestMethod -Method PUT `
            -Uri "$baseUrl`:8083/api/bookings/$bookingId/confirm" `
            -Headers $headers
        
        Write-Host "    Booking confirmed by photographer" -ForegroundColor Gray
    }
}

# ====================================
# Final Results
# ====================================
Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  TEST RESULTS SUMMARY" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Tests:  $totalTests" -ForegroundColor White
Write-Host "Passed:       $passedTests" -ForegroundColor Green
Write-Host "Failed:       $($totalTests - $passedTests)" -ForegroundColor $(if ($totalTests -eq $passedTests) { "Green" } else { "Red" })
Write-Host ""

$successRate = if ($totalTests -gt 0) { [math]::Round(($passedTests / $totalTests) * 100, 2) } else { 0 }
Write-Host "Success Rate: $successRate%" -ForegroundColor $(if ($successRate -eq 100) { "Green" } elseif ($successRate -ge 80) { "Yellow" } else { "Red" })
Write-Host ""

if ($successRate -eq 100) {
    Write-Host "ALL TESTS PASSED! Platform is fully functional!" -ForegroundColor Green
}
elseif ($successRate -ge 80) {
    Write-Host "Most tests passed. Minor issues may exist." -ForegroundColor Yellow
}
else {
    Write-Host "Multiple test failures detected." -ForegroundColor Red
}

Write-Host ""
Write-Host "Test Data Created:" -ForegroundColor Yellow
Write-Host "  - Photographer User ID: $userId" -ForegroundColor Gray
Write-Host "  - Client User ID: $clientId" -ForegroundColor Gray
if ($postId) { Write-Host "  - Post ID: $postId" -ForegroundColor Gray }
if ($reelId) { Write-Host "  - Reel ID: $reelId" -ForegroundColor Gray }
if ($bookingId) { Write-Host "  - Booking ID: $bookingId" -ForegroundColor Gray }
Write-Host ""
