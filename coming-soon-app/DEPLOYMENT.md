# Snapzera — Vercel Domain Setup & Deployment Guide

## Architecture Overview

```
snapzera.com         → Coming Soon app (this project)
www.snapzera.com     → 301 redirect → snapzera.com
app.snapzera.com     → Main React application
staging.snapzera.com → Main app staging (develop branch)
```

---

## 1. Deploy the Coming Soon App (New Vercel Project)

### Step 1: Create Vercel Project
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import the **same Git repo** (`LensUp-Frontend`)
3. **Root Directory**: set to `coming-soon-app`
4. **Framework Preset**: Next.js (auto-detected)
5. Click **Deploy**

### Step 2: Set Environment Variables
In Vercel Dashboard → Project Settings → Environment Variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_ENV` | `production` | Production |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `nilpatil319@gmail.com` | Production |
| `NEXT_PUBLIC_APP_URL` | `https://app.snapzera.com` | Production |

### Step 3: Assign Domain
1. Go to Project Settings → Domains
2. Add: `snapzera.com`
3. Add: `www.snapzera.com` (Vercel auto-configures the redirect via vercel.json)
4. Vercel will prompt for DNS updates — follow the instructions

---

## 2. Update the Existing App (Current Vercel Project)

### Step 1: Remove Root Domain
1. Go to the **existing** Vercel project → Settings → Domains
2. **Remove** `snapzera.com` and `www.snapzera.com`

> ⚠️ **Timing**: Do this immediately before Step 3 of section 1 above
> to minimize downtime. The sequence is:
> 1. Remove `snapzera.com` from old project
> 2. Add `snapzera.com` to Coming Soon project
> 3. Total gap: ~30 seconds

### Step 2: Add Subdomain
1. In the same project → Settings → Domains
2. Add: `app.snapzera.com`
3. Vercel will provide a CNAME record — add it to your DNS

### Step 3: Set Environment Variables
Ensure these are set in the existing project:

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_API_BASE_URL` | `https://api.snapzera.com` | Production |
| `VITE_MAINTENANCE_MODE` | `false` | Production |
| `VITE_ENABLE_LEAD_CAPTURE` | `false` | Production |

---

## 3. Staging Setup

### Step 1: Create Branch
```bash
git checkout -b develop
git push origin develop
```

### Step 2: Link Branch to Staging Domain
1. In the existing Vercel project → Settings → Domains
2. Add: `staging.snapzera.com`
3. Under **Git Branch**, set it to: `develop`

### Step 3: Set Staging Environment Variables
In Vercel → existing project → Environment Variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_API_BASE_URL` | `https://api-staging.snapzera.com` | Preview |
| `VITE_MAINTENANCE_MODE` | `false` | Preview |
| `VITE_ENABLE_LEAD_CAPTURE` | `true` | Preview |

---

## 4. DNS Configuration

Add these records in your domain registrar:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | `@` | `76.76.21.21` | 3600 |
| CNAME | `www` | `cname.vercel-dns.com` | 3600 |
| CNAME | `app` | `cname.vercel-dns.com` | 3600 |
| CNAME | `staging` | `cname.vercel-dns.com` | 3600 |

> The A record IP is Vercel's standard IP. Vercel may provide a
> different value — always use what Vercel shows in the dashboard.

---

## 5. Git Branch Strategy

```
main       → production deploy (both projects auto-deploy)
develop    → staging deploy (staging.snapzera.com)
feature/*  → local development only
```

### Workflow
1. Create feature branch from `develop`:
   ```bash
   git checkout develop
   git checkout -b feature/my-feature
   ```
2. Push to `develop` for staging preview:
   ```bash
   git checkout develop
   git merge feature/my-feature
   git push origin develop
   ```
3. Merge to `main` for production:
   ```bash
   git checkout main
   git merge develop
   git push origin main
   ```

### Auto-Deploy Behavior
| Push to | Coming Soon (snapzera.com) | Main App (app.snapzera.com) | Staging |
|---------|---------------------------|------------------------------|---------|
| `main` | ✅ Deploys | ✅ Deploys | — |
| `develop` | — | — | ✅ Deploys |
| `feature/*` | — | — | — |

---

## 6. Verification Checklist

After completing setup:

- [ ] `snapzera.com` → Shows Coming Soon page
- [ ] `www.snapzera.com` → Redirects to `snapzera.com`
- [ ] `app.snapzera.com` → Shows main application
- [ ] `staging.snapzera.com` → Shows staging version
- [ ] Submit early access form → Receives 201 response
- [ ] All HTTPS certificates active (Vercel auto-provisions)
- [ ] Security headers present (check via `curl -I https://snapzera.com`)

---

## 7. Rollback Plan

If anything goes wrong during domain migration:

1. **Re-add `snapzera.com`** to the existing app project in Vercel
2. **Remove it** from the Coming Soon project
3. DNS doesn't need to change (same Vercel DNS)
4. Propagation is near-instant since both projects are on Vercel
