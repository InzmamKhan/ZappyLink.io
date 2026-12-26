# ZappyLink.io

Modular URL shortener and DDoS rate limiter built with **React (Vite)**, **Spring Boot 3 (Java 17)**, **pure Caffeine** in-memory rate limiting, and **PostgreSQL / Supabase**.

## Architecture

```
ZappyLink.io/
├── .gitignore
├── backend/                     # Spring Boot 3 (Modular MVC + Caffeine Rate Limiter)
│   ├── Dockerfile               # Render deployment container
│   ├── pom.xml
│   └── src/main/java/io/zappylink/
│       ├── ratelimiter/         # Front-line DDoS limiter (pure Caffeine, 60 req/min/IP)
│       ├── model/               # JPA entities: Account, Link, EncodingTech
│       ├── repository/          # Spring Data JPA (parameterized / SQLi-safe)
│       ├── dto/                 # Validated request/response DTOs & ApiError
│       ├── security/            # JWT service & filter (BCrypt password hashing)
│       ├── config/              # CORS, SecurityFilterChain, GlobalExceptionHandler
│       ├── service/             # EncodingService (Base62/64/58/85), AccountService, LinkService
│       └── controller/          # HealthController, AuthController, LinkController, RedirectController
└── frontend/                    # React + Vite (Modular MVC + Swiss Modernism 2.0)
    ├── vercel.json              # Vercel SPA routing & security headers
    └── src/
        ├── styles/swiss.css     # Swiss Modernism 2.0 grid, palette & skeleton loaders
        ├── models/              # apiClient, authModel, linkModel
        ├── controllers/         # useHeartbeat, useAuth, useLinks
        └── views/               # components/ and pages/ (Auth, Home, AllLinks, Redirect)
```

## Key Features

- **Caffeine DDoS Rate Limiter**: Runs in front of all backend controllers at `60 req/min/IP` with `X-RateLimit-*` and `Retry-After` headers, returning structured `429 Too Many Requests` JSON responses.
- **Render Wake-Up Heartbeat**: Automatically sends an empty JSON `POST /api/heartbeat` on initial page load.
- **Authentication**:
  - Sign up generates a unique 7-character alphanumeric `acc_id` and hashes passwords with **BCrypt**.
  - Only `email` is unique; sign-in modal supports `NameOrMail` + `password` and issues stateless **JWT** tokens.
  - Logged-out users cannot create shortened links, but can resolve and follow any shortened link.
- **Shortening & Clean Redirects**:
  - Supports **Base62** (default), **Base64** (URL-safe), **Base58**, and **Base85**.
  - Encodes the database-generated numeric ID so short URLs remain compact.
  - Clean `/{code}` redirects (plus legacy `/?encodedurl={code}` and direct backend `/r/{code}`).
- **Swiss Modernism 2.0 UI**: Strict 12-column grid, flat `#000000` / `#FFFFFF` / `#F5F5F5` / `#DC2626` palette, hairline rules, skeleton loading states, WCAG AA contrast, and `prefers-reduced-motion` support.
- **Right Account Sidebar & All Links Page**: Fixed sliding drawer showing Account Name, Email, Top 5 most-used links, and a **Show all Links** archive page with search, encoding filter, copy, inline edit, and delete.

## Environment Variables (Add to `.env` / Hosting Dashboards)

### Backend (Render / Local `.env`)
- `DB_URL` — PostgreSQL JDBC URL (Supabase connection string)
- `DB_USERNAME` — Database username
- `DB_PASSWORD` — Database password
- `JWT_SECRET` — Strong random secret string (32+ chars)
- `CORS_ALLOWED_ORIGINS` — Comma-separated frontend origins (e.g., `https://your-app.vercel.app`)
- `SHORT_URL_BASE` — Public frontend origin (e.g., `https://your-app.vercel.app`)
- `RATE_LIMIT_RPM` — Requests per minute per IP (default: `60`)

### Frontend (Vercel / Local `.env`)
- `VITE_API_BASE_URL` — Deployed Spring Boot backend URL (e.g., `https://your-backend.onrender.com`)

## Local Development

```bash
# Backend (uses local H2 dev profile if Postgres is not yet configured)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Frontend
cd frontend
npm install
npm run dev
```
