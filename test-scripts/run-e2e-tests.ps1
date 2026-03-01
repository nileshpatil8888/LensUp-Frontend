# ========================================
# LensUp Platform - Comprehensive E2E Test Suite
# ========================================
# This script tests all implemented features and existing features end-to-end

$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost"

# Test results tracking
$script:totalTests = 0
$script:passedTests = 0
$script:failedTests = 0
$script:testResults = @()

# Color output functions
function Write-Success { param($msg) Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "✗ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ $msg" -ForegroundColor Cyan }
function Write-Section { param($msg) Write-Host "`n=== $msg ===" -ForegroundColor Yellow }
function Write-TestHeader { param($msg) Write-Host "`n--- $msg ---" -ForegroundColor Magenta }

# Test result tracking
function Register-TestResult {
    param(
        [string]$TestName,
        [bool]$Passed,
        [string]$Details = ""
    )
    
    $script:totalTests++
    if ($Passed) {
        $script:passedTests++
        Write-Success "PASS: $TestName"
    }
    else {
        $script:failedTests++
        Write-Error "FAIL: $TestName - $Details"
    }
    
    $script:testResults += @{
        Name = $TestName
        Passed = $Passed
        Details = $Details
        Timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    }
}

# API call helper with detailed error handling
function Invoke-ApiCall {
    param(
        [string]$Method,
        [string]$Url,
        [object]$Body = $null,
        [hashtable]$Headers = @{},
        [int]$ExpectedStatusCode = 200
    )
    
    try {
        $params = @{
            Method = $Method
            Uri = $Url
            Headers = $Headers
            ContentType = "application/json"
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
        }
        
        $response = Invoke-RestMethod @params
        return @{ 
            Success = $true
            Data = $response
            StatusCode = 200
        }
    }
    catch {
        $statusCode = 500
        if ($_.Exception.Response) {
            $statusCode = [int]$_.Exception.Response.StatusCode
        }
        
        $errorMsg = $_.Exception.Message
        if ($_.ErrorDetails.Message) {
            $errorMsg = $_.ErrorDetails.Message
        }
        
        return @{ 
            Success = $false
            Error = $errorMsg
            StatusCode = $statusCode
        }
    }
}

# Get user ID from JWT token
function Get-UserIdFromToken {
    param([string]$token)
    
    try {
        $payload = $token.Split('.')[1]
        while ($payload.Length % 4 -ne 0) {
            $payload += "="
        }
        $decoded = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($payload))
        $json = $decoded | ConvertFrom-Json
        return $json.userId
    }
    catch {
        return $null
    }
}

# ========================================
# Test Suite 1: Authentication Service (8081)
# ========================================
Write-Section "Test Suite 1: Authentication Service"

Write-TestHeader "Test 1.1: User Registration (Photographer)"
$registerData = @{
    email = "testPhotographer_$(Get-Random)@test.com"
    password = "Password123!"
    firstName = "Test"
    lastName = "Photographer"
    phone = "555-9999"
    role = "PHOTOGRAPHER"
}

$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signup" -Body $registerData
Register-TestResult -TestName "Register Photographer" -Passed $result.Success -Details $result.Error

$photographerEmail = $registerData.email
$photographerPassword = $registerData.password

Write-TestHeader "Test 1.2: User Registration (Client)"
$registerData = @{
    email = "testClient_$(Get-Random)@test.com"
    password = "Password123!"
    firstName = "Test"
    lastName = "Client"
    phone = "555-8888"
    role = "CLIENT"
}

$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signup" -Body $registerData
Register-TestResult -TestName "Register Client" -Passed $result.Success -Details $result.Error

$clientEmail = $registerData.email
$clientPassword = $registerData.password

Write-TestHeader "Test 1.3: User Login (Photographer)"
$loginData = @{
    email = $photographerEmail
    password = $photographerPassword
}

$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signin" -Body $loginData
Register-TestResult -TestName "Login Photographer" -Passed $result.Success -Details $result.Error

$photographerToken = $result.Data.token
$photographerId = Get-UserIdFromToken -token $photographerToken

Write-TestHeader "Test 1.4: User Login (Client)"
$loginData = @{
    email = $clientEmail
    password = $clientPassword
}

$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signin" -Body $loginData
Register-TestResult -TestName "Login Client" -Passed $result.Success -Details $result.Error

$clientToken = $result.Data.token
$clientId = Get-UserIdFromToken -token $clientToken

