# Render.com Manual Service Creation Guide

## Quick Setup: Create Services Manually (Bypass Blueprint)

Since Blueprint has caching issues, we'll create services manually. This is actually more reliable!

---

## STEP 1: Create PostgreSQL Database (5 minutes)

### 1.1 Create Database
1. Go to Render Dashboard: https://dashboard.render.com
2. Click **"New +"** → **"PostgreSQL"**
3. Fill in the form:

```
Name: lensup-postgres
Database: lensup
User: lensup
Region: Oregon (US West)
PostgreSQL Version: 15 (latest)
Datadog API Key: (leave empty)
Plan: Free (1GB, 90-day expiry)
```

4. Click **"Create Database"**
5. Wait 2-3 minutes for provisioning

### 1.2 Get Database Connection String
After database is created:
1. Click on the `lensup-postgres` database
2. Scroll down to **"Connections"** section
3. **Copy the "Internal Database URL"** - looks like:
   ```
   postgresql://lensup:xxxxx@dpg-xxxxx-a.oregon-postgres.render.com/lensup
   ```
4. **Save this URL - you'll need it for each service!**

---

## STEP 2: Create API Gateway Service (10 minutes)

### 2.1 Create Web Service
1. Click **"New +"** → **"Web Service"**
2. **Choose "Build and deploy from a Git repository"**
3. Click **"Connect GitHub"** (if not already connected)
4. Search and select: `nileshpatil8888/LensUp-Frontend`
5. Click **"Connect"**

### 2.2 Configure Service Settings

Fill in these **EXACT** values:

```
Name: lensup-api-gateway
Region: Oregon (US West)
Branch: main
Root Directory: (leave empty)
Runtime: (leave as Detected - will auto-detect)
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :api-gateway:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/api-gateway/build/libs/api-gateway-0.0.1-SNAPSHOT.jar
Plan: Free
```

**Advanced Settings:**
```
Health Check Path: /actuator/health
Auto-Deploy: Yes
```

### 2.3 Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these 4 variables:

**Variable 1:**
```
Key: DATABASE_URL
Value: (paste the Internal Database URL from Step 1.2)
```

**Variable 2:**
```
Key: JWT_SECRET
Value: eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d
```

**Variable 3:**
```
Key: SPRING_PROFILES_ACTIVE
Value: production
```

**Variable 4:**
```
Key: CORS_ALLOWED_ORIGINS
Value: http://localhost:5173,https://your-app.netlify.app
```

### 2.4 Create and Deploy
1. Click **"Create Web Service"**
2. Render will start building (this takes 8-12 minutes for first build)
3. Watch the logs - you'll see Gradle downloading dependencies and building

### 2.5 Verify It Works
Once deployed (green "Live" badge):
1. Copy the service URL (e.g., `https://lensup-api-gateway-abcd.onrender.com`)
2. Open in browser: `https://lensup-api-gateway-abcd.onrender.com/actuator/health`
3. You should see:
   ```json
   {
     "status": "UP"
   }
   ```

**If this works, continue to Step 3!**

---

## STEP 3: Create Remaining 7 Services

Once API Gateway is working, repeat Step 2 for each service below.

**The only things that change are:**
- Service Name
- Build Command (service name changes)
- Start Command (service name changes)

### Service 1: Auth Service

```
Name: lensup-auth-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :auth-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/auth-service/build/libs/auth-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same as API Gateway)
- JWT_SECRET: eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d
- SPRING_PROFILES_ACTIVE: production
```

### Service 2: User Profile Service

```
Name: lensup-user-profile-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :user-profile-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/user-profile-service/build/libs/user-profile-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same)
- JWT_SECRET: (same)
- SPRING_PROFILES_ACTIVE: production
```

### Service 3: Photographer Service

```
Name: lensup-photographer-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :photographer-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/photographer-service/build/libs/photographer-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same)
- JWT_SECRET: (same)
- SPRING_PROFILES_ACTIVE: production
```

### Service 4: Booking Service

```
Name: lensup-booking-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :booking-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/booking-service/build/libs/booking-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same)
- JWT_SECRET: (same)
- SPRING_PROFILES_ACTIVE: production
```

### Service 5: Feed Service

```
Name: lensup-feed-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :feed-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/feed-service/build/libs/feed-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same)
- JWT_SECRET: (same)
- SPRING_PROFILES_ACTIVE: production
```

### Service 6: Reel Service

```
Name: lensup-reel-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :reel-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/reel-service/build/libs/reel-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same)
- JWT_SECRET: (same)
- SPRING_PROFILES_ACTIVE: production
```

### Service 7: Review Service

```
Name: lensup-review-service
Build Command: cd LensUp-Backend && chmod +x ./gradlew && ./gradlew :review-service:build -x test
Start Command: java -Dserver.port=$PORT -jar LensUp-Backend/review-service/build/libs/review-service-0.0.1-SNAPSHOT.jar

Environment Variables:
- DATABASE_URL: (same)
- JWT_SECRET: (same)
- SPRING_PROFILES_ACTIVE: production
```

---

## STEP 4: Update API Gateway with Service URLs

After all 7 services are created and running:

1. Go to **API Gateway** service
2. Click **"Environment"** tab
3. Add these additional environment variables:

```
AUTH_SERVICE_URL: https://lensup-auth-service.onrender.com
USER_PROFILE_SERVICE_URL: https://lensup-user-profile-service.onrender.com
PHOTOGRAPHER_SERVICE_URL: https://lensup-photographer-service.onrender.com
BOOKING_SERVICE_URL: https://lensup-booking-service.onrender.com
FEED_SERVICE_URL: https://lensup-feed-service.onrender.com
REEL_SERVICE_URL: https://lensup-reel-service.onrender.com
REVIEW_SERVICE_URL: https://lensup-review-service.onrender.com
```

4. Click **"Save Changes"** (API Gateway will redeploy)

---

## Quick Reference Checklist

```
[ ] Step 1: Create PostgreSQL database
    [ ] Copy Internal Database URL
[ ] Step 2: Create API Gateway service
    [ ] Add 4 environment variables
    [ ] Wait for build to complete
    [ ] Test /actuator/health endpoint
[ ] Step 3: Create 7 remaining services
    [ ] Auth Service
    [ ] User Profile Service
    [ ] Photographer Service
    [ ] Booking Service
    [ ] Feed Service
    [ ] Reel Service
    [ ] Review Service
[ ] Step 4: Update API Gateway with service URLs
    [ ] Add 7 service URL environment variables
    [ ] Save and redeploy
[ ] Verify all services are healthy
```

---

## Tips

**Build Time:** First build takes 8-12 minutes per service (Gradle downloads dependencies)

**Parallel Creation:** You can create multiple services at once! They'll build in parallel.

**Free Tier Limits:** 
- Each service gets 512MB RAM
- Services sleep after 15 min inactivity
- First request after sleep takes 30-60 seconds

**Common Issues:**
- **Build fails:** Check logs for Gradle errors
- **Service won't start:** Usually missing JWT_SECRET
- **Database connection fails:** Check DATABASE_URL is correct

---

## After All Services Are Running

1. Test each health endpoint:
   - https://lensup-api-gateway.onrender.com/actuator/health
   - https://lensup-auth-service.onrender.com/actuator/health
   - etc.

2. Copy your API Gateway URL - you'll need it for:
   - GitHub Secrets (VITE_API_BASE_URL)
   - Netlify environment variables

3. Move to Netlify frontend deployment!

---

**Total time:** ~1.5 hours for all 8 services (most is waiting for builds)
**Cost:** $0/month (all free tier)
