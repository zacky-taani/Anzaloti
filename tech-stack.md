# Anzaloti — Technology Stack Decisions

## Document status

- **Project:** Anzaloti — multi-vendor e-commerce marketplace
- **Document:** `tech-stack.md`
- **Current SDLC phase:** Technology Decisions (Step 3 in Project Roadmap)
- **Status:** Completed & Agreed; approved to proceed to Step 4 (`plan.md`)

---

## 1. Overview

This document records all confirmed technology decisions for the Anzaloti multi-vendor e-commerce platform. All selections below have been reviewed and approved. No technology in this document may be substituted during implementation without revisiting this document and obtaining agreement.

The guiding principles for technology selection:

1. **Unified codebase** — minimize context-switching between languages and runtimes.
2. **ACID correctness** — every financial transaction (payments, payouts, commissions, refunds) must be transactionally safe.
3. **Type safety end-to-end** — TypeScript throughout, from API contracts to database queries.
4. **Somalia-first deployment** — low-bandwidth resilience, mobile-money (WaafiPay) native support, bilingual (EN / Af-Soomaali) UI.
5. **Full self-hosted** — entire stack (app, database, cache) on Hostinger VPS for maximum cost control and zero vendor lock-in.
6. **Mobile deferred** — native mobile applications are a future phase; the web platform comes first.

---

## 2. Frontend — Marketplace & Dashboard UI

### 2.1 Confirmed Decision

| Layer | Technology | Version target |
|---|---|---|
| **Framework** | Next.js (React) | Latest stable (v14+, App Router) |
| **Language** | TypeScript | 5.x |
| **Styling** | TailwindCSS v4 | Utility-first; design token system via CSS variables |
| **Font delivery** | `next/font` (Google Fonts: Inter, Plus Jakarta Sans, Sometype Mono) | — |
| **State management** | React Context + `useReducer` (feature-scoped); Zustand for global client state if needed | — |
| **Data fetching** | React Server Components (RSC) for server data; `SWR` or `React Query` for client-side real-time polling | — |
| **Form handling** | React Hook Form + Zod (client-side schema validation mirroring server schemas) | — |
| **Routing** | Next.js App Router file-based routing | — |

### 2.2 Rationale

- **Next.js (React + TypeScript)** is selected for **both** the customer-facing marketplace and all internal dashboards (Admin panel, Shop Owner panel, Delivery Operations panel). A single codebase covering multiple audiences (customers, vendors, admins, couriers) reduces duplication and keeps shared logic — auth, i18n, API clients — in one place.
- **App Router + React Server Components** allow heavy data tables (order lists, inventory, payout ledgers) to be server-rendered for performance without a separate BFF layer.
- **TailwindCSS v4** implements the brand design token system defined in `brand.md` via Tailwind's CSS variable layer (`--color-primary`, `--color-accent-orange`, etc.). Utility-first classes keep component styling co-located, fast to iterate, and consistent across all four surfaces.
- **`next/font`** self-hosts Inter, Plus Jakarta Sans, and Sometype Mono at build time — zero cumulative layout shift (CLS) and no third-party font tracking.

### 2.3 Multi-Surface Layout Architecture

Anzaloti serves four distinct user surfaces from a single Next.js monorepo:

```text
/app
  /(marketplace)          -> Customer storefront (public)
  /(admin)                -> System Admin + System Staff dashboard
  /(vendor)               -> Shop Owner + Shop Staff dashboard
  /(delivery)             -> Anzaloti-Delivery courier operations
  /api/                   -> Next.js Route Handlers (backend API layer)
```

Route groups and middleware-based RBAC enforce that authenticated users only reach their permitted surface.

---

## 3. Backend API Layer

### 3.1 Confirmed Decision