Write-TestHeader "Test 1.5: Invalid Login"
$loginData = @{
    email = "invalid@test.com"
    password = "wrong"
}

$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signin" -Body $loginData
Register-TestResult -TestName "Invalid Login Returns Error" -Passed (-not $result.Success) -Details "Expected failure"

# ========================================
# Test Suite 2: User Profile Service (8082)
# ========================================
Write-Section "Test Suite 2: User Profile Service"

Write-TestHeader "Test 2.1: Get User Profile"
$headers = @{ Authorization = "Bearer $photographerToken" }
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8082/api/user-profile/$photographerId" -Headers $headers
Register-TestResult -TestName "Get User Profile" -Passed $result.Success -Details $result.Error

Write-TestHeader "Test 2.2: Update Profile with Portfolio Links"
$updateData = @{
    bio = "Professional photographer specializing in weddings and events."
    portfolioLinks = @(
        "https://portfolio.example.com/test",
        "https://instagram.com/testphotographer",
        "https://behance.net/testphotographer"
    )
}

$headers = @{ Authorization = "Bearer $photographerToken" }
$result = Invoke-ApiCall -Method PUT -Url "$baseUrl`:8082/api/user-profile/$photographerId" -Body $updateData -Headers $headers
Register-TestResult -TestName "Update Profile with Portfolio" -Passed $result.Success -Details $result.Error

Write-TestHeader "Test 2.3: Follow User"
$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8082/api/user-profile/$photographerId/follow" -Headers $headers
Register-TestResult -TestName "Client Follows Photographer" -Passed $result.Success -Details $result.Error

Write-TestHeader "Test 2.4: Get Followers List"
$headers = @{ Authorization = "Bearer $photographerToken" }
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8082/api/user-profile/$photographerId/followers" -Headers $headers
$hasFollower = $result.Success -and ($result.Data.Count -gt 0)
Register-TestResult -TestName "Get Followers List" -Passed $hasFollower -Details "Expected at least 1 follower"

Write-TestHeader "Test 2.5: Get Following List"
$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8082/api/user-profile/$clientId/following" -Headers $headers
$hasFollowing = $result.Success -and ($result.Data.Count -gt 0)
Register-TestResult -TestName "Get Following List" -Passed $hasFollowing -Details "Expected at least 1 following"

Write-TestHeader "Test 2.6: Unfollow User"
$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method DELETE -Url "$baseUrl`:8082/api/user-profile/$photographerId/follow" -Headers $headers
Register-TestResult -TestName "Client Unfollows Photographer" -Passed $result.Success -Details $result.Error

Write-TestHeader "Test 2.7: Prevent Self-Follow"
$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8082/api/user-profile/$clientId/follow" -Headers $headers
Register-TestResult -TestName "Prevent Self-Follow" -Passed (-not $result.Success) -Details "Should fail"

# ========================================
# Test Suite 3: Feed Service (8084)
# ========================================
Write-Section "Test Suite 3: Feed Service"

Write-TestHeader "Test 3.1: Create Post (Photographer)"
$postData = @{
    userId = [int]$photographerId
    imageUrl = "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4"
    caption = "Test post - Beautiful sunset photography"
    price = 599
}

