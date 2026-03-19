# 🚀 LensUp CI/CD Quick Setup Checklist

## ✅ Prerequisites (All Done!)
- [x] JWT_SECRET generated: `eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d`
- [x] GitHub repository pushed to main
- [x] Setup wizard script created
- [x] Configuration file created

---

## 📋 Step-by-Step Checklist

### STEP 1: Render.com Setup (Backend)

- [ ] **1.1** Sign up at [Render.com](https://dashboard.render.com/register) with GitHub
- [ ] **1.2** Authorize Render to access your repositories
- [ ] **1.3** Create New Blueprint
  - Click "New" → "Blueprint"
  - Select repo: `nileshpatil8888/LensUp-Frontend`
  - Click "Apply"
- [ ] **1.4** Wait for deployment (5-10 minutes)
- [ ] **1.5** Set `JWT_SECRET` for **each** of 9 services:
  - [ ] auth-service
  - [ ] user-profile-service
  - [ ] photographer-service
  - [ ] booking-service
  - [ ] feed-service
  - [ ] reel-service
  - [ ] review-service
  - [ ] api-gateway
  - (PostgreSQL - no action needed)
- [ ] **1.6** Get RENDER_API_KEY from [API Keys](https://dashboard.render.com/u/settings#api-keys)
- [ ] **1.7** Copy API Gateway URL (e.g., `https://api-gateway-xxxx.onrender.com`)

---

### STEP 2: Netlify Setup (Frontend)

- [ ] **2.1** Sign up at [Netlify](https://app.netlify.com/signup) with GitHub
- [ ] **2.2** Click "Add new site" → "Import an existing project"
- [ ] **2.3** Select GitHub → `nileshpatil8888/LensUp-Frontend`
- [ ] **2.4** Configure build settings:
  - Branch: `main`
  - Build command: `npm run build`
  - Publish directory: `dist`
- [ ] **2.5** Add environment variable before deploying:
  - Key: `VITE_API_BASE_URL`
  - Value: (Your API Gateway URL from Step 1.7)
- [ ] **2.6** Click "Deploy site"
- [ ] **2.7** Get NETLIFY_AUTH_TOKEN from [Personal Access Tokens](https://app.netlify.com/user/applications#personal-access-tokens)
- [ ] **2.8** Copy NETLIFY_SITE_ID from Site Settings → Site details
- [ ] **2.9** Copy NETLIFY_SITE_URL (your deployed site URL)

---

### STEP 3: Update CORS

- [ ] **3.1** In Render Dashboard, open `api-gateway` service
- [ ] **3.2** Click "Environment" tab
- [ ] **3.3** Add environment variable:
  - Key: `CORS_ALLOWED_ORIGINS`
  - Value: (Your Netlify Site URL from Step 2.9)
- [ ] **3.4** Click "Save Changes"

---

### STEP 4: GitHub Secrets

- [ ] **4.1** Go to [GitHub Secrets](https://github.com/nileshpatil8888/LensUp-Frontend/settings/secrets/actions)
- [ ] **4.2** Add these 5 secrets:
  - [ ] `JWT_SECRET` = `eb70c16ea9eb7c4e1980d4ecd45f929d6bae32a04d1bb725793ae0ab4cf96d3d`
  - [ ] `RENDER_API_KEY` = (from Step 1.6)
  - [ ] `NETLIFY_AUTH_TOKEN` = (from Step 2.7)
  - [ ] `NETLIFY_SITE_ID` = (from Step 2.8)
  - [ ] `VITE_API_BASE_URL` = (from Step 1.7)

---

### STEP 5: Verify Everything Works

- [ ] **5.1** Check backend health: `https://api-gateway-xxxx.onrender.com/actuator/health`
  - Should return: `{"status":"UP"}`
- [ ] **5.2** Check all 8 service health endpoints
- [ ] **5.3** Open your Netlify site and verify it loads
- [ ] **5.4** Test login/signup functionality
- [ ] **5.5** Check [GitHub Actions](https://github.com/nileshpatil8888/LensUp-Frontend/actions)
  - Should see green checkmarks
- [ ] **5.6** Make a test commit to verify auto-deployment

---

## 🎯 Quick Links

| Service | URL |
|---------|-----|
| GitHub Repository | https://github.com/nileshpatil8888/LensUp-Frontend |
| GitHub Actions | https://github.com/nileshpatil8888/LensUp-Frontend/actions |
| GitHub Secrets | https://github.com/nileshpatil8888/LensUp-Frontend/settings/secrets/actions |
| Render Dashboard | https://dashboard.render.com |
| Render API Keys | https://dashboard.render.com/u/settings#api-keys |
| Netlify Dashboard | https://app.netlify.com |
| Netlify Tokens | https://app.netlify.com/user/applications#personal-access-tokens |

---

## 📝 Save Your Values Here

**Render.com:**
- API Gateway URL: `_________________________________`
- Render API Key: `_________________________________`

**Netlify:**
- Site URL: `_________________________________`
- Site ID: `_________________________________`
- Auth Token: `_________________________________`

**GitHub Verification:**
- All 5 secrets added: ☐ Yes ☐ No
- Workflows passing: ☐ Yes ☐ No

---

## 💡 Tips

- **Render Free Tier**: Services sleep after 15 min inactivity (first request takes 30-60s)
- **Database Expiry**: PostgreSQL expires after 90 days - export data before then
- **Cold Starts**: Normal on free tier - consider upgrading if needed
- **Check Logs**: All services have logs in their dashboards for debugging

---

## ✨ You're All Set!

Once all boxes are checked above, your CI/CD pipeline is fully operational!

Every push to `main` will automatically deploy to production. 🚀
