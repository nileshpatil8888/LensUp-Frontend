# ============================================
# LensUp CI/CD Interactive Setup Script
# ============================================
# Run this script step-by-step to set up your complete CI/CD pipeline

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "LensUp CI/CD Setup Assistant" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "This script will guide you through setting up:" -ForegroundColor Green
Write-Host "  ✓ Render.com (Backend - 9 microservices + PostgreSQL)" -ForegroundColor White
Write-Host "  ✓ Netlify (Frontend - React app)" -ForegroundColor White
Write-Host "  ✓ GitHub Actions (CI/CD automation)" -ForegroundColor White
Write-Host "  ✓ Total Cost: `$0/month (100% free tier)`n" -ForegroundColor Yellow

# ============================================
# STEP 1: VERIFY PREREQUISITES
# ============================================
Write-Host "`n[STEP 1] Checking Prerequisites..." -ForegroundColor Cyan

# Check if config file exists
if (-not (Test-Path ".setup-config.env")) {
    Write-Host "❌ Error: .setup-config.env not found!" -ForegroundColor Red
    Write-Host "Please run this script from the project root directory." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Configuration file found" -ForegroundColor Green

# Check Node.js installation
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not installed. Please install Node.js from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check Git installation
try {
    $gitVersion = git --version
    Write-Host "✅ Git installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git not installed. Please install Git from https://git-scm.com" -ForegroundColor Red
    exit 1
}

# Check internet connection
try {
    Test-Connection -ComputerName google.com -Count 1 -Quiet | Out-Null
    Write-Host "✅ Internet connection active" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Warning: Internet connection check failed" -ForegroundColor Yellow
}

Write-Host "`n✅ All prerequisites met!`n" -ForegroundColor Green

# ============================================
# STEP 2: RENDER.COM SETUP
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "[STEP 2] Render.com Backend Setup" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "ACTION REQUIRED: Please complete the following steps:`n" -ForegroundColor Yellow

Write-Host "1️⃣  Create Render.com Account:" -ForegroundColor White
Write-Host "   → Open: " -NoNewline
Write-Host "https://dashboard.render.com/register" -ForegroundColor Blue
Write-Host "   → Sign up with GitHub (recommended)" -ForegroundColor Gray
Write-Host "   → Authorize Render to access your repositories`n" -ForegroundColor Gray

Write-Host "2️⃣  Deploy Backend Blueprint:" -ForegroundColor White
Write-Host "   → In Render Dashboard, click 'New' → 'Blueprint'" -ForegroundColor Gray
Write-Host "   → Select repository: nileshpatil8888/LensUp-Frontend" -ForegroundColor Gray
Write-Host "   → Render will detect render.yaml" -ForegroundColor Gray
Write-Host "   → Click 'Apply' to create all 9 services + PostgreSQL" -ForegroundColor Gray
Write-Host "   → Wait 5-10 minutes for deployment to complete`n" -ForegroundColor Gray

Write-Host "3️⃣  Set JWT_SECRET for ALL 9 services:" -ForegroundColor White
Write-Host "   Your JWT_SECRET: " -NoNewline
Write-Host "eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d" -ForegroundColor Yellow
Write-Host "`n   For each service, do the following:" -ForegroundColor Gray
Write-Host "   → Open service in Render Dashboard" -ForegroundColor Gray
Write-Host "   → Click 'Environment' tab" -ForegroundColor Gray
Write-Host "   → Add variable: JWT_SECRET = (paste the value above)" -ForegroundColor Gray
Write-Host "   → Click 'Save Changes' (service will redeploy)`n" -ForegroundColor Gray

Write-Host "   Services to configure (9 total):" -ForegroundColor White
Write-Host "   [1] auth-service" -ForegroundColor Gray
Write-Host "   [2] user-profile-service" -ForegroundColor Gray
Write-Host "   [3] photographer-service" -ForegroundColor Gray
Write-Host "   [4] booking-service" -ForegroundColor Gray
Write-Host "   [5] feed-service" -ForegroundColor Gray
Write-Host "   [6] reel-service" -ForegroundColor Gray
Write-Host "   [7] review-service" -ForegroundColor Gray
Write-Host "   [8] api-gateway" -ForegroundColor Gray
Write-Host "   [9] (PostgreSQL database - no action needed)`n" -ForegroundColor Gray

Write-Host "4️⃣  Get Render API Key:" -ForegroundColor White
Write-Host "   → Open: " -NoNewline
Write-Host "https://dashboard.render.com/u/settings#api-keys" -ForegroundColor Blue
Write-Host "   → Click 'Create API Key'" -ForegroundColor Gray
Write-Host "   → Name: 'GitHub Actions'" -ForegroundColor Gray
Write-Host "   → Copy the key`n" -ForegroundColor Gray

$renderApiKey = Read-Host "   Paste your RENDER_API_KEY here (or press Enter to skip)"
if ($renderApiKey) {
    (Get-Content .setup-config.env) -replace 'RENDER_API_KEY=.*', "RENDER_API_KEY=$renderApiKey" | Set-Content .setup-config.env
    Write-Host "   ✅ RENDER_API_KEY saved to .setup-config.env" -ForegroundColor Green
}

Write-Host "`n5️⃣  Get API Gateway URL:" -ForegroundColor White
Write-Host "   → In Render Dashboard, open 'api-gateway' service" -ForegroundColor Gray
Write-Host "   → Copy the URL (e.g., https://api-gateway-xxxx.onrender.com)`n" -ForegroundColor Gray

$renderApiUrl = Read-Host "   Paste your API Gateway URL here (or press Enter to skip)"
if ($renderApiUrl) {
    (Get-Content .setup-config.env) -replace 'RENDER_API_GATEWAY_URL=.*', "RENDER_API_GATEWAY_URL=$renderApiUrl" | Set-Content .setup-config.env
    (Get-Content .setup-config.env) -replace 'VITE_API_BASE_URL=.*', "VITE_API_BASE_URL=$renderApiUrl" | Set-Content .setup-config.env
    Write-Host "   ✅ API Gateway URL saved to .setup-config.env" -ForegroundColor Green
}

Write-Host "`n✅ Render.com setup instructions provided!`n" -ForegroundColor Green

# ============================================
# STEP 3: NETLIFY SETUP
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "[STEP 3] Netlify Frontend Setup" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "ACTION REQUIRED: Please complete the following steps:`n" -ForegroundColor Yellow

Write-Host "1️⃣  Create Netlify Account:" -ForegroundColor White
Write-Host "   → Open: " -NoNewline
Write-Host "https://app.netlify.com/signup" -ForegroundColor Blue
Write-Host "   → Sign up with GitHub" -ForegroundColor Gray
Write-Host "   → Authorize Netlify to access your repositories`n" -ForegroundColor Gray

Write-Host "2️⃣  Deploy Frontend Site:" -ForegroundColor White
Write-Host "   → Click 'Add new site' → 'Import an existing project'" -ForegroundColor Gray
Write-Host "   → Choose 'GitHub'" -ForegroundColor Gray
Write-Host "   → Select: nileshpatil8888/LensUp-Frontend" -ForegroundColor Gray
Write-Host "   → Branch to deploy: main" -ForegroundColor Gray
Write-Host "   → Build command: npm run build" -ForegroundColor Gray
Write-Host "   → Publish directory: dist" -ForegroundColor Gray
Write-Host "   → Base directory: (leave empty)`n" -ForegroundColor Gray

Write-Host "3️⃣  Set Environment Variable:" -ForegroundColor White
Write-Host "   → Before deploying, click 'Advanced build settings'" -ForegroundColor Gray
Write-Host "   → Add environment variable:" -ForegroundColor Gray
Write-Host "     Key: VITE_API_BASE_URL" -ForegroundColor Yellow
Write-Host "     Value: " -NoNewline
if ($renderApiUrl) {
    Write-Host "$renderApiUrl" -ForegroundColor Yellow
} else {
    Write-Host "(Your Render API Gateway URL from Step 2)" -ForegroundColor Gray
}
Write-Host "   → Click 'Deploy site'`n" -ForegroundColor Gray

Write-Host "4️⃣  Get Netlify Credentials:" -ForegroundColor White
Write-Host "   → Auth Token: " -NoNewline
Write-Host "https://app.netlify.com/user/applications#personal-access-tokens" -ForegroundColor Blue
Write-Host "     • Click 'New access token'" -ForegroundColor Gray
Write-Host "     • Name: 'GitHub Actions CI/CD'" -ForegroundColor Gray
Write-Host "     • Copy the token`n" -ForegroundColor Gray

$netlifyToken = Read-Host "   Paste your NETLIFY_AUTH_TOKEN here (or press Enter to skip)"
if ($netlifyToken) {
    (Get-Content .setup-config.env) -replace 'NETLIFY_AUTH_TOKEN=.*', "NETLIFY_AUTH_TOKEN=$netlifyToken" | Set-Content .setup-config.env
    Write-Host "   ✅ NETLIFY_AUTH_TOKEN saved to .setup-config.env" -ForegroundColor Green
}

Write-Host "`n   → Site ID (after deployment):" -ForegroundColor Gray
Write-Host "     • Go to Site settings → General → Site details" -ForegroundColor Gray
Write-Host "     • Copy the Site ID (UUID format)`n" -ForegroundColor Gray

$netlifySiteId = Read-Host "   Paste your NETLIFY_SITE_ID here (or press Enter to skip)"
if ($netlifySiteId) {
    (Get-Content .setup-config.env) -replace 'NETLIFY_SITE_ID=.*', "NETLIFY_SITE_ID=$netlifySiteId" | Set-Content .setup-config.env
    Write-Host "   ✅ NETLIFY_SITE_ID saved to .setup-config.env" -ForegroundColor Green
}

Write-Host "`n   → Site URL:" -ForegroundColor Gray
Write-Host "     • Copy your site URL (e.g., https://lensup-frontend.netlify.app)`n" -ForegroundColor Gray

$netlifySiteUrl = Read-Host "   Paste your NETLIFY_SITE_URL here (or press Enter to skip)"
if ($netlifySiteUrl) {
    (Get-Content .setup-config.env) -replace 'NETLIFY_SITE_URL=.*', "NETLIFY_SITE_URL=$netlifySiteUrl" | Set-Content .setup-config.env
    (Get-Content .setup-config.env) -replace 'CORS_ALLOWED_ORIGINS=.*', "CORS_ALLOWED_ORIGINS=$netlifySiteUrl" | Set-Content .setup-config.env
    Write-Host "   ✅ NETLIFY_SITE_URL saved to .setup-config.env" -ForegroundColor Green
}

Write-Host "`n✅ Netlify setup instructions provided!`n" -ForegroundColor Green

# ============================================
# STEP 4: UPDATE CORS SETTINGS
# ============================================
if ($netlifySiteUrl) {
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "[STEP 4] Update CORS Settings" -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan

    Write-Host "ACTION REQUIRED:`n" -ForegroundColor Yellow
    Write-Host "Update API Gateway CORS to allow frontend access:" -ForegroundColor White
    Write-Host "   → In Render Dashboard, open 'api-gateway' service" -ForegroundColor Gray
    Write-Host "   → Click 'Environment' tab" -ForegroundColor Gray
    Write-Host "   → Add/Update variable:" -ForegroundColor Gray
    Write-Host "     Key: CORS_ALLOWED_ORIGINS" -ForegroundColor Yellow
    Write-Host "     Value: $netlifySiteUrl" -ForegroundColor Yellow
    Write-Host "   → Click 'Save Changes' (service will redeploy)`n" -ForegroundColor Gray
}

# ============================================
# STEP 5: ADD GITHUB SECRETS
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "[STEP 5] Configure GitHub Secrets" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "ACTION REQUIRED:`n" -ForegroundColor Yellow
Write-Host "Add the following secrets to GitHub:" -ForegroundColor White
Write-Host "   → Open: " -NoNewline
Write-Host "https://github.com/nileshpatil8888/LensUp-Frontend/settings/secrets/actions" -ForegroundColor Blue
Write-Host "   → Click 'New repository secret' for each:`n" -ForegroundColor Gray

# Read config values
$config = Get-Content .setup-config.env | ForEach-Object {
    if ($_ -match '^([^#=]+)=(.*)$') {
        @{Key=$matches[1]; Value=$matches[2]}
    }
}

Write-Host "   SECRET NAME                 VALUE" -ForegroundColor White
Write-Host "   ─────────────────────────── ─────────────────────────────────────────" -ForegroundColor Gray

foreach ($item in $config) {
    if ($item.Key -and $item.Value) {
        $key = $item.Key.Trim()
        $value = $item.Value.Trim()
        
        if ($key -in @('JWT_SECRET', 'RENDER_API_KEY', 'NETLIFY_AUTH_TOKEN', 'NETLIFY_SITE_ID', 'VITE_API_BASE_URL')) {
            if ($value -and $value -ne '${RENDER_API_GATEWAY_URL}') {
                $displayValue = if ($value.Length -gt 50) { $value.Substring(0, 47) + "..." } else { $value }
                Write-Host "   $($key.PadRight(28)) " -NoNewline -ForegroundColor Yellow
                Write-Host "$displayValue" -ForegroundColor White
            } else {
                Write-Host "   $($key.PadRight(28)) " -NoNewline -ForegroundColor Yellow
                Write-Host "⚠️  NOT SET - Please complete previous steps" -ForegroundColor Red
            }
        }
    }
}

Write-Host "`n   Copy each value from above and add as a GitHub Secret.`n" -ForegroundColor Gray

# ============================================
# STEP 6: VERIFY SETUP
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "[STEP 6] Verification & Testing" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "After completing all steps above, verify everything works:`n" -ForegroundColor White

Write-Host "1️⃣  Check Backend Health:" -ForegroundColor White
if ($renderApiUrl) {
    Write-Host "   → API Gateway: " -NoNewline
    Write-Host "$renderApiUrl/actuator/health" -ForegroundColor Blue
    Write-Host "   → Expected response: {`"status`":`"UP`"}`n" -ForegroundColor Gray
} else {
    Write-Host "   → (API Gateway URL not set - complete Step 2 first)`n" -ForegroundColor Gray
}