| Layer | Technology | Notes |
|---|---|---|
| **API runtime** | Next.js Route Handlers (`/app/api/...`) | TypeScript; runs on Node.js Edge or Node.js runtime depending on handler |
| **Language** | TypeScript | Shared types with frontend via `/types` or `packages/` |
| **Auth** | NextAuth.js v5 (Auth.js) | JWT sessions; custom credential provider for phone-number + OTP login |
| **Validation** | Zod | Runtime request body, query param, and header validation |
| **Background jobs** | BullMQ (Redis-backed queue) | Scheduled payouts, SMS notifications, low-stock alerts, reconciliation tasks |
| **SMS / Notifications** | Africa's Talking SMS API (primary) | Somali-region SMS coverage; future push via FCM when mobile phase begins |
| **File storage** | Cloudinary | Product images, license documents, delivery proof photos |

### 3.2 Rationale

- **Next.js Route Handlers** keep the API co-located with the frontend in a single deployable unit, sharing TypeScript types automatically. No need for a separate Express/NestJS server during Phase 1.
- **NextAuth.js v5** supports custom credential-based auth. Since Somali users authenticate primarily via phone number + OTP (not email/password), a custom provider is configured to issue short-lived OTPs via SMS and verify them server-side.
- **BullMQ** handles all async operations: weekly payout batches, inventory low-stock notifications, delivery OTP expiry, and WaafiPay reconciliation retries. Redis persistence guarantees that queued jobs survive server restarts.
- **Africa's Talking** provides reliable SMS delivery to EVC Plus, ZAAD, and SAHAL numbers within Somalia.

---

## 4. Database & ORM

### 4.1 Confirmed Decision

| Layer | Technology | Notes |
|---|---|---|
| **Primary database** | PostgreSQL (self-hosted on Hostinger VPS) | ACID-compliant relational database |
| **ORM** | Prisma ORM | Type-safe schema, migrations, and query builder |
| **Schema format** | Prisma Schema Language (`.prisma`) | Single source of truth for all data models |
| **Connection pooling** | PgBouncer (self-hosted on VPS) | Manages concurrent connections from Next.js standalone server |
| **Caching layer** | Redis (self-hosted on Hostinger VPS) | Session store, BullMQ job queues, short-lived inventory reservation locks |

### 4.2 Why PostgreSQL + Prisma

**PostgreSQL** is chosen as the primary database because:

- **ACID transactions** are mandatory for financial operations: commission deductions, payout settlement, refund reversals, and multi-step inventory transfers must never leave the database in a partial state.
- **Multi-branch inventory** — the 3-stage In-Transit stock model (`Available -> In-Transit -> Destination Available`) requires reliable row-level locking and atomic updates.
- **`StockMovement` immutable ledger** — append-only financial event sourcing tables benefit from PostgreSQL's mature row-level security, partial indexes, and `WITH` (CTE) query capabilities.
- **7-year financial data retention** — PostgreSQL table partitioning by year handles large historical datasets without degrading query performance.

**Prisma ORM** is chosen because:

- Generated TypeScript types from the Prisma schema eliminate an entire class of runtime type mismatches between database queries and API responses.
- Prisma Migrate provides versioned, reviewable database migrations — critical for a financial platform where schema changes must be auditable.
- Prisma's transaction API (`prisma.$transaction([...])`) provides safe multi-step financial operations (e.g., deduct commission + add vendor payout + write audit log — all atomically).

### 4.3 Key Prisma Schema Domains

The following top-level model domains are established for this project:

| Domain | Core Models |
|---|---|
| **Identity & Auth** | `User`, `Session`, `OtpToken`, `CustomRole`, `RolePermission` |
| **Seller & Shop** | `Shop`, `ShopApplication`, `Branch`, `ShopStaff`, `ShopStaffRole` |
| **Catalog** | `Product`, `ProductVariant`, `Category`, `CategoryAttribute`, `ProductImage` |
| **Inventory** | `StockLevel`, `StockMovement`, `InventoryTransfer`, `InventoryCount` |
| **Orders & Checkout** | `Order`, `OrderItem`, `OrderStatusHistory`, `Cart`, `CartItem` |
| **Delivery** | `DeliveryRoute`, `CourierAssignment`, `ProofOfDelivery`, `VehicleFleet` |
| **Payments & Finance** | `Payment`, `Commission`, `VendorPayout`, `PayoutBatch`, `WaafiPayWebhook` |
| **Disputes** | `Dispute`, `DisputeEvidence`, `DisputeRuling` |
| **Notifications** | `NotificationLog`, `SmsLog` |
| **Audit** | `AuditEvent` |

