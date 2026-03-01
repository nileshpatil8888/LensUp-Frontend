#!/bin/bash

echo "===================================="
echo "  LensUp - Stopping All Services"
echo "===================================="
echo ""

# Find and kill Gradle processes
echo "Stopping Gradle processes..."
pkill -f "gradlew bootRun" 2>/dev/null

# Find and kill Node processes (frontend)
echo "Stopping Frontend..."
pkill -f "npm run dev" 2>/dev/null
pkill -f "vite" 2>/dev/null

# Wait for processes to terminate
sleep 2

echo ""
echo "All services stopped!"
echo ""
