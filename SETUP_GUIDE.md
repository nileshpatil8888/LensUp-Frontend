# LensUp CI/CD Setup Guide

This guide will help you complete the setup of your free CI/CD pipeline with GitHub Actions, Render.com, and Netlify.

---

## ✅ Completed Steps

- ✅ GitHub Actions workflows created
- ✅ Render.yaml infrastructure definition created
- ✅ Documentation written (DEPLOYMENT.md, ARCHITECTURE.md)
- ✅ Code pushed to main branch
- ✅ Docker removed from project

---

## 🔧 Required Setup Steps

### Step 1: Configure GitHub Secrets

GitHub Actions needs secrets to deploy to Render and Netlify. These secrets are encrypted and never exposed in logs.

**How to add secrets:**
1. Go to your GitHub repository: https://github.com/nileshpatil8888/LensUp-Frontend
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret** for each secret below

**Required Secrets:**

| Secret Name | Description | How to Get It | Example Value |
|-------------|-------------|---------------|---------------|
| `NETLIFY_AUTH_TOKEN` | Netlify API token | Netlify Dashboard → User Settings → Applications → Personal Access Tokens → New access token | `nfp_abc123...` (long token) |
| `NETLIFY_SITE_ID` | Your Netlify site ID | After creating site on Netlify, go to Site Settings → General → Site details → Site ID | `12345678-abcd-1234-abcd-123456789abc` |
| `JWT_SECRET` | JWT signing secret (create a random 64-char string) | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` | `a1b2c3d4e5f6...` (64 chars) |
| `VITE_API_BASE_URL` | Backend API URL (Render will provide this) | After deploying to Render: `https://api-gateway-xxxx.onrender.com` | `https://api-gateway-abcd.onrender.com` |
| `RENDER_API_KEY` | Render API key for deployments | Render Dashboard → Account Settings → API Keys → Create API Key | `rnd_abc123...` |

**Steps to add each secret:**

```bash
# 1. NETLIFY_AUTH_TOKEN
# - Go to: https://app.netlify.com/user/applications#personal-access-tokens
# - Click "New access token"
# - Name: "GitHub Actions CI/CD"
# - Copy token and add to GitHub Secrets

# 2. JWT_SECRET (generate locally)
# Run in terminal:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Copy output and add to GitHub Secrets

# 3. RENDER_API_KEY
# - Go to: https://dashboard.render.com/u/settings#api-keys
# - Click "Create API Key"
# - Name: "GitHub Actions"
# - Copy key and add to GitHub Secrets

# 4. NETLIFY_SITE_ID and VITE_API_BASE_URL
# These will be added after Step 2 and Step 3 below
```

---

### Step 2: Deploy Backend to Render.com

**2.1 Create Render Account**
1. Go to https://render.com
2. Sign up with GitHub (recommended for easier integration)
3. Authorize Render to access your GitHub repositories

**2.2 Deploy Using Blueprint (render.yaml)**
1. In Render Dashboard, click **New** → **Blueprint**
2. Connect your GitHub repository: `nileshpatil8888/LensUp-Frontend`
3. Render will detect the `render.yaml` file
4. Click **Apply** to create all services

This will automatically create:
- ✅ 1 PostgreSQL database (1GB, 90-day expiry on free tier)
- ✅ 9 web services (all microservices)

**2.3 Set Environment Variables**

After blueprint deployment, **IMPORTANT**: Set the `JWT_SECRET` for each service:

1. Go to each service in Render Dashboard
2. Click **Environment** tab
3. Add environment variable:
   - **Key:** `JWT_SECRET`
   - **Value:** (use the same 64-char secret you generated for GitHub)
4. Click **Save Changes** (service will redeploy)

**Services to configure:**
- ✅ auth-service
- ✅ user-profile-service
- ✅ photographer-service
- ✅ booking-service
- ✅ feed-service
- ✅ reel-service
- ✅ review-service
- ✅ api-gateway

**2.4 Get API Gateway URL**

1. Go to `api-gateway` service in Render
2. Copy the URL (e.g., `https://api-gateway-xxxx.onrender.com`)
3. Add this to GitHub Secrets as `VITE_API_BASE_URL`

**2.5 Update CORS Settings**

1. In `api-gateway` service on Render
2. Add environment variable:
   - **Key:** `CORS_ALLOWED_ORIGINS`
   - **Value:** `https://your-netlify-site.netlify.app` (get from Step 3)
3. Save changes

**2.6 Wait for Services to Deploy**

All 9 services will build and deploy (5-10 minutes total). Monitor status in Render dashboard.

**Common Issues:**
- **Service keeps restarting:** Check logs, likely JWT_SECRET is missing
- **500 errors:** Database not connected, check DATABASE_URL in environment
- **Services sleeping:** Free tier sleeps after 15 min inactivity (normal)

---

### Step 3: Deploy Frontend to Netlify

**3.1 Create Netlify Account**
1. Go to https://netlify.com
2. Sign up with GitHub
3. Authorize Netlify to access repositories

