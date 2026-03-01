@echo off
echo ====================================
echo   LensUp Backend - Startup Script
echo ====================================
echo.

echo [1/3] Building all services...
echo.
cd /d "%~dp0LensUp-Backend"
call gradlew clean build -x test
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Build failed!
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [2/3] Starting all services with Gradle...
echo.
echo Starting services in background...
echo.

REM Start each service in a new PowerShell window
start "Auth Service (8081)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\auth-service'; Write-Host 'Starting Auth Service on port 8081...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 5 /nobreak > nul

start "User Profile Service (8082)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\user-profile-service'; Write-Host 'Starting User Profile Service on port 8082...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 3 /nobreak > nul

start "Booking Service (8083)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\booking-service'; Write-Host 'Starting Booking Service on port 8083...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 3 /nobreak > nul

start "Feed Service (8084)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\feed-service'; Write-Host 'Starting Feed Service on port 8084...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 3 /nobreak > nul

start "Reel Service (8085)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\reel-service'; Write-Host 'Starting Reel Service on port 8085...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 3 /nobreak > nul

start "Photographer Service (8087)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\photographer-service'; Write-Host 'Starting Photographer Service on port 8087...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 3 /nobreak > nul

start "Review Service (8088)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\review-service'; Write-Host 'Starting Review Service on port 8088...' -ForegroundColor Green; .\gradlew bootRun"

timeout /t 3 /nobreak > nul

start "API Gateway (8089)" powershell -NoExit -Command "cd '%~dp0LensUp-Backend\api-gateway'; Write-Host 'Starting API Gateway on port 8089...' -ForegroundColor Cyan; .\gradlew bootRun"

echo.
echo [3/3] Starting Frontend...
timeout /t 10 /nobreak > nul
start "Frontend (8086)" powershell -NoExit -Command "cd '%~dp0'; Write-Host 'Starting Frontend on port 8086...' -ForegroundColor Magenta; npm run dev"

echo.
echo ====================================
echo   All Services Starting...
echo ====================================
echo.
echo Backend Services:
echo   - Auth Service:         http://localhost:8081
echo   - User Profile Service: http://localhost:8082
echo   - Booking Service:      http://localhost:8083
echo   - Feed Service:         http://localhost:8084
echo   - Reel Service:         http://localhost:8085
echo   - Photographer Service: http://localhost:8087
echo   - Review Service:       http://localhost:8088
echo   - API Gateway:          http://localhost:8089
echo.
echo Frontend:
echo   - React App:            http://localhost:8086
echo.
echo Press any key to exit (services will continue running)...
pause > nul
