# LensUp Deployment Guide

Complete guide for deploying LensUp to **100% FREE** infrastructure using Render.com and Netlify.

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Backend Deployment (Render.com)](#backend-deployment-rendercom)
- [Frontend Deployment (Netlify)](#frontend-deployment-netlify)
- [CI/CD Pipeline](#cicd-pipeline)
- [Environment Variables](#environment-variables)
- [Monitoring & Maintenance](#monitoring--maintenance)
- [Troubleshooting](#troubleshooting)
- [Free Tier Limitations](#free-tier-limitations)

---

## 🏗 Architecture Overview

### Backend Services (Render.com - FREE)
- **8 Microservices**: Auth, User Profile, Photographer, Booking, Feed, Reel, Review Services
- **1 API Gateway**: Single entry point for all frontend requests
- **1 PostgreSQL Database**: Shared by all services (1GB free tier)
- **Runtime**: Java 17 Spring Boot applications

### Frontend (Netlify - FREE)
- **React + Vite** application
- **CDN-optimized** static hosting
- **Automatic SSL** certificates
- **PR preview deployments**

### CI/CD (GitHub Actions - FREE)
- **Automated testing**: JUnit (backend) + Vitest & Playwright (frontend)
- **Automated deployment**: Push to `main` branch auto-deploys
- **PR validation**: All pull requests validated before merge

---

## ✅ Prerequisites

Before starting, ensure you have:

- [ ] GitHub account with repository access
- [ ] Render.com account (sign up at https://render.com)
- [ ] Netlify account (sign up at https://netlify.com)
- [ ] Local development environment:
  - Java 17+
  - Node.js 18+
  - PostgreSQL 15+ (for local testing)

---

## 🚀 Initial Setup

### 1. Fork/Clone Repository

```bash
git clone https://github.com/your-username/LensUp-Frontend.git
cd LensUp-Frontend
```

### 2. Configure Environment Variables Locally

```bash
cd LensUp-Backend
cp .env.example .env
# Edit .env with your local database credentials
```

### 3. Install Dependencies

**Backend:**
```bash
cd LensUp-Backend
./gradlew build
```

**Frontend:**
```bash
cd ..
npm install
```

---

## 🖥 Backend Deployment (Render.com)

### Step 1: Create Render Account

1. Go to https://render.com and sign up
2. Connect your GitHub account
3. Grant Render access to your LensUp repository

### Step 2: Deploy Using Blueprint (render.yaml)

1. From Render Dashboard, click **"New +"** → **"Blueprint"**
2. Select your LensUp repository
3. Render will detect `render.yaml` automatically
4. Click **"Apply"** to create all services

This will create:
- ✅ 1 PostgreSQL database (lensup-postgres)
- ✅ 8 microservices
- ✅ 1 API gateway

**Initial deployment takes ~20-30 minutes** as Render builds all services.

### Step 3: Configure Secrets

For each service, add the `JWT_SECRET` environment variable:

1. Navigate to each service in Render dashboard
2. Go to **Environment** tab
3. Add/Edit `JWT_SECRET`:
   ```bash
   # Generate a secure secret:
   openssl rand -base64 64
   ```
4. Click **"Save Changes"**
5. Repeat for all 9 services

### Step 4: Update CORS Configuration

For the **API Gateway** service:

1. Go to Environment tab
2. Update `CORS_ALLOWED_ORIGINS` to include your Netlify URL:
   ```
   https://your-app.netlify.app,http://localhost:5173
   ```

### Step 5: Verify Deployment

Check health endpoints for all services:

```bash
# API Gateway (main entry point)
curl https://lensup-api-gateway.onrender.com/actuator/health

# Individual services
curl https://lensup-auth-service.onrender.com/actuator/health
curl https://lensup-user-profile-service.onrender.com/actuator/health
# ... etc for all services
```

All should return:
```json
{"status":"UP"}
```

---

## 🌐 Frontend Deployment (Netlify)

### Step 1: Create Netlify Account

1. Go to https://netlify.com and sign up
2. Connect your GitHub account

### Step 2: Create New Site

1. Click **"Add new site"** → **"Import an existing project"**
2. Select **GitHub** and authorize
3. Choose your LensUp-Frontend repository
4. Configure build settings:
   - **Base directory**: (leave empty)
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`

### Step 3: Configure Environment Variables

In Netlify dashboard → **Site settings** → **Environment variables**:

Add:
```
VITE_API_BASE_URL=https://lensup-api-gateway.onrender.com
```

### Step 4: Deploy

1. Click **"Deploy site"**
2. Wait for build to complete (~2-3 minutes)
3. Netlify will provide a URL like: `https://your-app.netlify.app`

### Step 5: Update Backend CORS

Go back to Render API Gateway and update `CORS_ALLOWED_ORIGINS` with your Netlify URL (from Step 4).

---

## ⚙️ CI/CD Pipeline

### Automated Workflows

#### Backend CI/CD (`.github/workflows/backend-ci-cd.yml`)
- **Triggers**: Push to `main`, Pull Requests, Manual
- **Steps**:
  1. Build all 8 services + API Gateway
  2. Run JUnit tests with H2 database
  3. Upload JAR artifacts
  4. Deploy to Render (on `main` push only)

#### Frontend CI/CD (`.github/workflows/frontend-ci-cd.yml`)
- **Triggers**: Push to `main`, Pull Requests, Manual
- **Steps**:
  1. ESLint code quality check
  2. Vitest unit tests
  3. Playwright E2E tests (on PR with Netlify preview)
  4. Build production bundle
  5. Deploy to Netlify (on `main` push only)

#### PR Validation (`.github/workflows/pr-checks.yml`)
- **Triggers**: Pull Requests
- **Steps**:
  1. Validate backend and frontend changes
  2. Run all tests without deploying
  3. Provide quality summary

### GitHub Secrets Configuration

Add these secrets to your GitHub repository (**Settings** → **Secrets and variables** → **Actions**):

| Secret Name | Description | How to Get |
|-------------|-------------|------------|
| `RENDER_API_KEY` | Render API key (optional for manual deploys) | Render Dashboard → Account Settings → API Keys |
| `JWT_SECRET` | Production JWT secret | Generate: `openssl rand -base64 64` |
| `NETLIFY_AUTH_TOKEN` | Netlify personal access token | Netlify → User Settings → Applications → Personal Access Tokens |
| `NETLIFY_SITE_ID` | Netlify site ID | Netlify → Site Settings → General → Site details |
| `VITE_API_BASE_URL` | Production API Gateway URL | `https://lensup-api-gateway.onrender.com` |
| `NETLIFY_SITE_NAME` | Netlify site name (for E2E) | E.g., `lensup-app` |

### Deployment Workflow

```mermaid
graph LR
    A[Push to main] --> B[GitHub Actions]
    B --> C{Backend Pipeline}
    B --> D{Frontend Pipeline}
    C --> E[Build & Test]
    E --> F[Deploy to Render]
    D --> G[Build & Test]
    G --> H[Deploy to Netlify]
    F --> I[Live Backend]
    H --> J[Live Frontend]
```

---

## 🔧 Environment Variables

### Backend Services (Render)

Each service requires:

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string | Auto-set by Render from database |
| `JWT_SECRET` | ✅ | JWT signing secret (64+ chars) | Generated with `openssl rand -base64 64` |
| `SPRING_PROFILES_ACTIVE` | ✅ | Spring profile | `production` |
| `LOGGING_LEVEL_COM_LENSUP` | ⚠️ | Logging verbosity | `INFO` or `DEBUG` |

### API Gateway (Additional)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `AUTH_SERVICE_URL` | ✅ | Auth service URL | `https://lensup-auth-service.onrender.com` |
| `USER_PROFILE_SERVICE_URL` | ✅ | User profile URL | `https://lensup-user-profile-service.onrender.com` |
| `PHOTOGRAPHER_SERVICE_URL` | ✅ | Photographer URL | `https://lensup-photographer-service.onrender.com` |
| `BOOKING_SERVICE_URL` | ✅ | Booking service URL | `https://lensup-booking-service.onrender.com` |
| `FEED_SERVICE_URL` | ✅ | Feed service URL | `https://lensup-feed-service.onrender.com` |
| `REEL_SERVICE_URL` | ✅ | Reel service URL | `https://lensup-reel-service.onrender.com` |
| `REVIEW_SERVICE_URL` | ✅ | Review service URL | `https://lensup-review-service.onrender.com` |
| `CORS_ALLOWED_ORIGINS` | ✅ | Allowed frontend URLs | `https://your-app.netlify.app,http://localhost:5173` |

### Frontend (Netlify)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `VITE_API_BASE_URL` | ✅ | Backend API Gateway URL | `https://lensup-api-gateway.onrender.com` |

---

## 📊 Monitoring & Maintenance

### Health Checks

**Backend Services:**
```bash
# Check all services are healthy
curl https://lensup-api-gateway.onrender.com/actuator/health
```

**Frontend:**
```bash
# Simply visit your Netlify URL
https://your-app.netlify.app
```

### Viewing Logs

**Render Services:**
1. Go to https://dashboard.render.com
2. Click on service
3. View **Logs** tab (real-time stream)

**Netlify:**
1. Go to https://app.netlify.com
2. Click on site
3. View **Deploys** → Select deployment → **Deploy log**

### Manual Redeployment

**Render:**
1. Go to service in dashboard
2. Click **"Manual Deploy"** → **"Deploy latest commit"**

**Netlify:**
1. Go to site dashboard
2. **Deploys** tab → **"Trigger deploy"** → **"Clear cache and deploy site"**

### Database Backup (IMPORTANT!)

⚠️ **Render free tier has NO automated backups**

Create manual backups:

```bash
# Using pg_dump (requires PostgreSQL client installed)
pg_dump $DATABASE_URL > backup-$(date +%Y-%m-%d).sql

# Compress
gzip backup-$(date +%Y-%m-%d).sql
```

**Recommended:** Create a GitHub Action to run weekly backups and commit to a private repository.

---

## 🛠 Troubleshooting

### Service Won't Start

**Check logs in Render dashboard:**
- Look for `OutOfMemoryError` → Reduce memory usage or upgrade from free tier
- Look for database connection errors → Verify `DATABASE_URL` is set correctly
- Look for port binding errors → Ensure using `$PORT` environment variable

### Cold Start Delays

**Issue:** First request after 15 minutes takes 30-60 seconds

**Solutions:**
1. **Accept it** (normal for free tier)
2. Add loading indicator on frontend: "Waking up services..."
3. Use external ping service (e.g., cron-job.org) to keep services warm (may violate Render ToS)

### Database Connection Failed

**Common causes:**
- `DATABASE_URL` not set correctly
- Database expired (free tier expires after 90 days)
- IP allowlist restrictions

**Fix:**
1. Check `DATABASE_URL` in service environment
2. Verify database is running in Render dashboard
3. Recreate database if expired (requires data migration)

### Build Timeout

**Issue:** Gradle build exceeds 15-minute limit

**Solutions:**
1. Build only changed services (modify workflow)
2. Use Gradle build cache
3. Reduce dependencies

### CORS Errors

**Issue:** Frontend gets CORS errors when calling API

**Fix:**
1. Verify `CORS_ALLOWED_ORIGINS` in API Gateway includes your Netlify URL
2. Redeploy API Gateway after changing CORS settings
3. Check browser console for exact error

---

## 💰 Free Tier Limitations

### Render.com FREE Tier

| Resource | Limit | Impact |
|----------|-------|--------|
| **RAM** | 512MB per service | Services may crash under high load |
| **Inactivity** | Sleep after 15 minutes | 30-60s cold start on first request |
| **Build Time** | 15 minutes max | Large builds may timeout |
| **Service Hours** | 750 hours/month per service | Plenty for low-traffic apps |
| **Database Storage** | 1GB | ~10,000-50,000 users depending on data |
| **Database Expiry** | 90 days | Must recreate and migrate data |
| **Bandwidth** | 100GB/month per service | Sufficient for most apps |

### Netlify FREE Tier

| Resource | Limit | Impact |
|----------|-------|--------|
| **Bandwidth** | 100GB/month | ~300,000 page views/month |
| **Build Minutes** | 300 minutes/month | ~100 builds/month |
| **Sites** | Unlimited | No limit on projects |
| **Team Members** | 1 | Solo projects only |

### GitHub Actions FREE Tier

| Resource | Limit (Public Repos) | Limit (Private Repos) |
|----------|----------------------|------------------------|
| **Build Minutes** | 2,000 minutes/month | 500 minutes/month |
| **Storage** | 500MB | 500MB |

### Recommendations

1. **Monitor usage** in Render and Netlify dashboards
2. **Optimize builds** to reduce build minutes
3. **Set up database backups** before 90-day expiry
4. **Use CDN for media** (e.g., Cloudinary free tier) to save database space
5. **Implement caching** to reduce API calls and bandwidth

---

## 📞 Support

- **Render Issues**: https://render.com/docs
- **Netlify Issues**: https://answers.netlify.com
- **Project Issues**: Open GitHub issue

---

**Total Monthly Cost: $0** 🎉

All services running on 100% free infrastructure!