---

## 5. Payment Integration

### 5.1 Confirmed Decision

| Layer | Technology | Notes |
|---|---|---|
| **Payment gateway** | WaafiPay Aggregator API | Covers EVC Plus (Hormuud), ZAAD (Telesom), SAHAL (Sombank) |
| **Integration pattern** | Server-to-server (Route Handler -> WaafiPay REST API) | Webhook listener for async payment confirmation |
| **Manual fallback** | Reference-code + merchant portal verification | As agreed in Analysis.md §12.2 item 4 |
| **Financial records** | PostgreSQL (ACID) + Prisma transactions | Immutable `StockMovement` and `Payment` ledgers |

---

## 6. Infrastructure & Deployment

### 6.1 Confirmed Decision

| Layer | Technology | Notes |
|---|---|---|
| **Hosting** | Hostinger VPS (KVM) | Full Linux server; self-managed Node.js + Nginx reverse proxy |
| **Next.js runtime** | Node.js standalone (`output: 'standalone'`) | Persistent process managed by PM2 |
| **Database** | PostgreSQL (self-hosted on VPS) | Same VPS; managed by project owner |
| **Cache / Queue** | Redis (self-hosted on VPS) | Same VPS; BullMQ + session caching |
| **Web server / proxy** | Nginx | Reverse proxy to Next.js; SSL termination via Let's Encrypt (Certbot) |
| **Process manager** | PM2 | Auto-restart, cluster mode, log management for Node.js |
| **File / media** | Cloudinary | CDN-served product images, optimized delivery |
| **CI/CD** | GitHub Actions + SSH deploy | Push to main -> lint -> test -> SSH into VPS -> pull + restart PM2 |
| **Environment secrets** | `.env` file on VPS (restricted permissions) | Per-environment (dev / staging / production) |
| **Monitoring** | PM2 logs + Sentry (error tracking) | Error alerts + uptime monitoring |
| **Backup** | Automated `pg_dump` cron job + offsite storage | RPO <= 15 min (WAL archiving), RTO <= 2 hours (as agreed in Analysis.md §10.7) |
| **SSL** | Let's Encrypt via Certbot (auto-renew) | Free; auto-renewed every 90 days |

### 6.2 Environment Strategy

```text
development   -> local Next.js dev server + local Postgres (Docker) + local Redis (Docker)
staging       -> Hostinger VPS staging environment (subdomain: staging.anzaloti.com)
production    -> Hostinger VPS production (anzaloti.com) + Nginx + PM2 + Certbot SSL
```

All environment variables (API keys, database URLs, WaafiPay secrets) are stored in a `.env` file on the VPS with restricted permissions (`chmod 600`) and are **never** committed to the repository.

### 6.3 VPS Server Stack Diagram

```text
[Internet]
    |
    v
[Nginx — port 80/443, SSL via Let's Encrypt]
    |
    v
[Next.js Standalone — Node.js, port 3000, managed by PM2]
    |          |
    v          v
[PostgreSQL]  [Redis]
(port 5432)  (port 6379)
    Both on same VPS, bound to localhost only
```

---

## 7. Developer Tooling & Code Quality

| Tool | Purpose |
|---|---|
| **ESLint** | TypeScript + Next.js lint rules |
| **Prettier** | Consistent code formatting |
| **Husky + lint-staged** | Pre-commit lint and format checks |
| **Vitest** | Unit and integration tests (fast, native ESM, compatible with Next.js) |
| **Playwright** | End-to-end browser tests for critical flows (checkout, payout, dispute) |
| **TypeScript strict mode** | `"strict": true` enforced in `tsconfig.json` |
| **Prisma Studio** | Visual database browser for development |

