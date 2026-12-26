# ZappyLink.io

> URL shortener with multi-base ID encoding and an in-memory DDoS rate limiter.

**Live:** https://zappylink.vercel.app/ · **GitHub:** https://github.com/InzmamKhan/ZappyLink.io · **Demo:** _[Add demo video URL]_

![ZappyLink.io Preview](docs/hero-screenshot.png)
<!-- Replace with screenshot or GIF -->

---

## Problem & Solution

Long URLs break formatting. Basic shorteners fail in three ways: hashing URLs creates long codes or collisions, unprotected endpoints get flooded and drain DB connections, and read-modify-write click counters drop increments under concurrency.

ZappyLink.io fixes all three:
- **ID-based encoding:** Encodes each DB-generated ID (`id + 62⁴`) into short **Base62**, **Base64**, **Base58**, or **Base85** codes.
- **Edge rate limiting:** A Caffeine servlet filter runs *before* Spring Security and controllers (`60 req/min/IP`), blocking bursts with zero DB hits.
- **Atomic clicks:** Single JPQL `UPDATE` increments clicks in PostgreSQL — no lost updates.

---

## Key Features & Flows

- **Rate Limiter:** Runs on every request except `OPTIONS`. Sets `X-RateLimit-Limit` / `X-RateLimit-Remaining`; blocks overages with HTTP `429`, `Retry-After`, and `ApiError` JSON.
- **Cold-Start Wake-Up:** React fires `POST /api/heartbeat` on mount to wake Render from sleep and shows live status (`warming` / `online` / `offline`).
- **Auth & Validation:**
  - Sign up validates name, unique lowercased email, and 8–72 char alphanumeric password; generates a 7-char `SecureRandom` `acc_id`; hashes passwords with **BCrypt**.
  - Sign in accepts email or full name (`nameOrMail`) + password; issues a stateless HMAC-SHA256 **JWT** (24h TTL).
  - Guests can resolve any short link. Creating, editing, and deleting require a JWT.
- **Multi-Base Shortening:** Auto-prepends `https://`, allows only `http`/`https` URLs with valid hosts, encodes in **Base62** (default), **Base64** (URL-safe), **Base58**, or **Base85** (path-safe).
- **Redirects:** `/{code}` (SPA resolve), `/r/{code}` (direct HTTP `302`), and legacy `/?encodedurl={code}` (reroutes to `/{code}`).
- **Sidebar & Archive:** Sliding drawer shows profile + Top 5 links. `/links` adds debounced (`180ms`) search, encoding filter, copy, inline edit/re-encode, and delete.

---

## Tech Stack & Justification

| Layer | Stack | Why |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite + Router v6 | Fast builds, tiny SPA bundle, MVC structure (`models/`, `controllers/`, `views/`). No SSR needed. |
| **Backend** | Spring Boot 3.3.5 (Java 17) | Strong typing, Bean Validation, mature Security filter chain, predictable container RAM. |
| **Rate Limiter** | Caffeine 3.1.8 | Lock-free in-memory `AtomicInteger` counters, `expireAfterWrite`, bounded at `50k` IPs. No Redis hop or cost. |
| **Auth** | Spring Security + JJWT 0.12.6 + BCrypt | Stateless JWT works cleanly across Vercel ↔ Render without server sessions. |
| **Database** | PostgreSQL (Supabase) + JPA + H2 (`dev`) | Unique constraints, lazy relations, parameterized JPQL (SQLi-safe). H2 enables zero-setup local runs. |
| **Hosting** | Docker (Alpine JRE 17) + Render + Vercel | Non-root multi-stage image with `-XX:MaxRAMPercentage=75.0`. Vercel adds SPA rewrites + security headers. |

---

## Architecture & Techniques

```text
Vercel (React + Vite SPA) ──[HTTPS + CORS + Bearer JWT]──▶ Render (Spring Boot 3 / Docker)
                                                             1. RateLimitFilter (HIGHEST_PRECEDENCE + 10)
                                                                X-Forwarded-For → X-Real-IP → Caffeine (60 req/min/IP)
                                                             2. SecurityFilterChain (Stateless JwtAuthFilter)
                                                             3. Controllers → Services → JPA (HikariCP max: 5)
                                                                      │
                                                                      ▼
                                                             PostgreSQL (Supabase) / H2 (dev)
```

- **Two-Step Persist & Encode:** Inside `@Transactional`, saves with a temp unique code (`tmp-<12 hex>`), flushes to grab the `IDENTITY` ID, then encodes `id + 14_776_336L` (`62⁴`).
- **Collision Retry:** Salted re-encoding (`attempt * 997L`, up to 25 tries) prevents collisions when switching bases.
- **Lock-Free Limiter:** `Caffeine` caches `WindowCounter(windowStart, AtomicInteger)` — thread-safe `incrementAndGet()` with no locks.
- **Atomic Clicks:** `@Modifying UPDATE Link l SET l.count = l.count + 1 WHERE l.id = :id`.
- **Pool & Error Discipline:** `open-in-view: false`, HikariCP capped at `5`, and `GlobalExceptionHandler` returns one `ApiError` shape for validation, JSON, conflict (`409`), and server errors.