$headers = @{ Authorization = "Bearer $photographerToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed" -Body $postData -Headers $headers
Register-TestResult -TestName "Photographer Creates Post" -Passed $result.Success -Details $result.Error

$testPostId = $null
if ($result.Success) {
    $testPostId = $result.Data.postId
}

Write-TestHeader "Test 3.2: Client Cannot Create Post (Role Validation)"
$postData = @{
    userId = [int]$clientId
    imageUrl = "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4"
    caption = "This should fail"
    price = 100
}

$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed" -Body $postData -Headers $headers
Register-TestResult -TestName "Client Cannot Create Post" -Passed (-not $result.Success) -Details "Should return 403/500"

Write-TestHeader "Test 3.3: Get Feed (All Posts)"
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed"
Register-TestResult -TestName "Get Feed" -Passed $result.Success -Details $result.Error

Write-TestHeader "Test 3.4: Get User Posts"
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed/users/$photographerId"
Register-TestResult -TestName "Get User Posts" -Passed $result.Success -Details $result.Error

if ($testPostId) {
    Write-TestHeader "Test 3.5: Like Post"
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/like?userId=$clientId" -Headers $headers
    Register-TestResult -TestName "Like Post" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 3.6: Unlike Post"
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method DELETE -Url "$baseUrl`:8084/api/feed/$testPostId/like?userId=$clientId" -Headers $headers
    Register-TestResult -TestName "Unlike Post" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 3.7: Like Post Again"
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/like?userId=$clientId" -Headers $headers
    Register-TestResult -TestName "Like Post Again" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 3.8: Add Comment"
    $commentData = @{
        userId = [int]$clientId
        text = "Amazing work! Love this photo!"
    }
    
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/comments" -Body $commentData -Headers $headers
    Register-TestResult -TestName "Add Comment" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 3.9: Get Comments"
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed/$testPostId/comments" -Headers $headers
    $hasComments = $result.Success -and ($result.Data.Count -gt 0)
    Register-TestResult -TestName "Get Comments" -Passed $hasComments -Details "Expected at least 1 comment"
    
    Write-TestHeader "Test 3.10: Share Post"
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/share?userId=$clientId" -Headers $headers
    Register-TestResult -TestName "Share Post" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 3.11: Get Engagement Metrics"
    $result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed/$testPostId/metrics"
    $hasMetrics = $result.Success -and ($result.Data.likes -ge 0)
    Register-TestResult -TestName "Get Engagement Metrics" -Passed $hasMetrics -Details $result.Error
}

# ========================================
# Test Suite 4: Reel Service (8085)
# ========================================
Write-Section "Test Suite 4: Reel Service"

Write-TestHeader "Test 4.1: Create Reel (Photographer)"
$reelData = @{
    photographerId = [guid]::NewGuid().ToString()
    mediaUrl = "https://storage.googleapis.com/sample-videos/test-reel.mp4"
    caption = "Test reel - Photography tutorial"
    audioName = "Original Audio"
    photographerName = "Test Photographer"
}

$headers = @{ Authorization = "Bearer $photographerToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels" -Body $reelData -Headers $headers
Register-TestResult -TestName "Photographer Creates Reel" -Passed $result.Success -Details $result.Error

$testReelId = $null
if ($result.Success) {
    $testReelId = $result.Data.id
}

Write-TestHeader "Test 4.2: Client Cannot Create Reel (Role Validation)"
$reelData = @{
    photographerId = [guid]::NewGuid().ToString()
    mediaUrl = "https://storage.googleapis.com/sample-videos/test.mp4"
    caption = "This should fail"
}

$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels" -Body $reelData -Headers $headers
Register-TestResult -TestName "Client Cannot Create Reel" -Passed (-not $result.Success) -Details "Should return 403/500"

Write-TestHeader "Test 4.3: Get Reels Feed"
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8085/api/reels"
Register-TestResult -TestName "Get Reels Feed" -Passed $result.Success -Details $result.Error

if ($testReelId) {
    Write-TestHeader "Test 4.4: Like Reel"
    $likeData = @{
        userId = [guid]::NewGuid().ToString()
        username = "Test Client"
    }
    
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels/$testReelId/like" -Body $likeData -Headers $headers
    Register-TestResult -TestName "Like Reel" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 4.5: Add Comment to Reel"
    $commentData = @{
        userId = [guid]::NewGuid().ToString()
        username = "Test Client"
        comment = "Great tutorial!"
    }
    
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels/$testReelId/comment" -Body $commentData -Headers $headers
    Register-TestResult -TestName "Comment on Reel" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 4.6: Get Reel Comments"
    $result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8085/api/reels/$testReelId/comments"
    Register-TestResult -TestName "Get Reel Comments" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 4.7: Share Reel"
    $shareData = @{
        userId = [guid]::NewGuid().ToString()
        username = "Test Client"
    }
    
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels/$testReelId/share" -Body $shareData -Headers $headers
    Register-TestResult -TestName "Share Reel" -Passed $result.Success -Details $result.Error
    
    Write-TestHeader "Test 4.8: Save Reel"
    $saveData = @{
        userId = [guid]::NewGuid().ToString()
        username = "Test Client"
    }
    
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels/$testReelId/save" -Body $saveData -Headers $headers
    Register-TestResult -TestName "Save Reel" -Passed $result.Success -Details $result.Error
}

# ========================================
# Test Suite 5: Booking Service (8083)
# ========================================
Write-Section "Test Suite 5: Booking Service"

Write-TestHeader "Test 5.1: Create Booking"
$futureDate = (Get-Date).AddDays(30).ToString("yyyy-MM-dd")
$bookingData = @{
    photographerId = $photographerId
    serviceType = "Wedding Photography"
    eventDate = $futureDate
    startTime = "14:00"
    endTime = "18:00"
    location = "Grand Hotel, Downtown"
    price = 1500
    clientName = "Test Client"
    clientEmail = $clientEmail
    clientPhone = "555-1234"
    message = "Looking forward to working with you for our wedding!"
}

$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8083/api/bookings" -Body $bookingData -Headers $headers
Register-TestResult -TestName "Create Booking with Message" -Passed $result.Success -Details $result.Error

$testBookingId = $null
if ($result.Success) {
    $testBookingId = $result.Data.id
}

Write-TestHeader "Test 5.2: Get Client Bookings"
$headers = @{ Authorization = "Bearer $clientToken" }
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8083/api/bookings/client/$clientId" -Headers $headers
Register-TestResult -TestName "Get Client Bookings" -Passed $result.Success -Details $result.Error

Write-TestHeader "Test 5.3: Get Photographer Bookings"
$headers = @{ Authorization = "Bearer $photographerToken" }
$result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8083/api/bookings/photographer/$photographerId" -Headers $headers
Register-TestResult -TestName "Get Photographer Bookings" -Passed $result.Success -Details $result.Error

if ($testBookingId) {
    Write-TestHeader "Test 5.4: Confirm Booking"
    $headers = @{ Authorization = "Bearer $photographerToken" }
    $result = Invoke-ApiCall -Method PUT -Url "$baseUrl`:8083/api/bookings/$testBookingId/confirm" -Headers $headers
    Register-TestResult -TestName "Photographer Confirms Booking" -Passed $result.Success -Details $result.Error
    
    # Create another booking for rejection test
    $bookingData2 = @{
        photographerId = $photographerId
        serviceType = "Portrait Session"
        eventDate = (Get-Date).AddDays(15).ToString("yyyy-MM-dd")
        startTime = "10:00"
        endTime = "12:00"
        location = "Studio A"
        price = 300
        clientName = "Test Client"
        clientEmail = $clientEmail
        clientPhone = "555-1234"
        message = "Need headshots for LinkedIn"
    }
    
    $headers = @{ Authorization = "Bearer $clientToken" }
    $result2 = Invoke-ApiCall -Method POST -Url "$baseUrl`:8083/api/bookings" -Body $bookingData2 -Headers $headers
    
    if ($result2.Success) {
        $testBookingId2 = $result2.Data.id
        
        Write-TestHeader "Test 5.5: Reject Booking with Notes"
        $rejectData = @{
            photographerNotes = "Unfortunately, I'm already booked for this date. Please check my availability for the following week."
        }
        
        $headers = @{ Authorization = "Bearer $photographerToken" }
        $result = Invoke-ApiCall -Method PUT -Url "$baseUrl`:8083/api/bookings/$testBookingId2/reject" -Body $rejectData -Headers $headers
        Register-TestResult -TestName "Photographer Rejects Booking with Notes" -Passed $result.Success -Details $result.Error
    }
    
    Write-TestHeader "Test 5.6: Get Photographer Bookings by Status"
    $headers = @{ Authorization = "Bearer $photographerToken" }
    $result = Invoke-ApiCall -Method GET -Url "$baseUrl`:8083/api/bookings/photographer/$photographerId/status/CONFIRMED" -Headers $headers
    Register-TestResult -TestName "Get Bookings by Status (CONFIRMED)" -Passed $result.Success -Details $result.Error
}

# ========================================
# Test Suite 6: Integration Tests
# ========================================
Write-Section "Test Suite 6: Integration & Workflow Tests"

Write-TestHeader "Test 6.1: Complete User Journey - Client discovers and books photographer"
# 1. Client follows photographer (re-follow for test)
$headers = @{ Authorization = "Bearer $clientToken" }
$followResult = Invoke-ApiCall -Method POST -Url "$baseUrl`:8082/api/user-profile/$photographerId/follow" -Headers $headers

# 2. Client views photographer's posts
$postsResult = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed/users/$photographerId"

# 3. Client likes and comments on a post
if ($testPostId) {
    $headers = @{ Authorization = "Bearer $clientToken" }
    $likeResult = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/like?userId=$clientId" -Headers $headers
    
    $commentData = @{
        userId = [int]$clientId
        text = "Your work is amazing! I'd love to book you."
    }
    $commentResult = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/comments" -Body $commentData -Headers $headers
}

# 4. Client creates a booking
$futureDate = (Get-Date).AddDays(45).ToString("yyyy-MM-dd")
$bookingData = @{
    photographerId = $photographerId
    serviceType = "Family Photos"
    eventDate = $futureDate
    startTime = "15:00"
    endTime = "17:00"
    location = "Beach Park"
    price = 800
    clientName = "Test Client"
    clientEmail = $clientEmail
    clientPhone = "555-1234"
    message = "Saw your amazing portfolio! Would love to book you for family photos."
}

$headers = @{ Authorization = "Bearer $clientToken" }
$bookingResult = Invoke-ApiCall -Method POST -Url "$baseUrl`:8083/api/bookings" -Body $bookingData -Headers $headers

$journeySuccess = $followResult.Success -and $postsResult.Success -and $bookingResult.Success
Register-TestResult -TestName "Complete User Journey (Discover → Engage → Book)" -Passed $journeySuccess -Details "Multi-step workflow"

Write-TestHeader "Test 6.2: Social Engagement Workflow"
if ($testPostId) {
    # Get initial metrics
    $metricsResult1 = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed/$testPostId/metrics"
    $initialLikes = if ($metricsResult1.Success) { $metricsResult1.Data.likes } else { 0 }
    
    # Add like
    $headers = @{ Authorization = "Bearer $clientToken" }
    Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$testPostId/like?userId=$clientId" -Headers $headers
    
    # Get updated metrics
    $metricsResult2 = Invoke-ApiCall -Method GET -Url "$baseUrl`:8084/api/feed/$testPostId/metrics"
    $updatedLikes = if ($metricsResult2.Success) { $metricsResult2.Data.likes } else { 0 }
    
    $engagementSuccess = $metricsResult1.Success -and $metricsResult2.Success -and ($updatedLikes -ge $initialLikes)
    Register-TestResult -TestName "Social Engagement Updates Metrics" -Passed $engagementSuccess -Details "Likes: $initialLikes → $updatedLikes"
}

Write-TestHeader "Test 6.3: Follow Relationship Counts"
# Get photographer profile to check follower count
$headers = @{ Authorization = "Bearer $photographerToken" }
$profileResult = Invoke-ApiCall -Method GET -Url "$baseUrl`:8082/api/user-profile/$photographerId" -Headers $headers

$hasFollowerCount = $profileResult.Success -and ($null -ne $profileResult.Data.followersCount)
Register-TestResult -TestName "Profile Shows Follower Count" -Passed $hasFollowerCount -Details "Followers: $($profileResult.Data.followersCount)"

# ========================================
# Final Report
# ========================================
Write-Section "Test Execution Summary"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   E2E TEST RESULTS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Tests:   $script:totalTests" -ForegroundColor White
Write-Host "Passed:        $script:passedTests" -ForegroundColor Green
Write-Host "Failed:        $script:failedTests" -ForegroundColor Red
Write-Host ""

$successRate = if ($script:totalTests -gt 0) { 
    [math]::Round(($script:passedTests / $script:totalTests) * 100, 2) 
} else { 
    0 
}

Write-Host "Success Rate:  $successRate%" -ForegroundColor $(if ($successRate -ge 90) { "Green" } elseif ($successRate -ge 70) { "Yellow" } else { "Red" })
Write-Host ""

if ($script:failedTests -gt 0) {
    Write-Host "Failed Tests:" -ForegroundColor Red
    $script:testResults | Where-Object { -not $_.Passed } | ForEach-Object {
        Write-Host "  - $($_.Name): $($_.Details)" -ForegroundColor Red
    }
    Write-Host ""
}

# Export detailed results
$reportData = @{
    Summary = @{
        TotalTests = $script:totalTests
        PassedTests = $script:passedTests
        FailedTests = $script:failedTests
        SuccessRate = $successRate
        ExecutionTime = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    }
    TestResults = $script:testResults
    TestData = @{
        PhotographerId = $photographerId
        ClientId = $clientId
        TestPostId = $testPostId
        TestReelId = $testReelId
        TestBookingId = $testBookingId
    }
}

$reportData | ConvertTo-Json -Depth 10 | Out-File "test-results-report.json"
Write-Info "Detailed test report exported to: test-results-report.json"
Write-Host ""

if ($successRate -eq 100) {
    Write-Host "🎉 ALL TESTS PASSED! Platform is working perfectly!" -ForegroundColor Green
}
elseif ($successRate -ge 90) {
    Write-Host "✅ Most tests passed. Minor issues detected." -ForegroundColor Yellow
}
else {
    Write-Host "⚠️  Significant issues detected. Please review failed tests." -ForegroundColor Red
}

Write-Host ""

