# LensUp - Photography Marketplace Platform

> **Snapzera** rebrand as **LensUp** - A modern full-stack photography marketplace connecting clients with professional photographers.

[![Backend CI/CD](https://github.com/your-username/LensUp-Frontend/actions/workflows/backend-ci-cd.yml/badge.svg)](https://github.com/your-username/LensUp-Frontend/actions/workflows/backend-ci-cd.yml)
[![Frontend CI/CD](https://github.com/your-username/LensUp-Frontend/actions/workflows/frontend-ci-cd.yml/badge.svg)](https://github.com/your-username/LensUp-Frontend/actions/workflows/frontend-ci-cd.yml)
[![PR Checks](https://github.com/your-username/LensUp-Frontend/actions/workflows/pr-checks.yml/badge.svg)](https://github.com/your-username/LensUp-Frontend/actions/workflows/pr-checks.yml)

**Live Demo:** [https://your-app.netlify.app](https://your-app.netlify.app) (Update with your Netlify URL)  
**API Status:** [http://localhost:8089)

---

## 🚀 Features

- 🔐 **Secure Authentication** - JWT-based auth with role-based access control
- 📸 **Photographer Profiles** - Showcase portfolios, availability, and reviews
- 📅 **Smart Booking System** - Real-time availability and booking management
- 🎬 **Reels & Feed** - Social media-style content discovery
- ⭐ **Reviews & Ratings** - Client feedback and photographer ratings
- 💳 **Payment Integration** - Secure payment processing
- 📱 **Responsive Design** - Mobile-first UI with Tailwind CSS

---

## 🏗 Architecture

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite 6
- **UI Library:** shadcn/ui (Radix UI) + Tailwind CSS
- **State Management:** TanStack Query (React Query)
- **Routing:** React Router 6
- **Forms:** React Hook Form + Zod validation
- **Hosting:** Netlify (FREE tier)

### Backend
- **Microservices:** 8 Spring Boot services + API Gateway
- **Language:** Java 17
- **Framework:** Spring Boot 2.7.18 + Spring Cloud Gateway
- **Database:** PostgreSQL 15
- **Security:** Spring Security + JWT
- **Hosting:** Docker Compose (local)

### CI/CD
- **Pipeline:** GitHub Actions
- **Testing:** JUnit (backend), Vitest + Playwright (frontend)
- **Deployment:** Automated on push to `main` branch

**Architecture Diagram:**
```
┌─────────────┐
│   Netlify   │ Frontend (React + Vite)
│   (CDN)     │
└──────┬──────┘
       │
       ↓
┌──────────────────────────────────────────┐
│   Docker Compose - Monolith (Port 8089)  │
└──────┬───────────────────────────────────┘
       │
       ├──→ Auth Service
       ├──→ User Profile Service
       ├──→ Booking Service
       ├──→ Feed Service
       ├──→ Reel Service
       ├──→ Photographer Service
       └──→ Review Service
              │
              ↓
       ┌─────────────┐
       │ PostgreSQL  │
       │  (Docker)   │
       └─────────────┘
```

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Java** 17+
- **PostgreSQL** 15+ (for local development)
- **Git**

---

## 🛠 Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/your-username/LensUp-Frontend.git
cd LensUp-Frontend
```

### 2. Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### 3. Backend Setup

```bash
cd LensUp-Backend

# Copy environment variables
cp .env.example .env
# Edit .env with your local database credentials

# Build all services
./gradlew build

# Run services individually
./gradlew :auth-service:bootRun
./gradlew :user-profile-service:bootRun
./gradlew :photographer-service:bootRun
./gradlew :booking-service:bootRun
./gradlew :feed-service:bootRun
./gradlew :reel-service:bootRun
./gradlew :review-service:bootRun
./gradlew :api-gateway:bootRun
```

Or use the provided startup script (**Windows PowerShell**):
```powershell
cd LensUp-Backend
.\start-services-clean.ps1
```

API Gateway will be available at: `http://localhost:8089`

---

## 📜 Scripts

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 5173) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run test:e2e:headed` | Run E2E tests with visible browser |
| `npm run test:e2e:ui` | Open Playwright UI mode |

### Backend

| Command | Description |
|---------|-------------|
| `./gradlew build` | Build all services |
| `./gradlew test` | Run all tests |
| `./gradlew :service-name:bootRun` | Run specific service |
| `./gradlew clean build -x test` | Clean build (skip tests) |

---

## 🚀 Deployment

**Complete deployment guide:** [DEPLOYMENT.md](DEPLOYMENT.md)

### Quick Deploy

1. **Backend (Docker Compose):**
   - Install Docker Desktop
   - Run `docker compose up --build` in `LensUp-Backend/`
   - API available at `http://localhost:8089`
   - **Cost: $0** (runs locally)

2. **Frontend (Netlify):**
   - Connect GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `dist`
   - Configure `VITE_API_BASE_URL` environment variable
   - **Cost: $0/month** (free tier)

3. **Auto-Deploy:**
   - Push to `main` branch → Automatic deployment
   - GitHub Actions handles CI/CD pipeline

**Total Monthly Cost: $0** 🎉

---

## 🧪 Testing

### Unit Tests (Vitest)
```bash
npm run test
```

### E2E Tests (Playwright)
```bash
# Ensure backend is running
npm run test:e2e
```

### Backend Tests (JUnit)
```bash
cd LensUp-Backend
./gradlew test
```

---

## 🔧 Configuration

### Environment Variables

**Frontend (`.env`):**
```env
VITE_API_BASE_URL=http://localhost:8089
```

**Backend (`LensUp-Backend/.env`):**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/Lensup
JWT_SECRET=your-64-char-secret-key
# See .env.example for full configuration
```

---

## 📁 Project Structure

```
LensUp-Frontend/
├── src/                      # Frontend source code
│   ├── components/          # React components (shadcn/ui)
│   ├── pages/              # Page components
│   ├── services/           # API service layer
│   ├── hooks/              # Custom React hooks
│   ├── contexts/           # React contexts
│   ├── types/              # TypeScript types
│   └── lib/                # Utilities and helpers
├── LensUp-Backend/          # Backend microservices
│   ├── auth-service/       # Authentication & JWT
│   ├── user-profile-service/
│   ├── photographer-service/
│   ├── booking-service/
│   ├── feed-service/
│   ├── reel-service/
│   ├── review-service/
│   ├── api-gateway/        # Main entry point
│   └── common-security/    # Shared security module
├── e2e/                     # Playwright E2E tests
├── .github/workflows/       # CI/CD pipelines
├── docker-compose.yml      # Backend infrastructure (Docker)
└── Dockerfile              # Monolith server build
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

All PRs are automatically validated by GitHub Actions (build, lint, tests).

---

## 📝 License

This project is licensed under the MIT License.

---

## 🔗 Links

- **Live Application**: [https://your-app.netlify.app](https://your-app.netlify.app)
- **API Documentation**: [Swagger UI](http://localhost:8089) (if configured)
- **Deployment Guide**: [DEPLOYMENT.md](DEPLOYMENT.md)
- **Issue Tracker**: [GitHub Issues](https://github.com/your-username/LensUp-Frontend/issues)

---

## 📞 Support

For issues, questions, or contributions, please open a GitHub issue or contact the development team.

---

**Built with ❤️ using 100% FREE infrastructure** (Docker Compose + Netlify + GitHub Actions)