---

## Database Schema & API

### Tables
- **`accounts`**: `acc_id` (`VARCHAR(7)` PK), `full_name` (`VARCHAR(120)`), `email` (`VARCHAR(180)` UNIQUE, lowercase), `encoded_password` (`VARCHAR(100)` BCrypt), `created_at` (`TIMESTAMP`).
- **`links`**: `l_id` (`BIGINT` IDENTITY PK), `original_link` (`TEXT`), `encoded_link` (`VARCHAR(64)` UNIQUE), `owner_id` (`VARCHAR(7)` FK → `accounts.acc_id`), `click_count` (`BIGINT`, default `0`), `encoding_tech` (`BASE62 | BASE64 | BASE58 | BASE85`), `created_at` (`TIMESTAMP`).

### Endpoints

| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check (`UP`). |
| `POST` | `/api/heartbeat` | Public | Render wake-up ping (`ALIVE`). |
| `POST` | `/api/auth/signup` | Public | Create account → `201` + JWT. |
| `POST` | `/api/auth/signin` | Public | Login via `nameOrMail` + `password` → JWT. |
| `GET` | `/api/auth/me` | JWT | Current account summary. |
| `POST` | `/api/links` | JWT | Validate URL, encode ID → `201`. |
| `GET` | `/api/links/top` | JWT | Top 5 links (`count DESC, created_at DESC`). |
| `GET` | `/api/links?q=&tech=` | JWT | Filter/search owner's links. |
| `PUT` | `/api/links/{linkId}` | JWT | Owner-scoped edit / re-encode. |
| `DELETE` | `/api/links/{linkId}` | JWT | Owner-scoped delete → `204`. |
| `GET` | `/api/redirect/{code}` | Public | Return `originalUrl` JSON + increment click. |
| `GET` | `/r/{code}` | Public | Direct HTTP `302` + increment click. |

---

## Local Setup & Environment Variables

**Requires:** Java 17+, Maven 3.9+, Node.js 18+.

```bash
git clone https://github.com/InzmamKhan/ZappyLink.io.git
cd ZappyLink.io

# Backend (in-memory H2, no DB needed) -> http://localhost:8080
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Frontend (new terminal, proxies /api to :8080) -> http://localhost:5173
cd ../frontend
npm install
npm run dev
```

For PostgreSQL, export the DB vars below and run `mvn spring-boot:run`.

| Env Var | Default | Notes |
| :--- | :--- | :--- |
| `PORT` | `8080` | Backend HTTP port |
| `DB_URL` | `jdbc:postgresql://localhost:5432/zappylink` | Supabase / Postgres JDBC URL |
| `DB_USERNAME` | `postgres` | DB user |
| `DB_PASSWORD` | _(empty)_ | DB password |
| `JPA_DDL_AUTO` | `update` | Hibernate DDL mode |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend origins (CSV) |
| `JWT_SECRET` | _(dev fallback)_ | 32+ char signing secret |
| `JWT_EXPIRATION_MS` | `86400000` | JWT TTL (24h) |
| `RATE_LIMIT_RPM` | `60` | Requests/min per IP |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Window size in seconds |
| `RATE_LIMIT_MAX_IPS` | `50000` | Max tracked IPs in Caffeine |
| `SHORT_URL_BASE` | `http://localhost:5173` | Base URL for returned short links |
| `VITE_API_BASE_URL` | _(empty — uses proxy)_ | Frontend env: deployed backend URL |

---

## Trade-offs & Future Improvements

- **In-memory Caffeine limiter** → Fast and free, but single-node and wiped on restart. *Scale:* Redis + Lua scripts.
- **Fixed-window counter** → Allows brief ~2× boundary bursts. *Scale:* Token-bucket or sliding window.
- **Render cold starts** → Mitigated by mount-time `POST /api/heartbeat`. *Scale:* Always-on instance.
- **Two-step DB write** → Extra flush round-trip for guaranteed unique IDs. *Scale:* Snowflake IDs or pre-allocated ranges.
- **SPA `/{code}` redirect** → Loads bundle before redirecting. *Scale:* Vercel Edge Middleware → `/r/{code}` or edge KV cache.
- **JWT in `localStorage`** → Simple cross-origin auth, higher XSS surface. *Scale:* `HttpOnly` + `Secure` + `SameSite` cookies + refresh rotation.
- **`ddl-auto: update` & hot reads** → *Scale:* Flyway migrations (`validate`), composite index on `links(owner_id, click_count DESC)`, and read-through redirect caching with batched async click flushes.