**3.2 Create New Site**
1. Click **Add new site** → **Import an existing project**
2. Choose **GitHub**
3. Select repository: `nileshpatil8888/LensUp-Frontend`
4. Configure build settings:
   - **Branch to deploy:** `main`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Base directory:** (leave empty)

**3.3 Set Environment Variables**

Before deploying, add environment variable:

1. In site settings, go to **Site configuration** → **Environment variables**
2. Add variable:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://api-gateway-xxxx.onrender.com` (from Step 2.4)
3. Click **Deploy site**

**3.4 Get Netlify Site Details**

After deployment completes:

1. Go to **Site settings** → **General** → **Site details**
2. Copy **Site ID** (UUID format)
3. Add to GitHub Secrets as `NETLIFY_SITE_ID`
4. Copy **Site URL** (e.g., `https://lensup-frontend.netlify.app`)

**3.5 Update API Gateway CORS**

1. Go back to Render → `api-gateway` service
2. Update `CORS_ALLOWED_ORIGINS` environment variable:
   - **Value:** `https://your-netlify-site.netlify.app` (your actual Netlify URL)
3. Save (service will redeploy)

**3.6 Configure Custom Domain (Optional)**

1. In Netlify site settings, go to **Domain management**
2. Click **Add custom domain**
3. Follow instructions to add DNS records

---

### Step 4: Verify CI/CD Pipeline

**4.1 Check GitHub Actions**

1. Go to: https://github.com/nileshpatil8888/LensUp-Frontend/actions
2. You should see workflows running:
   - ✅ Backend CI/CD
   - ✅ Frontend CI/CD
3. Wait for them to complete

**4.2 Test Automatic Deployments**

Make a small change to test the pipeline:

```bash
# Edit README.md
git checkout -b test/ci-cd-pipeline
# Make a small change
echo "\n<!-- CI/CD Test -->" >> README.md
git add README.md
git commit -m "test: Verify CI/CD pipeline works"
git push origin test/ci-cd-pipeline
```

Then:
1. Create a Pull Request on GitHub
2. Verify **PR Checks** workflow runs
3. Merge the PR
4. Verify **Backend CI/CD** and **Frontend CI/CD** workflows run
5. Check Render and Netlify for automatic deployments

**4.3 Verify Services Are Running**

**Backend Health Checks:**

Open these URLs in browser (replace with your actual URLs):

```bash
# API Gateway
https://api-gateway-xxxx.onrender.com/actuator/health

# Auth Service
https://auth-service-xxxx.onrender.com/actuator/health

# User Profile Service
https://user-profile-service-xxxx.onrender.com/actuator/health

# Photographer Service
https://photographer-service-xxxx.onrender.com/actuator/health

# Booking Service
https://booking-service-xxxx.onrender.com/actuator/health

# Feed Service
https://feed-service-xxxx.onrender.com/actuator/health

# Reel Service
https://reel-service-xxxx.onrender.com/actuator/health

# Review Service
https://review-service-xxxx.onrender.com/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

**Frontend Check:**

Visit your Netlify URL: `https://your-site.netlify.app`

You should see the LensUp homepage load.

---

### Step 5: Set Up Branch Protection (Recommended)

Prevent direct pushes to main and enforce code reviews:

1. Go to GitHub repository: **Settings** → **Branches**
2. Click **Add branch protection rule**
3. **Branch name pattern:** `main`
4. Enable:
   - ☑ **Require a pull request before merging**
     - Required approving reviews: 1
   - ☑ **Require status checks to pass before merging**
     - Search and add:
       - `Backend CI/CD / build-and-test`
       - `Frontend CI/CD / build-and-lint`
       - `Frontend CI/CD / test-unit`
   - ☑ **Require conversation resolution before merging**
   - ☑ **Do not allow bypassing the above settings**
5. Click **Create**

---

## 🎯 Quick Setup Checklist

Copy this to track your progress:

```
[ ] Step 1: GitHub Secrets
    [ ] Add NETLIFY_AUTH_TOKEN
    [ ] Generate and add JWT_SECRET
    [ ] Add RENDER_API_KEY
    [ ] Add NETLIFY_SITE_ID (after Netlify setup)
    [ ] Add VITE_API_BASE_URL (after Render setup)

[ ] Step 2: Render.com Backend
    [ ] Create Render account
    [ ] Deploy Blueprint from render.yaml
    [ ] Set JWT_SECRET for all 9 services
    [ ] Copy API Gateway URL
    [ ] Wait for all services to deploy
    [ ] Update CORS_ALLOWED_ORIGINS

[ ] Step 3: Netlify Frontend
    [ ] Create Netlify account
    [ ] Import GitHub repository
    [ ] Set VITE_API_BASE_URL environment variable
    [ ] Deploy site
    [ ] Copy Site ID and add to GitHub Secrets
    [ ] Update API Gateway CORS with Netlify URL

[ ] Step 4: Verify CI/CD
    [ ] Check GitHub Actions workflows
    [ ] Test PR workflow
    [ ] Test automatic deployment
    [ ] Verify all backend services health checks
    [ ] Verify frontend loads correctly

[ ] Step 5: Branch Protection
    [ ] Enable branch protection for main
    [ ] Require PR reviews
    [ ] Require status checks
```

