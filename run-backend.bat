@echo off
echo ============================================
echo   Snapzera - Full Stack Startup
echo ============================================
echo.

where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed or not in PATH.
    echo Please install Docker Desktop from https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

docker info >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Docker Desktop is not running. Please start it first.
    pause
    exit /b 1
)

echo [1/3] Starting backend (Docker Compose)...
echo   - PostgreSQL 15 (port 5432)
echo   - Snapzera Server (port 8089)
echo.

cd /d "%~dp0LensUp-Backend"
docker compose up --build -d
cd /d "%~dp0"

echo.
echo [2/3] Installing frontend dependencies if needed...
if not exist "node_modules" (
    npm install
)

echo.
echo ============================================
echo   Snapzera is running!
echo ============================================
echo.
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8089
echo   Health:   http://localhost:8089/actuator/health
echo.
echo   To stop backend:  docker compose -f LensUp-Backend/docker-compose.yml down
echo   To stop frontend: Ctrl+C in this window
echo ============================================
echo.

echo [3/3] Starting frontend...
npm run dev
