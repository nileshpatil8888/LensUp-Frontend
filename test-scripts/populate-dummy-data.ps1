# ========================================
# LensUp Platform - Dummy Data Population Script
# ========================================
# This script populates the database with test data via API calls

$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost"

# Color output functions
function Write-Success { param($msg) Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "✗ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ $msg" -ForegroundColor Cyan }
function Write-Section { param($msg) Write-Host "`n=== $msg ===" -ForegroundColor Yellow }

# API call helper
function Invoke-ApiCall {
    param(
        [string]$Method,
        [string]$Url,
        [object]$Body = $null,
        [hashtable]$Headers = @{}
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
        return @{ Success = $true; Data = $response }
    }
    catch {
        $errorMsg = $_.Exception.Message
        if ($_.ErrorDetails.Message) {
            $errorMsg = $_.ErrorDetails.Message
        }
        return @{ Success = $false; Error = $errorMsg }
    }
}

# ========================================
# Step 1: Register Test Users
# ========================================
Write-Section "Step 1: Registering Test Users"

$users = @(
    @{
        email = "photographer1@test.com"
        password = "Password123!"
        firstName = "Alex"
        lastName = "Chen"
        phone = "555-0101"
        role = "PHOTOGRAPHER"
    },
    @{
        email = "photographer2@test.com"
        password = "Password123!"
        firstName = "Maria"
        lastName = "Rodriguez"
        phone = "555-0102"
        role = "PHOTOGRAPHER"
    },
    @{
        email = "photographer3@test.com"
        password = "Password123!"
        firstName = "James"
        lastName = "Wilson"
        phone = "555-0103"
        role = "PHOTOGRAPHER"
    },
    @{
        email = "client1@test.com"
        password = "Password123!"
        firstName = "Sarah"
        lastName = "Johnson"
        phone = "555-0201"
        role = "CLIENT"
    },
    @{
        email = "client2@test.com"
        password = "Password123!"
        firstName = "Michael"
        lastName = "Brown"
        phone = "555-0202"
        role = "CLIENT"
    },
    @{
        email = "client3@test.com"
        password = "Password123!"
        firstName = "Emma"
        lastName = "Davis"
        phone = "555-0203"
        role = "CLIENT"
    }
)

$userTokens = @{}

foreach ($user in $users) {
    $registerData = @{
        email = $user.email
        password = $user.password
        firstName = $user.firstName
        lastName = $user.lastName
        phone = $user.phone
        role = $user.role
    }
    
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signup" -Body $registerData
    
    if ($result.Success) {
        Write-Success "Registered $($user.role): $($user.email)"
        
        # Login to get token
        $loginData = @{
            email = $user.email
            password = $user.password
        }
        
        $loginResult = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signin" -Body $loginData
        
        if ($loginResult.Success) {
            $userTokens[$user.email] = $loginResult.Data.token
            Write-Success "Logged in: $($user.email)"
        }
    }
    else {
        # User might already exist, try to login
        $loginData = @{
            email = $user.email
            password = $user.password
        }
        
        $loginResult = Invoke-ApiCall -Method POST -Url "$baseUrl`:8081/api/v1/auth/signin" -Body $loginData
        
        if ($loginResult.Success) {
            $userTokens[$user.email] = $loginResult.Data.token
            Write-Info "User already exists, logged in: $($user.email)"
        }
        else {
            Write-Error "Failed to register/login: $($user.email) - $($result.Error)"
        }
    }
}

Write-Info "Total users with tokens: $($userTokens.Count)"

# ========================================
# Step 2: Update User Profiles
# ========================================
Write-Section "Step 2: Updating User Profiles"

# Get user IDs from tokens (decode JWT)
function Get-UserIdFromToken {
    param([string]$token)
    
    $payload = $token.Split('.')[1]
    # Add padding if needed
    while ($payload.Length % 4 -ne 0) {
        $payload += "="
    }
    $decoded = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($payload))
    $json = $decoded | ConvertFrom-Json
    return $json.userId
}

$userProfiles = @()

foreach ($email in $userTokens.Keys) {
    $token = $userTokens[$email]
    $userId = Get-UserIdFromToken -token $token
    
    $profileUpdate = @{
        bio = "Professional photographer specializing in events, portraits, and landscapes."
        portfolioLinks = @(
            "https://portfolio.example.com/user/$userId",
            "https://instagram.com/photographer_$userId",
            "https://behance.net/photographer_$userId"
        )
    }
    
    if ($email -like "client*") {
        $profileUpdate.bio = "Photography enthusiast looking for talented photographers for upcoming events."
        $profileUpdate.portfolioLinks = @()
    }
    
    $headers = @{ Authorization = "Bearer $token" }
    $result = Invoke-ApiCall -Method PUT -Url "$baseUrl`:8082/api/user-profile/$userId" -Body $profileUpdate -Headers $headers
    
    if ($result.Success) {
        Write-Success "Updated profile for: $email (ID: $userId)"
        $userProfiles += @{ email = $email; userId = $userId; token = $token }
    }
    else {
        Write-Error "Failed to update profile: $email - $($result.Error)"
    }
}

