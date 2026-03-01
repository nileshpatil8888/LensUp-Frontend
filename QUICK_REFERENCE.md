# 🚀 LensUp Quick Reference

## Start All Services (One Command)

### Windows PowerShell
```powershell
.\start-all-services.ps1
```

### Windows Command Prompt
```batch
start-all-services.bat
```

### Linux/Mac
```bash
chmod +x start-all-services.sh
./start-all-services.sh
```

### Docker
```bash
cd LensUp-Backend
docker-compose up -d
```

---

## Service URLs

| Service | URL | Health Check |
|---------|-----|--------------|
| **Frontend** | http://localhost:8086 | Open in browser |
| **API Gateway** | http://localhost:8089 | http://localhost:8089/actuator/health |
| **Auth Service** | http://localhost:8081 | http://localhost:8081/actuator/health |
| **User Profile** | http://localhost:8082 | http://localhost:8082/actuator/health |
| **Booking** | http://localhost:8083 | http://localhost:8083/actuator/health |
| **Feed** | http://localhost:8084 | http://localhost:8084/actuator/health |
| **Reel** | http://localhost:8085 | http://localhost:8085/actuator/health |
| **Photographer** | http://localhost:8087 | http://localhost:8087/actuator/health |
| **Review** | http://localhost:8088 | http://localhost:8088/actuator/health |

---

## Authentication Quick Test

### 1. Register User
```bash
curl -X POST http://localhost:8089/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@lensup.com",
    "password": "Test@1234",
    "firstName": "Test",
    "lastName": "User",
    "role": "CLIENT"
  }'
```

### 2. Sign In
```bash
curl -X POST http://localhost:8089/api/v1/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@lensup.com",
    "password": "Test@1234"
  }'
```

### 3. Use Protected Endpoint
```bash
# Save token from signin response
TOKEN="your-jwt-token-here"

# Access protected endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8089/api/users/me
```

---

## Common Commands

### Build All Services
```bash
cd LensUp-Backend
./gradlew clean build -x test
```

### Build Single Service
```bash
cd LensUp-Backend/auth-service
./gradlew clean build -x test
```

### Run Single Service
```bash
cd LensUp-Backend/auth-service
./gradlew bootRun
```

### Database Access
```bash
psql -U postgres -d Lensup
```

### View Logs (Docker)
```bash
docker-compose logs -f
docker-compose logs -f auth-service
```

### Stop All Services (Docker)
```bash
docker-compose down
```

---

## Troubleshooting

### Port Already in Use
```bash
# Windows - Find process on port 8081
netstat -ano | findstr :8081
taskkill /PID {pid} /F

# Linux/Mac
lsof -ti:8081 | xargs kill -9
```

### Database Connection Failed
```bash
# Start PostgreSQL
# Windows
net start postgresql

# Linux
sudo systemctl start postgresql

# Mac
brew services start postgresql
```

### JWT Token Invalid
Check `application.properties` in all services have same `jwt.secret`

### CORS Error
Update `BaseSecurityConfig.java` with your frontend domain

---

## File Structure

```
LensUp-Frontend/
├── start-all-services.ps1    ← PowerShell startup
├── start-all-services.sh     ← Unix startup  
├── start-all-services.bat    ← Windows batch startup
├── IMPLEMENTATION_SUMMARY.md ← What was built
│
├── LensUp-Backend/
│   ├── common-security/      ← Shared auth library
│   ├── auth-service/         ← JWT generation
│   ├── user-profile-service/ ← User profiles
│   ├── booking-service/      ← Bookings
│   ├── feed-service/         ← Social feed
│   ├── reel-service/         ← Video content
│   ├── photographer-service/ ← Photographers
│   ├── review-service/       ← Reviews
│   ├── api-gateway/          ← Request routing
│   │
│   ├── docker-compose.yml    ← Docker orchestration
│   ├── CENTRALIZED_AUTH_GUIDE.md  ← Complete docs
│   └── MIGRATION_GUIDE.md    ← UUID migration
│
└── src/
    ├── services/
    │   └── auth.service.ts   ← Frontend auth
    └── lib/
        └── api-client.ts     ← JWT interceptor
```

---

## Security Features

✅ JWT authentication on all endpoints  
✅ Automatic token validation  
✅ User ID from token (UUID)  
✅ Role-based access (CLIENT/PHOTOGRAPHER)  
✅ BCrypt password hashing  
✅ Secure CORS configuration  
✅ 7-day token expiration  
✅ Shared security module  

---

## Documentation

📚 **CENTRALIZED_AUTH_GUIDE.md** - Complete authentication guide  
📚 **MIGRATION_GUIDE.md** - UUID migration instructions  
📚 **IMPLEMENTATION_SUMMARY.md** - What was built  
📚 **QUICK_REFERENCE.md** - This file  

---

## Support

- 🐛 Issues: Create GitHub issue
- 📖 Documentation: See `/LensUp-Backend/*.md`
- 💬 Questions: Check troubleshooting section

---

**Version**: 1.0.0  
**Last Updated**: February 17, 2026
