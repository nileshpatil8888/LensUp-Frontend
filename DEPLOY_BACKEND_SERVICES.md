# Deploy Remaining 7 Backend Services to Render

You've successfully deployed API Gateway! Now deploy the remaining 7 services using the same process.

## Environment Variables (Same for All Services)

All services need these **5 environment variables**:

```
SPRING_DATASOURCE_URL=jdbc:postgresql://dpg-d6tsjlndiees73d5krfg-a:5432/lensup
SPRING_DATASOURCE_USERNAME=lensup
SPRING_DATASOURCE_PASSWORD=cblBaVRm9ZuZ4ynVQwcX0HJK4M9kXzMW
JWT_SECRET=eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d
SPRING_PROFILES_ACTIVE=prod
```

---

## 1. Auth Service

**Service Name:** `lensup-auth-service`

1. Go to Render Dashboard → **New** → **Web Service**
2. Connect to repository: `nileshpatil8888/LensUp-Backend`
3. Click **Connect**
4. Fill in details:
   - **Name:** `lensup-auth-service`
   - **Region:** Oregon (US West)
   - **Branch:** `main`
   - **Root Directory:** (leave blank)
   - **Runtime:** Docker
   - **Dockerfile Path:** `Dockerfile.auth-service`
5. **Instance Type:** Free
6. **Environment Variables:** Add the 4 variables above
7. **Advanced Settings:**
   - **Health Check Path:** `/actuator/health`
8. Click **Create Web Service**

---

## 2. User Profile Service

**Service Name:** `lensup-user-profile-service`

Follow same steps as Auth Service, but change:
- **Name:** `lensup-user-profile-service`
- **Dockerfile Path:** `Dockerfile.user-profile-service`
- **Health Check Path:** `/actuator/health`

---

## 3. Photographer Service

**Service Name:** `lensup-photographer-service`

Follow same steps, but change:
- **Name:** `lensup-photographer-service`
- **Dockerfile Path:** `Dockerfile.photographer-service`
- **Health Check Path:** `/actuator/health`

---

## 4. Booking Service

**Service Name:** `lensup-booking-service`

Follow same steps, but change:
- **Name:** `lensup-booking-service`
- **Dockerfile Path:** `Dockerfile.booking-service`
- **Health Check Path:** `/actuator/health`

---

## 5. Feed Service

**Service Name:** `lensup-feed-service`

Follow same steps, but change:
- **Name:** `lensup-feed-service`
- **Dockerfile Path:** `Dockerfile.feed-service`
- **Health Check Path:** `/actuator/health`

---

## 6. Reel Service

**Service Name:** `lensup-reel-service`

Follow same steps, but change:
- **Name:** `lensup-reel-service`
- **Dockerfile Path:** `Dockerfile.reel-service`
- **Health Check Path:** `/actuator/health`

---

## 7. Review Service

**Service Name:** `lensup-review-service`

Follow same steps, but change:
- **Name:** `lensup-review-service`
- **Dockerfile Path:** `Dockerfile.review-service`
- **Health Check Path:** `/actuator/health`

---

## Quick Checklist for Each Service

For each service:
- [ ] Create new web service on Render
- [ ] Select `nileshpatil8888/LensUp-Backend` repository
- [ ] Choose correct Dockerfile path
- [ ] Set instance type to **Free**
- [ ] Add 4 environment variables
- [ ] Set health check path to `/actuator/health`
- [ ] Click "Create Web Service"
- [ ] Wait for "Your service is live!" message
- [ ] Copy the service URL

---

## Expected Service URLs

After deployment, you'll have these URLs:

1. **API Gateway:** https://lensup-api-gateway.onrender.com
2. **Auth Service:** https://lensup-auth-service.onrender.com
3. **User Profile Service:** https://lensup-user-profile-service.onrender.com
4. **Photographer Service:** https://lensup-photographer-service.onrender.com
5. **Booking Service:** https://lensup-booking-service.onrender.com
6. **Feed Service:** https://lensup-feed-service.onrender.com
7. **Reel Service:** https://lensup-reel-service.onrender.com
8. **Review Service:** https://lensup-review-service.onrender.com

---

## Testing Each Service

After each service goes live, test the health endpoint:

```
https://[service-name].onrender.com/actuator/health
```

You should see: `{"status":"UP"}`

---

## Important Notes

1. **Build Time:** Each service takes ~5-8 minutes to build the first time
2. **Free Tier Limitation:** Services sleep after 15 minutes of inactivity
3. **First Request:** Expect 50+ seconds delay on first request after sleep
4. **Health Checks:** Render will restart services if health checks fail

---

## What to Do After All Services Are Deployed

1. Update API Gateway's `CORS_ALLOWED_ORIGINS` to include all service URLs
2. Deploy frontend to Netlify
3. Add GitHub Secrets for CI/CD automation
4. Test end-to-end functionality

---

## Need Help?

If any service fails to deploy:
1. Check **Logs** in Render dashboard
2. Look for build errors or startup failures
3. Verify environment variables are set correctly
4. Ensure health check path is correct

Let me know when all services are deployed and I'll help with the next steps!
