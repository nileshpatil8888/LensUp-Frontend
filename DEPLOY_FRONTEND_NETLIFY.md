# 🚀 Deploy LensUp Frontend to Netlify

Complete guide to deploy your React + Vite frontend to Netlify's free tier.

---

## ✅ Pre-Deployment Checklist

Before deploying, ensure:
- ✅ All 8 backend services are deployed and live on Render
- ✅ API Gateway is configured with all service URLs
- ✅ Backend health checks pass: https://lensup-api-gateway.onrender.com/actuator/health
- ✅ Code is committed and pushed to GitHub

---

## 📋 Step-by-Step Deployment

### Step 1: Push Code to GitHub

If you haven't already, push the frontend code including the new `netlify.toml`:

```bash
cd C:\MyGitRepos\LensUp-Frontend
git status
git add netlify.toml
git commit -m "feat: Add Netlify configuration"
git push origin main
```

---

### Step 2: Create Netlify Account & Connect

1. Go to **https://www.netlify.com/**
2. Click **"Sign Up"** (use GitHub to sign up for easier integration)
3. After login, click **"Add new site"** → **"Import an existing project"**

---

### Step 3: Connect GitHub Repository

1. Click **"Connect to Git provider"** → **"GitHub"**
2. Authorize Netlify to access your GitHub
3. Search for your repository: `LensUp-Frontend` (or the actual repo name)
4. Click on the repository

---

### Step 4: Configure Build Settings

Netlify should auto-detect Vite configuration. Verify these settings:

**Basic build settings:**
- **Branch to deploy:** `main`
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Base directory:** (leave empty)

---

### Step 5: Add Environment Variable

**CRITICAL:** Add the API Gateway URL as an environment variable.

1. Scroll down to **"Environment variables"** section
2. Click **"Add environment variables"**
3. Add:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://lensup-api-gateway.onrender.com`
4. Click **"Add"**

---

### Step 6: Deploy!

1. Click **"Deploy [your-site-name]"**
2. Wait 2-5 minutes for build to complete
3. Watch the build logs for any errors

**Expected build output:**
```
Building for production...
✓ built in 15-30 seconds
✓ [number] modules transformed
```

---

### Step 7: Get Your Site URL

Once deployed, you'll see:
```
🎉 Site is live at: https://[random-name].netlify.app
```

**Optional:** Change the site name:
1. Go to **Site settings** → **General** → **Site details**
2. Click **"Change site name"**
3. Enter: `lensup` (if available) or `lensup-frontend`
4. Your new URL: `https://lensup.netlify.app`

---

## ✅ Post-Deployment Configuration

### Update CORS in API Gateway

Your API Gateway needs to allow requests from your Netlify frontend:

1. Go to **Render Dashboard** → **lensup-api-gateway** → **Environment**
2. Find `CORS_ALLOWED_ORIGINS` (or add it if missing)
3. Update the value to:
   ```
   https://lensup.netlify.app,https://lensup-frontend.netlify.app
   ```
   *(Use your actual Netlify URL)*

4. Click **"Save Changes"** (API Gateway will redeploy)

---

## 🧪 Test Your Deployment

### 1. Access Your Site
Open: `https://[your-site].netlify.app`

### 2. Test Registration/Login
1. Go to Sign Up page
2. Register a new user
3. Verify you receive JWT token
4. Check browser DevTools → Network tab for API calls

### 3. Test API Connection
Open browser console and run:
```javascript
fetch('https://lensup-api-gateway.onrender.com/api/auth/health')
  .then(r => r.json())
  .then(console.log)
```

Expected: `{status: "UP"}`

---

## 🔄 Automatic Deployments

Netlify automatically redeploys when you push to `main` branch:

```bash
# Make changes
git add .
git commit -m "feat: Update homepage"
git push origin main

# Netlify will automatically build and deploy in 2-5 minutes
```

---

## 📊 Monitor Deployment

### Check Build Logs
1. Go to Netlify dashboard
2. Click **"Deploys"** tab
3. Click on latest deploy
4. View **"Deploy log"** for details

### Common Build Errors & Fixes

**Error: "Command not found: npm"**
- Solution: Already fixed with NODE_VERSION in netlify.toml

**Error: "Failed to compile"**
- Solution: Check build logs for TypeScript/ESLint errors
- Run locally: `npm run build` to test

**Error: "Page shows blank screen"**
- Solution: Check browser console for errors
- Verify VITE_API_BASE_URL is set correctly
- Check if SPA redirect rule is working (netlify.toml)

---

## 🎯 Success Checklist

After deployment, verify:
- ✅ Site loads without errors
- ✅ Static assets (images, CSS) load correctly
- ✅ Login/registration works
- ✅ API calls to backend succeed
- ✅ JWT authentication flows properly
- ✅ Client-side routing works (no 404s)
- ✅ Browser console has no CORS errors

---

## 📝 Environment Variable Reference

| Variable | Value | Purpose |
|----------|-------|---------|
| `VITE_API_BASE_URL` | `https://lensup-api-gateway.onrender.com` | Backend API Gateway URL |

---

## 🔧 Troubleshooting

### Issue: CORS Errors
**Symptom:** Browser console shows: `Access to fetch has been blocked by CORS policy`

**Solution:**
1. Verify `CORS_ALLOWED_ORIGINS` in API Gateway includes your Netlify URL
2. Make sure URL has no trailing slash
3. Restart API Gateway after changing environment variables

### Issue: 404 on Page Refresh
**Symptom:** Direct navigation to `/photographer` returns 404

**Solution:**
- Already fixed with `netlify.toml` redirect rule
- If still occurs, verify `netlify.toml` is in root directory

### Issue: Blank White Screen
**Symptom:** Site loads but shows blank page

**Solution:**
1. Open browser DevTools → Console
2. Check for JavaScript errors
3. Verify `VITE_API_BASE_URL` environment variable is set
4. Test API endpoint manually: `curl https://lensup-api-gateway.onrender.com/actuator/health`

---

## 🚀 What's Next?

After successful deployment:
1. ✅ Add SSL certificate (Netlify provides free Let's Encrypt SSL)
2. ✅ Set up custom domain (optional)
3. ✅ Configure GitHub Secrets for CI/CD workflows
4. ✅ Enable branch previews for pull requests
5. ✅ Set up monitoring and analytics

---

## 📞 Need Help?

If deployment fails:
1. Check Netlify deploy logs
2. Run `npm run build` locally to verify it works
3. Verify all environment variables are set
4. Check backend services are still running on Render

**Share the deploy log if you need assistance!**
