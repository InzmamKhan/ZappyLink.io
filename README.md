# ZappyLink.io

> **Precision URL shortener with multi-base encoding and an edge-level in-memory DDoS rate limiter.**

[![Live App](https://img.shields.io/badge/Live%20App-zappylink.vercel.app-000000?style=flat-square)](https://zappylink.vercel.app/)
[![GitHub](https://img.shields.io/badge/Source-GitHub-181717?style=flat-square&logo=github)](https://github.com/InzmamKhan/ZappyLink.io)
[![Backend](https://img.shields.io/badge/Spring%20Boot-3.3.5-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Frontend](https://img.shields.io/badge/React-18%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)

- **Live App:** https://zappylink.vercel.app/
- **Repository:** https://github.com/InzmamKhan/ZappyLink.io
- **Demo Video:** _[Add demo video URL here — e.g., Loom / YouTube]_

![ZappyLink.io Hero Screenshot](docs/hero-screenshot.png)
<!-- Replace `docs/hero-screenshot.png` with your actual screenshot or animated GIF path/URL -->

---

## The Problem & Solution

**The Problem:**
Long URLs with nested paths and tracking parameters break formatting in chats, emails, and printed media. On the other hand, naive DIY URL shorteners suffer from three common failure modes:
1. **Hash collisions & bloated codes:** Hashing the URL directly produces long codes or requires unpredictable collision handling.
2. **Abuse & DDoS vulnerability:** Unprotected redirect and link-creation endpoints can be flooded, exhausting free-tier database pools and crashing the service.
3. **Lost click accuracy under concurrency:** Read-modify-write click tracking (`count = link.getCount() + 1`) drops increments when multiple users open a link simultaneously.

**The Solution:**
ZappyLink.io solves these issues with a modular full-stack architecture:
- **Deterministic ID-based multi-base encoding:** Encodes the database-generated numeric primary key (with an offset of `62⁴ = 14,776,336`) into compact, URL-safe **Base62**, **Base64**, **Base58**, or **Base85** codes.
- **Front-line Caffeine DDoS protection:** A servlet filter executes *before* Spring Security and controllers, capping traffic at `60 req/min/IP` in memory with zero database overhead.
- **Atomic click tracking:** Click increments run as a single parameterized JPQL `UPDATE` query directly in PostgreSQL, preventing lost updates.

---

## Key Features & User Flows

- **Front-Line Rate Limiting:** Every API request (except `OPTIONS` CORS preflight) is checked against a per-IP in-memory Caffeine limiter. Responses expose `X-RateLimit-Limit` and `X-RateLimit-Remaining`; throttled callers receive HTTP `429 Too Many Requests` with `Retry-After` and structured `ApiError` JSON.
- **Wake-Up Heartbeat for Serverless Hosting:** On initial mount, the React SPA fires a non-blocking `POST /api/heartbeat` request to wake the containerized backend from Render free-tier sleep, surfacing live status (`warming` / `online` / `offline`).
- **Account Lifecycle & Validation:**
  - **Sign Up:** Enforces strict DTO validation (alphabetic name, unique lowercased email, 8–72 char alphanumeric password), generates a unique 7-character alphanumeric `acc_id` via `SecureRandom`, and hashes passwords with **BCrypt**.
  - **Sign In:** Accepts either unique email or full name (`nameOrMail`) + password and issues a stateless HMAC-SHA256 **JWT** (24-hour default TTL).
  - **Access Control:** Only authenticated users can create, edit, or delete links. Anyone (logged-in or logged-out) can resolve and follow shortened URLs.
- **Multi-Base URL Shortening:**
  - Auto-normalizes missing schemes to `https://` and rejects non-`http`/`https` schemes or malformed hosts.
  - Supports **Base62** (default), **Base64** (URL-safe `_-`), **Base58** (omits ambiguous `0`, `O`, `I`, `l`), and **Base85** (custom URL-path-safe 85-character alphabet).
- **Clean Redirects & Legacy Compatibility:**
  - SPA clean path: `/{code}` resolves via `/api/redirect/{code}` and redirects using `window.location.replace(...)`.
  - Direct backend HTTP 302: `/r/{code}` issues a native `302 Found` redirect.
  - Legacy query fallback: `/?encodedurl={code}` automatically reroutes to `/{code}`.
- **Account Drawer & Link Archive:**
  - Sliding right sidebar displays account details and the **Top 5** most-clicked links.
  - Full `/links` archive page provides debounced (`180ms`) search by original URL or short code, encoding filter (`ALL`, `Base62`, `Base64`, `Base58`, `Base85`), one-click copy, inline edit (including re-encoding to a different base), and delete.
- **Swiss Modernism 2.0 UI:** Strict grid layout, flat high-contrast palette, hairline dividers, skeleton loading states, and accessible alert banners.

---

## Tech Stack & Engineering Justification

| Layer | Technology | Why It Was Chosen Over Alternatives |
| :--- | :--- | :--- |
| **Frontend** | **React 18 + Vite** | Fast HMR, lightweight SPA bundle, and clean separation into MVC folders (`models/`, `controllers/`, `views/`). Chosen over Next.js since SEO/SSR is unnecessary for an authenticated utility app. |
| **Routing** | **React Router DOM v6** | Handles clean client-side `/{code}`, `/links`, and `/auth` routes seamlessly with Vercel SPA rewrites (`vercel.json`). |
| **Backend** | **Spring Boot 3.3.5 (Java 17)** | Strong static typing, built-in Bean Validation, mature Spring Security filter chain, and predictable containerized memory footprint. |
| **Rate Limiter** | **Caffeine 3.1.8 (In-Memory)** | Sub-millisecond lock-free `AtomicInteger` counters with automatic `expireAfterWrite` eviction and bounded size (`50,000` IPs). Chosen over Redis to avoid external network hops and extra free-tier infrastructure cost. |
| **Auth** | **Spring Security + JJWT 0.12.6 + BCrypt** | Stateless JWT auth works cleanly across separate Vercel (frontend) and Render (backend) origins without server-side session storage. |
| **Database** | **PostgreSQL (Supabase) + Spring Data JPA** | Relational integrity with unique constraints on `email` and `encoded_link`, lazy-loaded relations, and parameterized JPQL queries to eliminate SQL injection. Includes an **H2** `dev` profile for zero-setup local runs. |
| **Container & Hosting** | **Docker (Alpine JRE 17) + Render + Vercel** | Multi-stage Dockerfile ships a minimal non-root image with `-XX:MaxRAMPercentage=75.0` tuned for container RAM limits; Vercel serves the static SPA with security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`). |

---

## Architecture, Techniques & Methodologies

```text
Browser / Client
      │
      ▼
┌────────────────────────────────────────────────────────┐
│  Vercel (React + Vite SPA)                             │
│  • Modular MVC: models/ · controllers/ · views/        │
│  • POST /api/heartbeat on mount (cold-start wake-up)   │
│  • Routes: /, /auth, /links, /:code                    │
└─────────────────────────┬──────────────────────────────┘
                          │ HTTPS + CORS + Bearer JWT
                          ▼
┌────────────────────────────────────────────────────────┐
│  Render (Spring Boot 3 — Docker, Java 17)              │
│                                                        │
│  1. RateLimitFilter (HIGHEST_PRECEDENCE + 10)          │
│     • Client IP via X-Forwarded-For → X-Real-IP        │
│     • Pure Caffeine cache (60 req/min/IP, 50k max)     │
│     • Emits X-RateLimit-* & Retry-After (HTTP 429)     │
│                                                        │
│  2. SecurityFilterChain (Stateless)                    │
│     • JwtAuthFilter (HMAC-SHA256 derived via SHA-256)  │
│     • Public: /api/health, /api/heartbeat, /auth/*,    │
│               GET /api/redirect/**, GET /r/**          │
│     • Protected: /api/auth/me, /api/links/**           │
│                                                        │
│  3. Controllers → Services → JPA Repositories          │
│     • GlobalExceptionHandler → unified ApiError JSON   │
│     • EncodingService (Base62 / 64 / 58 / 85)          │
└─────────────────────────┬──────────────────────────────┘
                          │ HikariCP (max pool: 5)
                          ▼
┌────────────────────────────────────────────────────────┐
│  PostgreSQL (Supabase) / H2 (dev profile)              │
│  • accounts (PK: acc_id)  1 ──<  * links (PK: l_id)    │
└────────────────────────────────────────────────────────┘
```

### Core Engineering Techniques
- **Two-Step Transactional Persist-and-Encode:** Inside `@Transactional`, `LinkService` saves the row with a temporary unique placeholder (`tmp-<12 hex>`), calls `saveAndFlush` to acquire the database-generated `IDENTITY` ID, then encodes `id + 14_776_336L` (`62⁴`) into the final short code. This keeps newly generated codes compact and avoids colliding with top-level route words.
- **Salted Collision Retry:** If a candidate code already exists (e.g., after re-encoding an existing link across bases), `EncodingService.encodeWithSalt` perturbs the value by `attempt * 997L` for up to 25 attempts before failing safely.
- **Thread-Safe Rate Limiting:** `CaffeineRateLimiterService` stores a `WindowCounter` holding a `windowStartEpochSeconds` timestamp and an `AtomicInteger`. `incrementAndGet()` guarantees accurate counting under concurrent burst traffic without synchronized locks.
- **Atomic Click Counter Updates:** `LinkRepository.incrementClickCount` executes `@Modifying @Query("UPDATE Link l SET l.count = l.count + 1 WHERE l.id = :id")` directly in SQL, eliminating race conditions under concurrent redirects.
- **Unified Error Contract:** `GlobalExceptionHandler` normalizes validation failures, bad JSON, unique constraint conflicts (`409`), and unexpected errors into a single `ApiError` record (`status`, `error`, `message`, `timestamp`, `fieldErrors`).
- **Connection Pool Discipline:** `spring.jpa.open-in-view` is set to `false` and HikariCP `maximum-pool-size` is capped at `5` to respect free-tier PostgreSQL connection limits.

---

## Database Schema & API Reference

### Database Schema

**`accounts`**
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `acc_id` | `VARCHAR(7)` | `PRIMARY KEY`, not null | Random 7-char alphanumeric ID (`SecureRandom`) |
| `full_name` | `VARCHAR(120)` | not null | Display name (not unique) |
| `email` | `VARCHAR(180)` | `UNIQUE`, not null | Stored lowercased |
| `encoded_password` | `VARCHAR(100)` | not null | BCrypt password hash |
| `created_at` | `TIMESTAMP` | not null, immutable | UTC account creation instant |

**`links`**
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `l_id` | `BIGINT` | `PRIMARY KEY`, `IDENTITY` | Auto-increment ID used as encoding seed |
| `original_link` | `TEXT` | not null | Validated ASCII destination URL (`http`/`https`) |
| `encoded_link` | `VARCHAR(64)` | `UNIQUE`, not null | Generated short code |
| `owner_id` | `VARCHAR(7)` | `FOREIGN KEY` → `accounts.acc_id` | Lazy-loaded owner reference |
| `click_count` | `BIGINT` | not null, default `0` | Atomically incremented redirect count |
| `encoding_tech` | `VARCHAR(16)` | not null | Enum: `BASE62`, `BASE64`, `BASE58`, `BASE85` |
| `created_at` | `TIMESTAMP` | not null, immutable | UTC creation instant |

### API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns service health status (`UP`) and timestamp. |
| `POST` | `/api/heartbeat` | Public | Lightweight wake-up endpoint (`ALIVE`) for Render cold starts. |
| `POST` | `/api/auth/signup` | Public | Registers a new account; returns `201 Created` with JWT & summary. |
| `POST` | `/api/auth/signin` | Public | Authenticates via `nameOrMail` + `password`; returns JWT & summary. |
| `GET` | `/api/auth/me` | Bearer JWT | Returns the authenticated user's `AccountSummary`. |
| `POST` | `/api/links` | Bearer JWT | Validates URL, encodes numeric ID, returns `201 Created` with `LinkResponse`. |
| `GET` | `/api/links/top` | Bearer JWT | Returns owner's top 5 links sorted by `click_count DESC, created_at DESC`. |
| `GET` | `/api/links?q=&tech=` | Bearer JWT | Searches/filters owner's links by query and encoding technique. |
| `PUT` | `/api/links/{linkId}` | Bearer JWT | Owner-scoped update of destination URL and optional re-encoding. |
| `DELETE` | `/api/links/{linkId}` | Bearer JWT | Owner-scoped deletion; returns `204 No Content`. |
| `GET` | `/api/redirect/{encodedCode}` | Public | Resolves code to `originalUrl` JSON & atomically increments clicks. |
| `GET` | `/r/{encodedCode}` | Public | Direct HTTP `302 Found` redirect & atomically increments clicks. |

---

## Local Setup & Environment Variables

### Prerequisites
- **Java 17+** & **Maven 3.9+**
- **Node.js 18+** & **npm**
- **PostgreSQL** (optional — the `dev` profile runs an in-memory H2 database in PostgreSQL compatibility mode)

### 1. Clone the repository
```bash
git clone https://github.com/InzmamKhan/ZappyLink.io.git
cd ZappyLink.io
```

### 2. Run the backend (Spring Boot)
Using the built-in in-memory H2 `dev` profile (zero database setup required):
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
The backend starts at `http://localhost:8080`.

To run against PostgreSQL instead, export the database variables below and run:
```bash
cd backend
mvn spring-boot:run
```

### 3. Run the frontend (React + Vite)
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend starts at `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8080` automatically during local development.

### 4. Environment Variables

#### Backend (`backend` / Render Dashboard)
| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP port bound by Spring Boot |
| `DB_URL` | `jdbc:postgresql://localhost:5432/zappylink` | PostgreSQL JDBC URL (e.g., Supabase connection string) |
| `DB_USERNAME` | `postgres` | Database username |
| `DB_PASSWORD` | _(empty)_ | Database password |
| `JPA_DDL_AUTO` | `update` | Hibernate schema strategy |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |
| `JWT_SECRET` | _(local dev fallback)_ | Strong random secret (32+ chars) for signing JWTs |
| `JWT_EXPIRATION_MS` | `86400000` | JWT lifetime in milliseconds (24 hours) |
| `RATE_LIMIT_RPM` | `60` | Maximum requests per minute per client IP |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Fixed rate-limit window duration in seconds |
| `RATE_LIMIT_MAX_IPS` | `50000` | Upper bound on tracked client IPs in Caffeine |
| `SHORT_URL_BASE` | `http://localhost:5173` | Public base URL used to construct `shortenedUrl` |

#### Frontend (`frontend/.env` / Vercel Dashboard)
| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | _(empty — uses Vite proxy)_ | Deployed Spring Boot origin (e.g., `https://your-backend.onrender.com`) |

---

## Trade-offs & Future Improvements

| Current Trade-off / Bottleneck | Why It Exists Now | How I Would Scale / Improve It |
| :--- | :--- | :--- |
| **In-memory Caffeine rate limiter** | Zero network latency and zero extra cost on free-tier hosting; state is local to one JVM and resets on restart. | Swap behind a `RateLimiterService` interface backed by **Redis** + Lua scripts for distributed enforcement across horizontally scaled replicas. |
| **Fixed-window rate limiting** | Simple `expireAfterWrite` counters with minimal memory footprint, though boundary bursts can allow up to ~2× traffic briefly. | Upgrade to a **token-bucket** or **sliding-window log/counter** algorithm to smooth burst spikes across window edges. |
| **Render free-tier cold starts** | Idle containers spin down after inactivity; mitigated by the frontend `POST /api/heartbeat` wake-up call on mount. | Move to always-on compute or add a lightweight uptime monitor to keep at least one warm instance alive. |
| **Two-step DB write for link creation** | Calling `saveAndFlush` before encoding guarantees uniqueness via DB `IDENTITY` IDs without an external coordinator, at the cost of an extra SQL round-trip. | Pre-allocate ID ranges in memory or adopt a **Snowflake-style distributed ID generator** so short codes are computed in one insert. |
| **SPA-mediated `/{code}` redirects** | Keeps clean short URLs on the Vercel frontend domain, but adds a client bundle load + JSON fetch compared to direct backend `/r/{code}` `302` redirects. | Add **Vercel Edge Middleware / rewrites** to proxy short codes directly to `/r/{code}` or cache hot `code → URL` mappings in an edge KV store. |
| **JWT stored in `localStorage`** | Simplifies cross-origin Vercel↔Render auth, but carries higher XSS exposure than cookie-based auth. | Migrate to `HttpOnly`, `Secure`, `SameSite` cookies paired with short-lived access tokens and rotating refresh tokens. |
| **Hibernate `ddl-auto: update`** | Speeds up schema iteration on early deployments. | Introduce **Flyway** or **Liquibase** versioned migrations with `ddl-auto: validate` and add a composite index on `links(owner_id, click_count DESC)` for top-link queries at scale. |
| **Redirect lookup & analytics** | Every redirect hits PostgreSQL for the destination URL. | Add a read-through cache for hot `encoded_link → original_link` lookups and buffer click increments asynchronously via a message queue or scheduled batch flush. |
