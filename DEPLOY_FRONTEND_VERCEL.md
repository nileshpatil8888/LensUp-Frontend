# 🚀 Deploy LensUp Frontend to Vercel

Complete guide to deploy your React + Vite frontend to Vercel's free tier.

**Why Vercel?**
- ⚡ **Faster builds** than most platforms
- 🎁 **6000 build minutes/month** (vs Netlify's 300)
- 🚀 **Automatic optimization** for performance
- 🔄 **Perfect GitHub integration**
- 💯 **100% free** for this project

---

## ✅ Pre-Deployment Checklist

Before deploying, ensure:
- ✅ All 8 backend services are deployed and live on Render
- ✅ API Gateway is configured with all service URLs
- ✅ Backend health checks pass: https://lensup-api-gateway.onrender.com/actuator/health
- ✅ Code is committed and pushed to GitHub

---

## 📋 Step-by-Step Deployment (5 Minutes)

### Step 1: Push Code to GitHub

Commit the Vercel configuration:

```bash
cd C:\MyGitRepos\LensUp-Frontend
git add vercel.json
git commit -m "feat: Add Vercel configuration"
git push origin main
```

---

### Step 2: Sign Up & Import Project

1. Go to **https://vercel.com/**
2. Click **"Sign Up"** → **Continue with GitHub** (easiest option)
3. Authorize Vercel to access your GitHub account
4. After login, click **"Add New..."** → **"Project"**

---

### Step 3: Import Repository

1. You'll see a list of your GitHub repositories
2. Find **`LensUp-Frontend`** (or your repo name)
3. Click **"Import"** next to it

---

### Step 4: Configure Project

Vercel will auto-detect Vite settings. Verify:

**Framework Preset:** `Vite`  
**Build Command:** `npm run build`  
**Output Directory:** `dist`  
**Install Command:** `npm install`  
**Root Directory:** `./` (leave as is)

---

### Step 5: Add Environment Variable ⚠️ **CRITICAL**

Before deploying, expand **"Environment Variables"**:

1. Click **"Add"**
2. Enter:
   - **Name:** `VITE_API_BASE_URL`
   - **Value:** `https://lensup-api-gateway.onrender.com`
   - **Environments:** Select all (Production, Preview, Development)
3. Click **"Add"**

---

### Step 6: Deploy! 🚀

1. Click **"Deploy"**
2. Wait 1-3 minutes (Vercel is fast! ⚡)
3. Watch the build progress

**Expected output:**
```
✓ Building...
✓ Compiled successfully
✓ Deployment ready
```

---

### Step 7: Celebrate! 🎉

You'll see:
```
🎊 Congratulations! Your project is live!
https://[project-name].vercel.app
```

**Example URLs Vercel might give you:**
- `https://lensup-frontend.vercel.app`
- `https://lensup-frontend-[hash].vercel.app`

---

## 🎯 Post-Deployment Configuration

### Change Project Settings (Optional)

1. Go to **Project Settings** → **General**
2. Change **Project Name** to `lensup-frontend`
3. Your URL becomes: `https://lensup-frontend.vercel.app`

---

### ⚠️ Update CORS in API Gateway (REQUIRED)

Your backend needs to allow requests from Vercel:

1. Go to **Render Dashboard** → **lensup-api-gateway** → **Environment**
2. Find or add `CORS_ALLOWED_ORIGINS`
3. Set value to your Vercel URL:
   ```
   https://lensup-frontend.vercel.app
   ```
   *Or if you have multiple:*
   ```
   https://lensup-frontend.vercel.app,https://lensup-frontend-git-main.vercel.app
   ```

4. Click **"Save Changes"** (API Gateway will auto-redeploy)

---

## 🧪 Test Your Deployment

### 1. Open Your Site
Visit: `https://[your-project].vercel.app`

### 2. Test Core Functionality
- ✅ Homepage loads
- ✅ Registration works
- ✅ Login works
- ✅ Check browser console (no CORS errors)
- ✅ API calls succeed

### 3. Verify API Connection
Open browser console and test:
```javascript
fetch('https://lensup-api-gateway.onrender.com/api/auth/health')
  .then(r => r.json())
  .then(console.log)
```

Expected: `{status: "UP"}`

---

## 🔄 Automatic Deployments

Vercel automatically redeploys on every push:

```bash
# Make changes to your code
git add .
git commit -m "feat: Update UI"
git push origin main

# Vercel builds and deploys in 1-3 minutes automatically! ⚡
```

**Bonus:** Every branch gets its own preview URL!

---

## 📊 Monitor & Manage

### View Deployments
1. Go to your Vercel dashboard
2. Click on your project
3. See **"Deployments"** tab - history of all deploys

### Check Logs
1. Click on any deployment
2. View **"Build Logs"** for detailed output
3. View **"Function Logs"** (if using serverless functions)

### Performance Analytics (Free!)
- Real User Monitoring
- Web Vitals tracking
- Performance insights
- All included in free tier! 📊

---

## 🎨 Vercel-Specific Features

### Preview Deployments
Every pull request gets its own URL:
- `https://lensup-frontend-git-[branch-name].vercel.app`
- Perfect for testing before merging!

### Environment Variables per Branch
You can have different API URLs for:
- **Production:** Main branch
- **Preview:** Pull request branches
- **Development:** Local development

### Instant Rollbacks
Made a mistake? Click **"Rollback"** on any previous deployment!

---

## 🐛 Troubleshooting

### Issue: CORS Errors in Console
**Symptom:** `Access to fetch at '...' has been blocked by CORS policy`

**Fix:**
1. Verify `CORS_ALLOWED_ORIGINS` in Render API Gateway
2. Include your exact Vercel URL (no trailing slash)
3. Restart API Gateway service

---

### Issue: 404 on Page Refresh
**Symptom:** `/photographer` shows 404 when refreshing page

**Fix:**
- Already fixed! The `vercel.json` rewrites handle this
- If still happens, verify `vercel.json` is committed to repo

---

### Issue: Blank Screen
**Symptom:** Site loads but shows nothing

**Steps to fix:**
1. Open DevTools → Console tab
2. Check for errors
3. Verify `VITE_API_BASE_URL` is set in Vercel project settings
4. Test backend: `curl https://lensup-api-gateway.onrender.com/actuator/health`

---

### Issue: Build Fails
**Symptom:** Deployment fails during build

**Common causes:**
1. **TypeScript errors:** Run `npm run build` locally first
2. **Missing dependencies:** Check `package.json`
3. **Node version:** Vercel uses Node 18 by default (should be fine)

**Fix:** Check build logs in Vercel dashboard for specific error

---

## 🎁 Bonus Vercel Features

### Free SSL Certificate
- ✅ Automatic HTTPS
- ✅ Auto-renewal
- ✅ No configuration needed

### Speed Insights
- View your site's performance
- See Core Web Vitals
- Identify slow pages

### Edge Functions (Advanced)
- Run code at the edge (close to users)
- Perfect for API routes if needed later

### Image Optimization
- Automatic image optimization
- WebP conversion
- Responsive images

---

## 📝 Environment Variables Reference

| Variable | Value | Purpose |
|----------|-------|---------|
| `VITE_API_BASE_URL` | `https://lensup-api-gateway.onrender.com` | Backend API endpoint |

---

## ✅ Success Checklist

After deployment:
- ✅ Site is live and accessible
- ✅ No console errors
- ✅ Login/registration works
- ✅ API calls succeed (no CORS errors)
- ✅ Client-side routing works (no 404s)
- ✅ Images and assets load
- ✅ HTTPS is working

---

## 🚀 What's Next?

Optional enhancements:
1. **Custom Domain:** Add `lensup.com` (requires domain purchase)
2. **Analytics:** Enable Vercel Analytics (free tier available)
3. **Branch Previews:** Create PR to see preview deployments
4. **Performance Monitoring:** Check Web Vitals in Vercel dashboard

---

## 🆚 Vercel vs Netlify - Quick Comparison

| Feature | Vercel | Netlify |
|---------|--------|---------|
| Build Speed | ⚡⚡⚡ Fastest | ⚡⚡ Fast |
| Build Minutes | 6000/month | 300/month |
| Auto-Deploy | ✅ Yes | ✅ Yes |
| Preview URLs | ✅ Every PR | ✅ Every PR |
| Analytics | ✅ Free tier | ✅ Free tier |
| Functions | ✅ Edge Functions | ✅ Serverless |
| Configuration | `vercel.json` | `netlify.toml` |

**TLDR:** Both are excellent! Vercel has more build minutes and faster deploys. 🏆

---

## 📞 Need Help?

If deployment fails or you see errors:
1. Check Vercel build logs
2. Verify environment variables are set correctly
3. Test `npm run build` locally
4. Ensure backend services are running on Render

**Share the error message if you need assistance!** 💬

---

## 🎯 Quick Commands Reference

```bash
# Local testing
npm run build          # Test production build
npm run preview        # Preview production build locally

# Git workflow
git add .
git commit -m "feat: Add new feature"
git push origin main   # Triggers automatic Vercel deployment

# Vercel CLI (optional - install with: npm i -g vercel)
vercel                 # Deploy to preview
vercel --prod          # Deploy to production
vercel env ls          # List environment variables
```

---

**You're all set! Deploy and let me know your Vercel URL!** 🚀
