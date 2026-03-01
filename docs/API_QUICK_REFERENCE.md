# LensUp API Quick Reference

## Base URLs

| Service | URL | Status |
|---------|-----|--------|
| API Gateway | http://localhost:8089 | ✅ |
| Auth | http://localhost:8081 | ✅ |
| User Profile | http://localhost:8082 | ⚠️ |
| Booking | http://localhost:8083 | ✅ |
| Feed | http://localhost:8084 | ✅ |
| Reel | http://localhost:8085 | ✅ |
| Review | http://localhost:8086 | ❌ |
| Photographer | http://localhost:8087 | ✅ |
| Payment | http://localhost:8090 | ❌ |
| Notification | http://localhost:8091 | ❌ |

**Legend**: ✅ Implemented | ⚠️ Partial | ❌ Not Implemented

---

## Essential Endpoints

### Authentication
```http
POST /auth/api/v1/auth/signup
POST /auth/api/v1/auth/signin
GET  /auth/api/v1/auth/validate
PUT  /auth/api/v1/auth/change-password
```

### Photographers
```http
GET /photographers/api/photographers?search=&category=&page=0&size=20
GET /photographers/api/photographers/{id}
GET /photographers/api/photographers/stats
```

### Bookings
```http
POST /bookings/api/bookings
GET  /bookings/api/bookings/my?status=
GET  /bookings/api/bookings/my/upcoming
PUT  /bookings/api/bookings/{id}/cancel
PUT  /bookings/api/bookings/{id}/confirm
PUT  /bookings/api/bookings/{id}/complete
```

### Feed
```http
GET  /feed/api/v1/feed?page=0&size=20
POST /feed/api/v1/feed/{postId}/like
```

### Reels
```http
GET    /reels/api/v1/reels?page=0&size=20
POST   /reels/api/v1/reels/{reelId}/like?userId=
DELETE /reels/api/v1/reels/{reelId}/like?userId=
POST   /reels/api/v1/reels/{reelId}/comments
GET    /reels/api/v1/reels/{reelId}/comments
POST   /reels/api/v1/reels/{reelId}/save?userId=
POST   /reels/api/v1/reels/{reelId}/view
POST   /reels/api/v1/photographers/{id}/follow?userId=
```

---

## Frontend .env Configuration

```env
VITE_API_GATEWAY_URL=http://localhost:8089
VITE_AUTH_SERVICE_URL=http://localhost:8081
VITE_WS_NOTIFICATION_URL=ws://localhost:8091/ws/notifications
VITE_WS_CHAT_URL=ws://localhost:8092/ws/chat
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_CHAT=true
VITE_ENABLE_PAYMENTS=true
VITE_RAZORPAY_KEY=rzp_test_xxxxx
VITE_CDN_URL=https://cdn.lensup.com
```

---

## Request Headers

All authenticated requests must include:
```http
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

---

## Common Response Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process data |
| 201 | Created | Resource created |
| 400 | Bad Request | Show validation errors |
| 401 | Unauthorized | Redirect to login |
| 403 | Forbidden | Show permission error |
| 404 | Not Found | Show not found message |
| 500 | Server Error | Show generic error |

---

## Missing Services to Implement

### High Priority
1. **User Profile Service** - Profile management, avatar upload
2. **Review Service** - Ratings and reviews for photographers
3. **Payment Service** - Razorpay integration, refunds
4. **Notification Service** - Real-time notifications, WebSocket

### Medium Priority
5. **Messages/Chat Service** - Real-time messaging between users
6. **Media Upload Service** - CDN integration for images/videos
7. **Search Service** - Enhanced search with Elasticsearch

---

## Quick Start

### 1. Start Backend
```bash
cd LensUp-Backend
docker-compose up -d
```

### 2. Verify Services
- Eureka: http://localhost:8761
- Gateway: http://localhost:8089/actuator/health

### 3. Start Frontend
```bash
cd LensUp-Frontend
npm install
npm run dev
```

### 4. Test API
Open Postman and test:
```http
POST http://localhost:8089/auth/api/v1/auth/signup
{
  "email": "test@example.com",
  "password": "Test123!",
  "firstName": "Test",
  "lastName": "User",
  "role": "CLIENT"
}
```

---

## API Routes via Gateway

All frontend requests should go through API Gateway:

```
Frontend → API Gateway (8089) → Service Discovery → Microservice
```

Example routes:
- `/auth/**` → Auth Service (8081)
- `/photographers/**` → Photographer Service (8087)
- `/bookings/**` → Booking Service (8083)
- `/feed/**` → Feed Service (8084)
- `/reels/**` → Reel Service (8085)

---

## Implementation Checklist

### Phase 1: Core (Weeks 1-2)
- [x] Auth Service
- [x] Photographer Service
- [x] Booking Service
- [ ] User Profile Service
- [ ] Frontend Integration

### Phase 2: Social (Weeks 3-4)
- [x] Feed Service
- [x] Reel Service
- [ ] Review Service
- [ ] Follow/Unfollow
- [ ] Frontend Integration

### Phase 3: Payments (Weeks 5-6)
- [ ] Payment Service
- [ ] Notification Service
- [ ] Razorpay Integration
- [ ] WebSocket Notifications

### Phase 4: Advanced (Weeks 7-8)
- [ ] Chat/Messages Service
- [ ] Analytics Dashboard
- [ ] Admin Features

---

For detailed documentation, see [API_INTEGRATION_PLAN.md](./API_INTEGRATION_PLAN.md)