Write-Host "2️⃣  Check Frontend:" -ForegroundColor White
if ($netlifySiteUrl) {
    Write-Host "   → Open: " -NoNewline
    Write-Host "$netlifySiteUrl" -ForegroundColor Blue
    Write-Host "   → Homepage should load correctly`n" -ForegroundColor Gray
} else {
    Write-Host "   → (Netlify URL not set - complete Step 3 first)`n" -ForegroundColor Gray
}

Write-Host "3️⃣  Check GitHub Actions:" -ForegroundColor White
Write-Host "   → Open: " -NoNewline
Write-Host "https://github.com/nileshpatil8888/LensUp-Frontend/actions" -ForegroundColor Blue
Write-Host "   → Verify workflows are passing (green checkmarks)`n" -ForegroundColor Gray

Write-Host "4️⃣  Test CI/CD Pipeline:" -ForegroundColor White
Write-Host "   → Make a small change to README.md" -ForegroundColor Gray
Write-Host "   → Commit and push to main branch" -ForegroundColor Gray
Write-Host "   → Watch GitHub Actions deploy automatically`n" -ForegroundColor Gray

# ============================================
# COMPLETION SUMMARY
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Setup Summary" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Configuration saved to: .setup-config.env" -ForegroundColor Green
Write-Host "(This file is git-ignored and safe to keep locally)`n" -ForegroundColor Gray

Write-Host "Next Steps:" -ForegroundColor White
Write-Host "  1. Complete any remaining manual steps above" -ForegroundColor Gray
Write-Host "  2. Add all secrets to GitHub" -ForegroundColor Gray
Write-Host "  3. Verify all services are healthy" -ForegroundColor Gray
Write-Host "  4. Test the application end-to-end`n" -ForegroundColor Gray

Write-Host "Documentation:" -ForegroundColor White
Write-Host "  → SETUP_GUIDE.md - Detailed setup instructions" -ForegroundColor Gray
Write-Host "  → DEPLOYMENT.md - Deployment guide" -ForegroundColor Gray
Write-Host "  → ARCHITECTURE.md - System architecture`n" -ForegroundColor Gray

Write-Host "Total Infrastructure Cost: " -NoNewline -ForegroundColor White
Write-Host "`$0/month 🎉" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Setup Assistant Complete!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Need help? Check SETUP_GUIDE.md or re-run this script anytime.`n" -ForegroundColor Yellow
