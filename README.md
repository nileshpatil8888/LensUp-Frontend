# Snapzera — Photography Marketplace Platform

> **Live Site:** [https://snapzera.com](https://snapzera.com) &nbsp;|&nbsp; **API Gateway (local):** `http://localhost:8089`

---

## What Is Snapzera?

Snapzera is a **full-stack photography marketplace** that connects professional photographers with clients who need photography services — whether that's a wedding, a corporate event, a pre-wedding shoot, a fashion session, or everyday lifestyle photography.

Think of it as the intersection of a **freelance marketplace** (like Fiverr) and an **Instagram-style social platform** — but built specifically for the photography industry. Photographers showcase their work, set their availability and pricing, and get booked. Clients discover photographers, browse portfolios and reviews, and book them — all without leaving the platform.

---

## The Problem We're Solving

Booking a photographer today is fragmented and frustrating:

- You search on Google, find a random Instagram page or a generic classifieds site
- You WhatsApp back and forth to check availability and price
- You send payment via UPI with no formal record
- There's no review system, no portfolio standard, no protection for either party

**Snapzera solves this** by being the single place where:

1. Photographers build a verified, structured profile — portfolio, categories, pricing, availability calendar, and reviews — all in one place
2. Clients search with real filters — location, category, price range, rating — and book directly
3. Bookings are tracked end-to-end — from initial request through payment confirmation to post-session review
4. Social discovery happens organically — photographers post reels and feed content; clients follow and engage, turning discovery into a natural experience rather than a cold Google search

---

## Who Uses It

| Role | What They Do |
|------|-------------|
| **Client** | Browse photographers by location/category/price, view portfolios, initiate bookings, pay via UPI, leave reviews, follow photographers, engage with content |
| **Photographer** | Build profile and portfolio, set availability calendar and pricing, receive and manage booking requests, post photos/reels to attract clients, track earnings |
| **Admin** | Manage platform users, moderate content, oversee payments and disputes |

---

## The Full Concept

### Discovery
Clients search for photographers using filters: city, state, photography category (Wedding, Portrait, Fashion, Corporate, etc.), price range, and minimum rating. Every photographer has a public profile showing their portfolio, specializations, verified status, ratings breakdown, and all client reviews.

### Booking Flow
```
Client finds photographer
  → Creates booking request (event date, location, service type, requirements)
    → Initiates UPI payment (30-minute payment window)
      → Photographer receives notification and accepts or rejects
        → If accepted: booking is confirmed
          → Post-session: client leaves a star rating and written review
            → Booking marked complete
```

Bookings follow a formal status lifecycle: `PENDING → CONFIRMED / REJECTED → COMPLETED / CANCELLED`. Both parties have a full booking history and cancellations track refund state.

### Social Layer
Photographers create posts and reels that appear in a content feed. Any user can like, comment, share, or bookmark. Following a photographer keeps their content in your feed. This social layer drives organic discovery — a great reel can bring in bookings without any ad spend.

### Reviews & Trust
After a completed booking, the client leaves a 1–5 star rating with a written review. Photographer profiles show an aggregated rating with a star-level breakdown. This builds credibility over time and helps clients make informed decisions.

---

## What's Implemented

### Authentication & Security
- JWT-based centralized auth with role-based access control (RBAC)
- UUID user IDs shared across all microservices
- Protected frontend routes enforced per role
- Shared `common-security` Gradle library used by all backend services — auth logic written once

### User Profiles
- Registration, login, logout
- Profile editing (bio, avatar, location, specializations)
- Portfolio links for photographers
- Follow / unfollow system with follower and following counts
- Profile completion scoring

### Photographer Profiles
- Categories: Wedding, Pre-Wedding, Portrait, Fashion, Corporate, Food, Product, Lifestyle, Sangeet, Haldi, Mehendi
- Pricing (starting price and maximum price)
- Availability calendar with time-slot management
- Verification badge
- Portfolio item management
- Rating aggregation from all reviews

### Booking System
- Full booking lifecycle (create → payment → confirm/reject → complete/cancel)
- UPI payment integration with QR code generation and 30-minute payment window
- Client-to-photographer message/requirements field
- Photographer notes per booking
- Cancellation tracking with refund status
- Booking history views for both clients and photographers

### Social Features
- Feed posts (photographer-only creation; all users can engage)
- Reels / short-form video (photographer-only upload)
- Likes, comments, shares on posts and reels
- Bookmarks / saves
- View count tracking for reels
- Engagement metrics per piece of content

### Reviews & Ratings
- 1–5 star ratings linked to completed bookings
- Written review comments
- Star-level distribution breakdown on photographer profiles
- Aggregated average rating

### Messaging
- Direct messaging between clients and photographers
- WebSocket-backed real-time notifications
- Message history

### Search & Discovery
- Photographer search
- Filters: city, state, category, price range, rating
- Paginated results

---

## Technical Architecture

Snapzera is a **microservices platform**. The backend is split into 8 independent Spring Boot services all accessible through a single API Gateway. The frontend is a React SPA that talks only to the gateway.

### Frontend Stack

| Technology | Purpose |
|-----------|---------|
| React 18 + TypeScript | Core UI framework |
| Vite 6 | Build tool and dev server |
| Tailwind CSS + shadcn/ui | Styling and component library |
| TanStack Query (React Query) | Server state and caching |
| React Router 6 | Client-side routing |
| React Hook Form + Zod | Forms and schema validation |
| Axios | HTTP requests with JWT interceptors |
| STOMP / SockJS | WebSocket messaging |
| Framer Motion | Animations |
| Recharts | Data visualization |
| Playwright + Vitest | E2E and unit testing |
| Netlify | Hosting (free tier) |

### Backend Services

| Service | Port | Responsibility |
|---------|------|---------------|
| API Gateway | 8089 | Single entry point, routing, CORS |
| Auth Service | 8081 | Registration, login, JWT issuance |
| User Profile Service | 8082 | Profiles, portfolios, follow system |
| Booking Service | 8083 | Booking lifecycle, cancellations, refunds |
| Feed Service | 8084 | Posts, likes, comments, shares |
| Reel Service | 8085 | Videos, engagement, view tracking |
| Photographer Service | 8087 | Categories, pricing, availability calendar |
| Review Service | 8088 | Reviews, ratings, aggregation |

**Java 17 · Spring Boot 2.7 · Spring Cloud Gateway · PostgreSQL 15 · Docker Compose · Gradle**

### Infrastructure

```
Browser
  │
  ▼
Netlify CDN  (React SPA)
  │
  ▼
API Gateway :8089
  │
  ├── Auth Service        :8081
  ├── User Profile        :8082
  ├── Booking Service     :8083
  ├── Feed Service        :8084
  ├── Reel Service        :8085
  ├── Photographer        :8087
  └── Review Service      :8088
            │
      PostgreSQL 15
       (Docker)
```

### Additional Projects in This Repo

| Project | Tech | Purpose |
|---------|------|---------|
| `coming-soon-app/` | Next.js 15 + Vercel | Marketing landing page at snapzera.com for pre-launch lead capture |
| `lead-service/` | Node.js + Express + PostgreSQL | Email capture service for early-access signups |

---

## Running Locally

### Prerequisites
- Node.js 18+
- Docker Desktop (for the full backend stack)
- Java 17 (only if running backend services outside Docker)

### Start the Frontend
```bash
npm install
npm run dev
# → http://localhost:5173
```

### Start the Full Backend Stack
```powershell
# Windows
.\start-all-services.ps1
```
```bash
# Linux / macOS
./start-all-services.sh
```

This starts PostgreSQL 15 and all 8 Spring Boot services via Docker Compose. The API Gateway is at `http://localhost:8089`.

### Environment Variables
Create a `.env.local` file:
```env
VITE_API_BASE_URL=http://localhost:8089
VITE_LEAD_SERVICE_URL=http://localhost:3001
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 5173) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run test:e2e:ui` | Open Playwright interactive UI |

---

## Project Status

The platform has completed **Phase 2.8** of development. The core marketplace loop is fully functional:

- [x] Photographer and client accounts with RBAC
- [x] Full booking lifecycle with UPI payment
- [x] Social feed and reels with engagement (likes, comments, shares, saves)
- [x] Reviews and ratings system
- [x] Search and discovery with filters
- [x] Follow system and personalized feed
- [x] Direct messaging with WebSocket
- [x] Admin dashboard
- [x] CI/CD pipeline via GitHub Actions
- [x] Production deployment at snapzera.com

---

## Cost

The entire platform runs on **$0/month**:

| Service | Provider | Free Tier |
|---------|----------|-----------|
| Frontend hosting | Netlify | 100 GB bandwidth, automated deploys |
| CI/CD | GitHub Actions | 2,000 min/month |
| Marketing site | Vercel | Hobby tier |
| Backend (local/dev) | Docker Compose | Self-hosted |

---