---

## 🐛 Troubleshooting

### GitHub Actions Failing

**Problem:** Workflows fail with "Secret not found"
**Solution:** Ensure all required secrets are added in GitHub Settings → Secrets and variables → Actions

**Problem:** Backend CI/CD fails during build
**Solution:** Check Gradle build in Local:
```bash
cd LensUp-Backend
./gradlew clean build -x test
```

**Problem:** Frontend CI/CD fails during build
**Solution:** Check npm build locally:
```bash
npm install
npm run build
```

### Render.com Issues

**Problem:** Services keep restarting
**Solution:** 
- Check logs in Render dashboard
- Verify JWT_SECRET is set for the service
- Verify DATABASE_URL is properly linked to PostgreSQL

**Problem:** 500 Internal Server Error
**Solution:**
- Check service logs for exceptions
- Verify database is running
- Check environment variables are set

**Problem:** Service is sleeping
**Solution:**
- This is normal on free tier (sleeps after 15 min inactivity)
- First request after sleep takes 30-60 seconds to wake up
- Consider using a cron job to ping services every 10 minutes (see DEPLOYMENT.md)

**Problem:** Database connection timeout
**Solution:**
- Free PostgreSQL database expires after 90 days
- Export data before expiry
- Create new database and update DATABASE_URL

### Netlify Issues

**Problem:** Site build fails
**Solution:**
- Check build logs in Netlify dashboard
- Verify `dist` directory is created during build
- Check `vite.config.ts` is correct

**Problem:** API calls fail (CORS errors)
**Solution:**
- Verify VITE_API_BASE_URL is set correctly
- Verify API Gateway CORS_ALLOWED_ORIGINS includes Netlify URL
- Check browser console for exact error

**Problem:** Environment variables not working
**Solution:**
- Environment variables must start with `VITE_` to be exposed to frontend
- Redeploy after adding/changing environment variables
- Clear site cache: Deploys → Trigger deploy → Clear cache and deploy site

---

## 📊 Monitoring & Maintenance

### Cost Monitoring

**Current Setup Cost: $0/month**

All services are on free tiers:
- ✅ GitHub Actions: 2,000 minutes/month (free for public repos)
- ✅ Render.com: 750 hours/month per service (free with cold starts)
- ✅ Netlify: 100GB bandwidth/month (free tier)
- ✅ PostgreSQL: 1GB storage, 90-day expiry (free tier)

**Stay within free limits:**
- Don't create more than 500 builds/month on Render
- Keep Netlify bandwidth under 100GB/month
- Keep GitHub Actions runtime under 2,000 minutes/month

### Database Backup

PostgreSQL free tier expires after 90 days. Before expiry:

```bash
# Export database (from local with PostgreSQL installed)
pg_dump -h oregon-postgres.render.com -U lensup_user -d lensup_db > backup.sql

# Or use Render's web console to export data
```

### Health Monitoring

Set up basic monitoring:

1. **UptimeRobot** (free): https://uptimerobot.com
   - Monitor Netlify site URL
   - Monitor API Gateway health endpoint
   - Get email alerts if down

2. **Render Dashboards**: Check service metrics weekly
   - CPU usage
   - Memory usage
   - Response times
   - Error rates

---

## 🚀 Next Steps After Setup

Once everything is working:

1. **Seed Database:**
   ```bash
   cd seed
   node seeder.mjs
   ```

2. **Create Test Users:**
   ```bash
   cd LensUp-Backend
   ./create-test-users.ps1
   ```

3. **Run E2E Tests:**
   ```bash
   npm run test:e2e
   ```

4. **Set Up Monitoring:**
   - Configure UptimeRobot
   - Set up error tracking (Sentry, LogRocket)
   - Configure analytics (Google Analytics, Plausible)

5. **Performance Optimization:**
   - Enable Netlify's image optimization
   - Configure CDN caching headers
   - Add service worker for offline support

6. **Security Hardening:**
   - Enable HTTPS (automatic on Netlify/Render)
   - Configure rate limiting
   - Set up DDoS protection (Cloudflare free tier)
   - Regular dependency updates via Dependabot

---

## 📞 Support & Resources

- **Render.com Docs:** https://render.com/docs
- **Netlify Docs:** https://docs.netlify.com
- **GitHub Actions Docs:** https://docs.github.com/en/actions
- **Project Documentation:**
  - [DEPLOYMENT.md](./DEPLOYMENT.md) - Complete deployment guide
  - [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
  - [GIT_WORKFLOW.md](./GIT_WORKFLOW.md) - Git workflow and conventions

---

**Good luck! 🎉**

Your CI/CD pipeline is now configured. Every push to `main` will automatically deploy to production!
