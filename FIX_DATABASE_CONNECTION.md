# Fix Render Environment Variables for Database Connection

## Problem
All services were trying to connect to `localhost:5432` instead of your Render PostgreSQL database because they weren't reading the environment variables correctly.

## Solution
Updated all 7 services to use Spring Boot environment variables. Now you need to update the environment variables on Render.

---

## For Each Service on Render (Do this for all 7 services)

1. Go to service dashboard (e.g., `lensup-review-service`)
2. Click **Environment** in the left sidebar
3. **Remove** the old variable:
   - ❌ Delete `DATABASE_URL`

4. **Add** this new variable:
   - **Key:** `SPRING_DATASOURCE_URL`
   - **Value:** `jdbc:postgresql://lensup:cblBaVRm9ZuZ4ynVQwcX0HJK4M9kXzMW@dpg-d6tsjlndiees73d5krfg-a/lensup`
   
   ⚠️ **Important:** Note the `jdbc:` prefix!

5. **Keep** these variables (don't change):
   - ✅ `JWT_SECRET`
   - ✅ `SPRING_PROFILES_ACTIVE`
   - ✅ `CORS_ALLOWED_ORIGINS`

6. Click **Save Changes**
7. The service will automatically redeploy with the new code and environment variables

---

## Updated Environment Variables for All Services

```
SPRING_DATASOURCE_URL=jdbc:postgresql://lensup:cblBaVRm9ZuZ4ynVQwcX0HJK4M9kXzMW@dpg-d6tsjlndiees73d5krfg-a/lensup
JWT_SECRET=eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d
SPRING_PROFILES_ACTIVE=prod
CORS_ALLOWED_ORIGINS=https://lensup-api-gateway.onrender.com
```

---

## Services to Update

1. ✅ **lensup-auth-service**
2. ✅ **lensup-user-profile-service**
3. ✅ **lensup-photographer-service**
4. ✅ **lensup-booking-service**
5. ✅ **lensup-feed-service**
6. ✅ **lensup-reel-service**
7. ✅ **lensup-review-service**

---

## What Changed

**Before (Hardcoded):**
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/Lensup
spring.datasource.username=postgres
spring.datasource.password=password
```

**After (Environment Variables):**
```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/Lensup}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:postgres}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:password}
```

---

## After Updating

Each service will automatically redeploy and connect to your Render PostgreSQL database. The build should succeed and services should go **Live** with green status.

---

## Quick Verification

Once a service is live, test it:
```
https://lensup-review-service.onrender.com/actuator/health
```

Expected response: `{"status":"UP"}`

If you see this, the database connection is working! 🎉