---

## 8. Mobile Platform — Deferred

Mobile native applications (iOS and Android) are **intentionally deferred** to a future project phase. This decision was agreed by the project owner.

- The web platform (Next.js, mobile-responsive) serves as the primary delivery vehicle for Phase 1.
- The Next.js architecture is mobile-friendly: the App Router supports PWA (Progressive Web App) patterns for an app-like experience on mobile browsers.
- When the mobile phase begins, the existing Next.js Route Handler API layer will serve as the backend for native mobile apps (React Native is the likely candidate, keeping TypeScript consistent).

---

## 9. Technology Decisions Summary

| Decision | Agreed Choice | Reason |
|---|---|---|
| Frontend framework | **Next.js 14+ (App Router) + TypeScript** | Unified full-stack; RSC for performance; shared types |
| Backend API | **Next.js Route Handlers** | Co-located; no separate server; TypeScript shared |
| Database | **PostgreSQL (self-hosted, Hostinger VPS)** | ACID compliance for financial + inventory data |
| ORM | **Prisma ORM** | Type-safe queries; migrations; transaction API |
| Auth | **NextAuth.js v5** | Custom phone-OTP credential flow |
| Cache / Queues | **Redis (self-hosted, Hostinger VPS)** + **BullMQ** | Job scheduling, session store, reservation locks |
| Payment gateway | **WaafiPay** | EVC Plus, ZAAD, SAHAL aggregation |
| File storage | **Cloudinary** | CDN-optimized product images |
| SMS / Alerts | **Africa's Talking** | Somalia-region SMS reliability |
| Hosting | **Hostinger VPS** (Nginx + PM2 + Certbot) | Full control, cost-effective, self-hosted all-in-one |
| Styling | **TailwindCSS v4** | Utility-first; brand tokens via CSS variable layer |
| Testing | **Vitest** (unit) + **Playwright** (E2E) | Fast unit tests; real-browser E2E for critical flows |
| Mobile | **Deferred to future phase** | Web-first; PWA bridge for Phase 1 |

---

## 10. What is NOT in scope (Phase 1)

The following technologies were **explicitly excluded** from Phase 1 to keep scope manageable:

| Excluded | Reason |
|---|---|
| Native mobile app (iOS / Android) | Deferred by owner decision |
| GraphQL | Unnecessary complexity for Phase 1; REST Route Handlers suffice |
| Microservices / separate API server | Monorepo Next.js handles Phase 1 scale |
| Separate Admin frontend | Single Next.js app with route-group isolation covers all surfaces |
| Vercel / managed cloud | Hostinger VPS chosen for cost control and full ownership |
| Vanilla CSS | TailwindCSS v4 adopted for utility-first consistency across all surfaces |

---

*All decisions in this document are finalized and agreed. Proceed to `plan.md` (Step 4) for the detailed project planning phase.*

---

## 11. Project Workflow & Roadmap

| Step | Work | Deliverable | Status |
|---|---|---|---|
| 1 | Requirements analysis | `Analysis.md` | **Completed & Approved** |
| 2 | Branding | `brand.md` | **Completed & Approved** |
| 3 | Technology decisions | `tech-stack.md` | **Completed & Approved** |
| 4 | Planning | `plan.md` | **Next phase** |
| 5 | System design | System architecture, data models, workflows | Remaining |
| 6 | Coding and integration | Implementation after design authorization | Remaining |
| 7 | Testing and security verification | Comprehensive test suite and security controls | Remaining |
| 8 | Deployment | Production deployment | Remaining |
| 9 | Maintenance and improvement | Operations and ongoing enhancements | Later phase |

**Next project activity:** Proceed to **Step 4: Planning (`plan.md`)** in accordance with the project workflow.
