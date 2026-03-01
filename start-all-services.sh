#!/bin/bash

echo "===================================="
echo "  LensUp Backend - Startup Script"
echo "===================================="
echo ""

echo "[1/3] Building all services..."
echo ""
cd "$(dirname "$0")/LensUp-Backend"
./gradlew clean build -x test
if [ $? -ne 0 ]; then
    echo "ERROR: Build failed!"
    exit 1
fi

echo ""
echo "[2/3] Starting all services..."
echo ""

# Function to start a service in background
start_service() {
    local service_name=$1
    local port=$2
    local service_path=$3
    
    echo "Starting $service_name on port $port..."
    cd "$service_path"
    ./gradlew bootRun > "../logs/${service_name}.log" 2>&1 &
    cd - > /dev/null
    sleep 3
}

# Create logs directory
mkdir -p logs

# Start all services
start_service "Auth Service" 8081 "auth-service"
start_service "User Profile Service" 8082 "user-profile-service"
start_service "Booking Service" 8083 "booking-service"
start_service "Feed Service" 8084 "feed-service"
start_service "Reel Service" 8085 "reel-service"
start_service "Photographer Service" 8087 "photographer-service"
start_service "Review Service" 8088 "review-service"
start_service "API Gateway" 8089 "api-gateway"

echo ""
echo "[3/3] Starting Frontend..."
cd "$(dirname "$0")"
npm run dev > "LensUp-Backend/logs/frontend.log" 2>&1 &

echo ""
echo "===================================="
echo "  All Services Started!"
echo "===================================="
echo ""
echo "Backend Services:"
echo "  - Auth Service:         http://localhost:8081"
echo "  - User Profile Service: http://localhost:8082"
echo "  - Booking Service:      http://localhost:8083"
echo "  - Feed Service:         http://localhost:8084"
echo "  - Reel Service:         http://localhost:8085"
echo "  - Photographer Service: http://localhost:8087"
echo "  - Review Service:       http://localhost:8088"
echo "  - API Gateway:          http://localhost:8089"
echo ""
echo "Frontend:"
echo "  - React App:            http://localhost:8086"
echo ""
echo "Logs are available in: LensUp-Backend/logs/"
echo ""
echo "To stop all services, run: ./stop-all-services.sh"
