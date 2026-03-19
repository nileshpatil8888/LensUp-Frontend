# LensUp Architecture Documentation

## Overview

LensUp is a full-stack photography marketplace platform built using a microservices architecture with a React frontend. The application is deployed on 100% FREE infrastructure using Render.com (backend) and Netlify (frontend).

---

## Table of Contents

- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Backend Services](#backend-services)
- [Database Schema](#database-schema)
- [API Gateway Routing](#api-gateway-routing)
- [Authentication & Security](#authentication--security)
- [Deployment Architecture](#deployment-architecture)
- [Service Consolidation Decision](#service-consolidation-decision)

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────┐
│                 CLIENT LAYER                     │
│  (React SPA - Hosted on Netlify CDN)           │
└────────────────┬────────────────────────────────┘
                 │ HTTPS
                 ↓
┌─────────────────────────────────────────────────┐
│           API GATEWAY (Port 8089)               │
│        (Spring Cloud Gateway)                   │
│  - Routing                                      │
│  - Load Balancing                               │
│  - Request/Response Transformation              │
└────────┬────────────────────────────────────────┘
         │
         ├──→ Auth Service (8081)
         ├──→ User Profile Service (8082)
         ├──→ Booking Service (8083)
         ├──→ Feed Service (8084)
         ├──→ Reel Service (8085)
         ├──→ Photographer Service (8087)
         ├──→ Review Service (8088)
         │
         ↓
┌─────────────────────────────────────────────────┐
│         DATA LAYER (PostgreSQL 15)              │
│  - Shared database across all services         │
│  - Separate tables per service domain           │
└─────────────────────────────────────────────────┘
```

### Request Flow

```
User Browser
    ↓
[Netlify CDN] - Serves React SPA
    ↓
[Backend API] - User initiates action (e.g., login)
    ↓
[API Gateway:8089] - Routes /api/auth/* to Auth Service
    ↓
[Auth Service:8081] - Validates credentials, generates JWT
    ↓
[PostgreSQL] - Query users table
    ↓
[Auth Service] - Returns JWT token
    ↓
[API Gateway] - Forwards response to frontend
    ↓
[React SPA] - Stores token in localStorage, redirects to dashboard
```

---

## Technology Stack

### Frontend

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | React | 18.3.1 | UI framework |
| Build Tool | Vite | 6.x | Fast dev server & build |
| Language | TypeScript | 5.x | Type safety |
| Styling | Tailwind CSS | 3.4.17 | Utility-first CSS |
| UI Components | shadcn/ui | Latest | Radix UI primitives |
| State Management | TanStack Query | 5.83.0 | Server state |
| Routing | React Router | 6.30.1 | Client-side routing |
| Forms | React Hook Form | 7.61.1 | Form handling |
| Validation | Zod | 3.25.76 | Schema validation |
| HTTP Client | Axios | 1.13.5 | API requests |
| Testing | Vitest + Playwright | Latest | Unit & E2E tests |

### Backend

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | Spring Boot | 2.7.18 | Microservices framework |
| Language | Java | 17 | Backend language |
| Build Tool | Gradle | 8.x | Dependency & build management |
| API Gateway | Spring Cloud Gateway | 2021.0.8 | Reactive gateway |
| Security | Spring Security + JWT | Latest | Authentication |
| ORM | Spring Data JPA + Hibernate | Latest | Database abstraction |
| Database | PostgreSQL | 15 | Relational database |
| Testing | JUnit 5 + Mockito | Latest | Unit & integration tests |
| In-Memory DB | H2 | Latest | Test database |

### DevOps & Infrastructure

| Component | Technology | Purpose | Cost |
|-----------|-----------|---------|------|
| CI/CD | GitHub Actions | Automated testing & deployment | FREE (2000 min/month) |
| Backend Hosting | Render.com | 8 microservices + DB | FREE (750 hrs/service) |
| Frontend Hosting | Netlify | React SPA with CDN | FREE (100GB bandwidth) |
| Database | Render PostgreSQL | 1GB storage | FREE (90-day expiry) |
| Version Control | GitHub | Repository hosting | FREE |
| Monitoring | Render Dashboard + Logs | Service health | FREE |

**Total Monthly Cost: $0**

---

## Backend Services

### 1. Auth Service (Port 8081)

**Responsibility:** User authentication and authorization

**Endpoints:**
- `POST /api/v1/auth/signup` - User registration
- `POST /api/v1/auth/signin` - User login (returns JWT)
- `GET /api/v1/auth/validate` - JWT token validation
- `GET /api/v1/auth/profile` - Get authenticated user profile
- `POST /api/v1/auth/change-password` - Password change

**Database Tables:**
- `users` - User accounts (email, password hash, roles)
- `roles` - User roles (PHOTOGRAPHER, CLIENT, ADMIN)
- `user_roles` - User-role mapping

### 2. User Profile Service (Port 8082)

**Responsibility:** User account management and preferences

**Endpoints:**
- `GET /api/profile/{userId}` - Get user profile
- `PUT /api/profile/{userId}` - Update user profile
- `POST /api/profile/upload-photo` - Upload profile picture
- `GET /api/profile/preferences` - Get user preferences

**Database Tables:**
- `user_profiles` - Extended user information
- `user_preferences` - User settings

### 3. Photographer Service (Port 8087)

**Responsibility:** Photographer portfolio and availability

**Endpoints:**
- `GET /api/photographers` - List all photographers
- `GET /api/photographers/{id}` - Get photographer details
- `PUT /api/photographers/{id}` - Update photographer profile
- `POST /api/photographers/{id}/portfolio` - Add portfolio items
- `GET /api/photographers/{id}/availability` - Get availability calendar

**Database Tables:**
- `photographers` - Photographer profiles
- `portfolio_items` - Portfolio images/videos
- `photographer_availability` - Calendar availability

### 4. Booking Service (Port 8083)

**Responsibility:** Booking creation and management

**Endpoints:**
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/{id}` - Get booking details
- `GET /api/bookings/user/{userId}` - Get user bookings
- `GET /api/bookings/photographer/{photographerId}` - Get photographer bookings
- `PUT /api/bookings/{id}/status` - Update booking status

**Database Tables:**
- `bookings` - Booking records
- `booking_status_history` - Status change audit trail

### 5. Feed Service (Port 8084)

**Responsibility:** Social media feed and posts

**Endpoints:**
- `GET /api/feed` - Get personalized feed
- `POST /api/feed/post` - Create new post
- `GET /api/feed/post/{id}` - Get post details
- `POST /api/feed/post/{id}/like` - Like a post
- `POST /api/feed/post/{id}/comment` - Comment on post

**Database Tables:**
- `feed_posts` - User posts
- `post_likes` - Post likes
- `post_comments` - Post comments

### 6. Reel Service (Port 8085)

**Responsibility:** Short-form video content (reels)

**Endpoints:**
- `GET /api/reels` - Get reels feed
- `POST /api/reels` - Upload new reel
- `GET /api/reels/{id}` - Get reel details
- `POST /api/reels/{id}/view` - Track reel views
- `POST /api/reels/{id}/like` - Like a reel

**Database Tables:**
- `reels` - Reel videos
- `reel_views` - View count tracking
- `reel_likes` - Reel likes

### 7. Review Service (Port 8088)

**Responsibility:** Reviews and ratings for photographers

**Endpoints:**
- `POST /api/reviews` - Submit a review
- `GET /api/reviews/photographer/{photographerId}` - Get photographer reviews
- `GET /api/reviews/{id}` - Get review details
- `PUT /api/reviews/{id}` - Update review
- `DELETE /api/reviews/{id}` - Delete review

**Database Tables:**
- `reviews` - Review records
- `review_ratings` - Rating breakdown (quality, communication, etc.)

### 8. API Gateway (Port 8089)

**Responsibility:** Single entry point, routing, load balancing

**Key Features:**
- Route requests to appropriate microservices
- CORS configuration
- Request/response logging
- Circuit breaker pattern (resilience)

**Routing Configuration:**
```yaml
/api/auth/**       → Auth Service (8081)
/api/profile/**    → User Profile Service (8082)
/api/photographers/** → Photographer Service (8087)
/api/bookings/**   → Booking Service (8083)
/api/feed/**       → Feed Service (8084)
/api/reels/**      → Reel Service (8085)
/api/reviews/**    → Review Service (8088)
```

---

## Database Schema

### Shared Database Architecture

**Database:** PostgreSQL 15  
**Strategy:** Single shared database with table-level service separation

```
lensup (database)
├── users (Auth Service)
├── roles (Auth Service)
├── user_profiles (User Profile Service)
├── photographers (Photographer Service)
├── portfolio_items (Photographer Service)
├── bookings (Booking Service)
├── feed_posts (Feed Service)
├── reels (Reel Service)
├── reviews (Review Service)
└── ... (other tables)
```

**Advantages:**
- ✅ Simpler deployment (single database instance)
- ✅ Lower cost (1 database vs. 8 databases)
- ✅ Easier data migrations and backups
- ✅ Cross-service queries possible (if needed)

**Trade-offs:**
- ⚠️ Services share database resources
- ⚠️ Schema changes require coordination
- ⚠️ No service-level database isolation

**Migration Path:** Can migrate to database-per-service pattern later if needed for scalability.

---

## API Gateway Routing

### Route Configuration

The API Gateway uses Spring Cloud Gateway to route requests to backend services.

**Example Configuration (`api-gateway/src/main/resources/application.yml`):**

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: auth-service
          uri: ${AUTH_SERVICE_URL:http://localhost:8081}
          predicates:
            - Path=/api/auth/**
        
        - id: photographer-service
          uri: ${PHOTOGRAPHER_SERVICE_URL:http://localhost:8087}
          predicates:
            - Path=/api/photographers/**
        
        # ... other routes
```

### Environment-Specific URLs

| Environment | Service URLs |
|-------------|--------------|
| **Local** | `http://localhost:808X` |
| **Render** | `https://lensup-{service}.onrender.com` |

Set via environment variables:
- `AUTH_SERVICE_URL`
- `USER_PROFILE_SERVICE_URL`
- `PHOTOGRAPHER_SERVICE_URL`
- etc.

---

## Authentication & Security

### JWT-Based Authentication

**Flow:**
1. User submits credentials to `/api/auth/signin`
2. Auth Service validates credentials against database
3. If valid, Auth Service generates JWT token with:
   - User ID
   - Roles (PHOTOGRAPHER, CLIENT, ADMIN)
   - Expiration time (7 days default)
4. Frontend stores JWT in `localStorage`
5. Frontend includes JWT in `Authorization` header for all subsequent requests
6. Each service validates JWT using shared `JWT_SECRET`

**JWT Structure:**
```json
{
  "sub": "user@example.com",
  "userId": "12345",
  "roles": ["CLIENT"],
  "iat": 1234567890,
  "exp": 1235177690
}
```

### Security Configuration

**Common Security Module:**
- Shared across all services
- JWT validation logic
- Spring Security filters
- Role-based access control

**Environment Variables:**
- `JWT_SECRET` - Signing key (must be 64+ characters)
- `JWT_EXPIRATION` - Token lifetime (milliseconds)

**CORS:**
- Configured in API Gateway
- Allows frontend origin (Netlify URL)
- Supports credentials (cookies, auth headers)

---

## Deployment Architecture

### Local Development

```
Developer Machine
├── Frontend dev server (Vite:5173)
├── Backend services (Gradle bootRun)
│   └── 8 services + API Gateway on ports 8081-8089
└── PostgreSQL (localhost:5432)
```

**Start Command:**
```bash
# Backend
cd LensUp-Backend
./start-all-services.ps1  # Windows
./start-all-services.sh   # Linux/Mac

# Frontend
npm run dev
```

### Production Deployment

```
┌─────────────────┐
│  Netlify CDN    │ - React SPA
│  (Edge Servers) │ - Automatic SSL
└────────┬────────┘ - Global CDN
         │
         ↓
┌────────────────────────────────┐
│     Render.com (Oregon)        │
├────────────────────────────────┤
│ ┌─────────────────────────┐   │
│ │  lensup-api-gateway     │   │
│ └────────┬────────────────┘   │
│          │                      │
│  ┌───────┴──────────────┐     │
│  │  8 Microservices     │     │
│  │  (Free tier: 512MB)  │     │
│  └───────┬──────────────┘     │
│          │                      │
│  ┌───────┴──────────────┐     │
│  │  PostgreSQL (1GB)    │     │
│  └──────────────────────┘     │
└────────────────────────────────┘
```

**Auto-Deployment:**
1. Developer pushes to `main` branch
2. GitHub Actions triggered
3. Backend: Build → Test → Deploy to Render
4. Frontend: Build → Test → Deploy to Netlify
5. Both deployments complete in ~5-10 minutes

---

## Service Consolidation Decision

### Current Architecture: 9 Separate Services

**Why we DIDN'T consolidate services:**

1. **Free Tier Capacity:** Each Render service gets 750 hours/month. With inactivity sleep (15 min), 9 services is manageable.

2. **Independent Scaling:** Each service can scale independently in the future.

3. **Separation of Concerns:** Clean domain separation makes code easier to maintain.

4. **Team Structure:** Different developers can own different services.

5. **Deployment Independence:** Can deploy one service without affecting others.

### Future Consolidation Options

If free tier limits become problematic:

**Option 1: Domain-Based Consolidation (4 Services)**
- **Auth Service** ← auth-service + user-profile-service
- **Business Service** ← photographer-service + booking-service + review-service
- **Content Service** ← feed-service + reel-service
- **API Gateway** ← unchanged

**Option 2: Critical vs. Non-Critical (2 Services)**
- **Core Service** ← auth + user-profile + photographer + booking
- **Social Service** ← feed + reel + review
- **API Gateway** ← unchanged

**Decision Point:**
- Monitor Render usage dashboard
- Consolidate if services frequently sleep or exceed 750 hours/month
- Current usage: ~200 hours/month per service (low traffic)

---

## Performance Considerations

### Cold Start Latency

**Issue:** Render free tier sleeps services after 15 minutes of inactivity.

**Impact:**
- First request after sleep: 30-60 seconds
- Subsequent requests: ~200ms

**Mitigations:**
1. **Frontend Loading Indicator:** Show "Waking up services..." message
2. **Keep-Alive Ping:** External cron job pings API every 14 minutes (controversial, may violate ToS)
3. **Upgrade to Paid Tier:** Eliminates sleep ($7/month per service)

### Database Performance

**Free Tier Limitations:**
- 1GB storage
- Shared resources
- No connection pooling optimizations

**Optimizations:**
- Use pagination for large queries
- Index frequently queried columns
- Store media (images/videos) externally (Cloudinary free tier)
- Regular cleanup of old data

---

## Monitoring & Observability

### Health Checks

Each service exposes Spring Boot Actuator endpoints:

```bash
# Check service health
curl https://lensup-api-gateway.onrender.com/actuator/health

# Response:
{
  "status": "UP",
  "components": {
    "db": { "status": "UP" },
    "diskSpace": { "status": "UP" }
  }
}
```

### Logging

**Backend Logs:**
- View in Render Dashboard → Service → Logs
- Real-time streaming
- Retention: 7 days (free tier)

**Frontend Logs:**
- Netlify Dashboard → Deploy logs
- Browser console for client errors

### Metrics

**GitHub Actions:**
- Build/test success rate
- Deployment frequency
- Test coverage trends

**Render:**
- Service uptime
- Request count
- Response time (if available)

---

## Security Best Practices

✅ **Implemented:**
- JWT-based authentication
- Password hashing (BCrypt)
- CORS configuration
- HTTPS everywhere (Netlify + Render)
- Environment variable secrets
- SQL injection protection (JPA/Hibernate)

⚠️ **To Implement:**
- Rate limiting on API Gateway
- Input validation on all endpoints
- CSRF protection for state-changing operations
- Security headers (CSP, X-Frame-Options, etc.)
- Regular dependency updates (automated via Dependabot)

---

## Future Enhancements

1. **Database Migration:** Move to database-per-service pattern for better isolation
2. **Caching:** Add Redis for frequently accessed data
3. **Message Queue:** Implement RabbitMQ/Kafka for async communication
4. **Service Mesh:** Istio for advanced traffic management
5. **Observability:** Prometheus + Grafana for metrics
6. **API Documentation:** Swagger/OpenAPI for all services
7. **GraphQL Gateway:** Alternative to REST for flexible querying

---

## Conclusion

LensUp demonstrates a production-ready microservices architecture deployed on 100% free infrastructure. The current design balances scalability, maintainability, and cost-effectiveness while providing a foundation for future growth.

**Key Strengths:**
- ✅ Clean separation of concerns
- ✅ Independent service deployment
- ✅ Automated CI/CD pipeline
- ✅ Zero monthly cost
- ✅ Production-grade security with JWT

**Key Trade-offs:**
- ⚠️ Cold start delays (free tier limitation)
- ⚠️ Shared database (acceptable for MVP)
- ⚠️ Limited observability (free tier)

The architecture can evolve as the application scales while maintaining the core microservices principles.