# ========================================
# Step 3: Create Follow Relationships
# ========================================
Write-Section "Step 3: Creating Follow Relationships"

# Clients follow all photographers
$photographers = $userProfiles | Where-Object { $_.email -like "photographer*" }
$clients = $userProfiles | Where-Object { $_.email -like "client*" }

foreach ($client in $clients) {
    foreach ($photographer in $photographers) {
        $headers = @{ Authorization = "Bearer $($client.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8082/api/user-profile/$($photographer.userId)/follow" -Headers $headers
        
        if ($result.Success) {
            Write-Success "$($client.email) now follows $($photographer.email)"
        }
    }
}

# Some cross-follows between photographers
if ($photographers.Count -ge 2) {
    $headers = @{ Authorization = "Bearer $($photographers[0].token)" }
    $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8082/api/user-profile/$($photographers[1].userId)/follow" -Headers $headers
    if ($result.Success) {
        Write-Success "$($photographers[0].email) now follows $($photographers[1].email)"
    }
}

# ========================================
# Step 4: Create Posts (Feed Service)
# ========================================
Write-Section "Step 4: Creating Posts"

$sampleImages = @(
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4",
    "https://images.unsplash.com/photo-1519741497674-611481863552",
    "https://images.unsplash.com/photo-1606216794074-735e91aa2c92",
    "https://images.unsplash.com/photo-1458696352784-ffe1f47c2edc",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
    "https://images.unsplash.com/photo-1502323777036-f29e3972d82f",
    "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e"
)

$captions = @(
    "Golden hour magic",
    "Capturing moments that matter",
    "Portrait perfection in natural light",
    "Urban exploration through my lens",
    "Sunset vibes and good times",
    "Professional headshot session",
    "Creative composition in black and white",
    "Nature's beauty frozen in time"
)

$postIds = @()
$imageIndex = 0

foreach ($photographer in $photographers) {
    for ($i = 0; $i -lt 3; $i++) {
        $postData = @{
            userId = [int]$photographer.userId
            imageUrl = $sampleImages[$imageIndex % $sampleImages.Count]
            caption = $captions[$imageIndex % $captions.Count]
            price = (Get-Random -Minimum 200 -Maximum 1500)
        }
        
        $headers = @{ Authorization = "Bearer $($photographer.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed" -Body $postData -Headers $headers
        
        if ($result.Success) {
            Write-Success "Created post by $($photographer.email): '$($postData.caption)'"
            $postIds += $result.Data.postId
        }
        else {
            Write-Error "Failed to create post: $($result.Error)"
        }
        
        $imageIndex++
    }
}

Write-Info "Total posts created: $($postIds.Count)"

# ========================================
# Step 5: Create Engagement (Likes & Comments)
# ========================================
Write-Section "Step 5: Creating Engagement on Posts"

foreach ($postId in $postIds) {
    # Random likes from clients
    $likeCount = Get-Random -Minimum 1 -Maximum ($clients.Count + 1)
    $likersIndexes = 0..($clients.Count - 1) | Get-Random -Count $likeCount
    
    foreach ($idx in $likersIndexes) {
        $client = $clients[$idx]
        $headers = @{ Authorization = "Bearer $($client.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$postId/like?userId=$($client.userId)" -Headers $headers
        
        if ($result.Success) {
            Write-Success "Client $($client.email) liked post $postId"
        }
    }
    
    # Random comments
    $commentTexts = @(
        "Amazing work!",
        "Love the composition!",
        "This is incredible! Would love to book you.",
        "Great lighting!",
        "Stunning capture!",
        "Professional quality!"
    )
    
    $commentCount = Get-Random -Minimum 1 -Maximum 4
    $commenterIndexes = 0..($clients.Count - 1) | Get-Random -Count $commentCount
    
    foreach ($idx in $commenterIndexes) {
        $client = $clients[$idx]
        $commentData = @{
            userId = [int]$client.userId
            text = $commentTexts | Get-Random
        }
        
        $headers = @{ Authorization = "Bearer $($client.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$postId/comments" -Body $commentData -Headers $headers
        
        if ($result.Success) {
            Write-Success "Comment added to post $postId by $($client.email)"
        }
    }
    
    # Random shares
    if ((Get-Random -Minimum 0 -Maximum 2) -eq 1) {
        $client = $clients | Get-Random
        $headers = @{ Authorization = "Bearer $($client.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8084/api/feed/$postId/share?userId=$($client.userId)" -Headers $headers
        
        if ($result.Success) {
            Write-Success "Post $postId shared by $($client.email)"
        }
    }
}

# ========================================
# Step 6: Create Reels
# ========================================
Write-Section "Step 6: Creating Reels"

$sampleVideos = @(
    "https://storage.googleapis.com/sample-videos/reel1.mp4",
    "https://storage.googleapis.com/sample-videos/reel2.mp4",
    "https://storage.googleapis.com/sample-videos/reel3.mp4",
    "https://storage.googleapis.com/sample-videos/reel4.mp4"
)

$reelCaptions = @(
    "Behind the scenes of today's shoot",
    "Quick editing tips for photographers",
    "Golden hour photography tutorial",
    "How I capture stunning portraits"
)

$reelIds = @()
$videoIndex = 0

foreach ($photographer in $photographers) {
    for ($i = 0; $i -lt 2; $i++) {
        # Need to get photographer UUID first (create a UUID from Long ID for compatibility)
        $photographerUUID = [guid]::NewGuid().ToString()
        
        $reelData = @{
            photographerId = $photographerUUID
            mediaUrl = $sampleVideos[$videoIndex % $sampleVideos.Count]
            caption = $reelCaptions[$videoIndex % $reelCaptions.Count]
            audioName = "Original Audio"
            photographerName = "$($users | Where-Object { $_.email -eq $photographer.email } | Select-Object -First 1 | ForEach-Object { "$($_.firstName) $($_.lastName)" })"
        }
        
        $headers = @{ Authorization = "Bearer $($photographer.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8085/api/reels" -Body $reelData -Headers $headers
        
        if ($result.Success) {
            Write-Success "Created reel by $($photographer.email): '$($reelData.caption)'"
            $reelIds += $result.Data.id
        }
        else {
            Write-Error "Failed to create reel: $($result.Error)"
        }
        
        $videoIndex++
    }
}

Write-Info "Total reels created: $($reelIds.Count)"

# ========================================
# Step 7: Create Bookings
# ========================================
Write-Section "Step 7: Creating Bookings"

$serviceTypes = @("Wedding", "Portrait Session", "Event Photography", "Corporate Headshots", "Family Photos")
$locations = @("Downtown Studio", "Central Park", "Beach Resort", "Corporate Office", "Outdoor Garden")

$bookingIds = @()

foreach ($client in $clients) {
    foreach ($photographer in $photographers | Select-Object -First 2) {
        $futureDate = (Get-Date).AddDays((Get-Random -Minimum 7 -Maximum 60)).ToString("yyyy-MM-dd")
        
        $bookingData = @{
            photographerId = $photographer.userId
            serviceType = $serviceTypes | Get-Random
            eventDate = $futureDate
            startTime = "14:00"
            endTime = "17:00"
            location = $locations | Get-Random
            price = (Get-Random -Minimum 500 -Maximum 2000)
            clientName = "$($users | Where-Object { $_.email -eq $client.email } | Select-Object -First 1 | ForEach-Object { "$($_.firstName) $($_.lastName)" })"
            clientEmail = $client.email
            clientPhone = ($users | Where-Object { $_.email -eq $client.email } | Select-Object -First 1).phone
            message = "Looking forward to working with you! I've seen your portfolio and love your style."
        }
        
        $headers = @{ Authorization = "Bearer $($client.token)" }
        $result = Invoke-ApiCall -Method POST -Url "$baseUrl`:8083/api/bookings" -Body $bookingData -Headers $headers
        
        if ($result.Success) {
            Write-Success "Booking created: $($bookingData.serviceType) on $($bookingData.eventDate)"
            $bookingIds += $result.Data.id
        }
        else {
            Write-Error "Failed to create booking: $($result.Error)"
        }
    }
}

Write-Info "Total bookings created: $($bookingIds.Count)"

# ========================================
# Summary
# ========================================
Write-Section "Data Population Summary"

Write-Host ""
Write-Success "Users: $($userProfiles.Count) registered"
Write-Success "Posts: $($postIds.Count) created"
Write-Success "Reels: $($reelIds.Count) created"
Write-Success "Bookings: $($bookingIds.Count) created"
Write-Success "Follow relationships: Created"
Write-Success "Engagement: Likes, comments, and shares added"
Write-Host ""
Write-Info "Database populated successfully! Ready for testing."
Write-Host ""

# Export user info for testing
$testUserInfo = @{
    users = $userProfiles
    posts = $postIds
    reels = $reelIds
    bookings = $bookingIds
}

$testUserInfo | ConvertTo-Json -Depth 10 | Out-File "test-data-exported.json"
Write-Info "Test data info exported to: test-data-exported.json"
