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
2. **ACID correctness** — every financial transaction (payments, payouts, commissions, refunds) must be transactionally safe via replica set multi-document transactions.
3. **Type safety end-to-end** — TypeScript throughout, from API contracts to database queries.
4. **Somalia-first deployment** — low-bandwidth resilience, mobile-money (WaafiPay) manual pay support, bilingual (EN / Af-Soomaali) UI.
5. **Managed cloud-first** — Next.js app on Hostinger VPS; MongoDB database on MongoDB Atlas (managed cloud); Hostinger file storage; Next.js cache — for reliability, automatic backups, and zero DB ops overhead.
6. **Mobile deferred** — native mobile applications are a future phase; the web platform comes first.

---

## 2. Frontend — Marketplace & Dashboard UI

### 2.1 Confirmed Decision

| Layer | Technology | Version target | Notes |
|---|---|---|---|
| **Framework** | Next.js (React) | Latest stable (v14+, App Router) | Server-side rendering & Server Components for speed |
| **Language** | TypeScript | 5.x | Strict mode enabled |
| **Styling** | TailwindCSS v4 | Utility-first | Design token system via CSS variables |
| **Font delivery** | `next/font` | Google Fonts | Inter, Plus Jakarta Sans, Sometype Mono |
| **State management** | Zustand | Sole client-side state manager | Only Zustand for all client state; no Context or extra state libraries |
| **Data fetching** | React Server Components (RSC) + native `fetch` | — | Direct server data fetching combined with Next.js Data Cache |
| **Form handling** | React Hook Form + Zod | Latest stable | Client-side schema validation mirroring server schemas |
| **Routing** | Next.js App Router | — | File-based routing with route groups |

### 2.2 Rationale

- **Next.js (React + TypeScript)** is selected for **both** the customer-facing marketplace and all internal dashboards (Admin panel, Shop Owner panel, Delivery Operations panel). A single codebase covering multiple audiences (customers, vendors, admins, couriers) reduces duplication and keeps shared logic — auth, i18n, API clients — in one place.
- **App Router + React Server Components** allow heavy data tables (order lists, inventory, payout ledgers) to be server-rendered for performance without a separate BFF layer.
- **Zustand** is selected as the **exclusive client state management solution** across the application. It provides a lightweight, hook-based store with minimal boilerplate, eliminating unnecessary re-renders, avoiding React Context provider nesting, and keeping client state cleanly organized without any additional libraries.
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
| **API runtime** | Next.js Route Handlers (`/app/api/...`) | TypeScript; runs on Node.js runtime |
| **Language** | TypeScript | Shared types with frontend via `/types` |
| **Auth** | NextAuth.js v5 (Auth.js) | JWT sessions; custom credential provider for phone-number + OTP login |
| **Validation** | Zod | Runtime request body, query param, and header validation |
| **Background jobs** | Hostinger host-level queues / worker | Scheduled payouts, email notifications, low-stock alerts, cron tasks on Hostinger |
| **Email / Notifications** | Nodemailer + Gmail SMTP (primary) | Transactional emails: OTPs, order confirmations, payout alerts, dispute updates; future push via FCM when mobile phase begins |
| **File storage** | Hostinger VPS storage | Self-hosted file storage for product images, license documents, delivery proof photos |

### 3.2 Rationale

- **Next.js Route Handlers** keep the API co-located with the frontend in a single deployable unit, sharing TypeScript types automatically. No need for a separate Express/NestJS server during Phase 1.
- **NextAuth.js v5** supports custom credential-based auth. Users authenticate via email + OTP; a custom provider issues short-lived OTPs via Gmail (Nodemailer) and verifies them server-side.
- **Hostinger Host-Level Queues & Workers** manage all asynchronous operations (weekly payout batches, delivery OTP expiration, low-stock alerts, and email dispatch) directly on the Hostinger VPS environment, managed via Node.js processes under PM2 or system cron, eliminating external queue service dependencies.
- **Hostinger VPS File Storage** keeps all media assets (product photos, vendor trade licenses, national IDs, and courier delivery proofs) directly on the Hostinger infrastructure, served efficiently via Nginx with aggressive caching headers, ensuring zero third-party storage fees and full data sovereignty.
- **Nodemailer + Gmail SMTP** provides reliable transactional email delivery globally. A dedicated Gmail account with an App Password (or OAuth2) is used as the SMTP relay, keeping email infrastructure zero-cost and self-contained.

---

## 4. Database & ORM

| Layer | Technology | Notes |
|---|---|---|
| **Primary database** | MongoDB Atlas + Prisma | Managed cloud MongoDB (Atlas M0 free tier → M10+ for production); Prisma ORM (`provider = "mongodb"`); replica set built-in for multi-document ACID transactions |
| **ORM** | Prisma ORM | Type-safe schema, validation, and query builder via Prisma |
| **Schema format** | Prisma Schema Language (`.prisma`) | Single source of truth with `@map("_id")`, `@db.ObjectId` mappings |
| **Caching layer** | Next.js built-in caching | Next.js Data Cache (`fetch`), `unstable_cache`, and Route Segment caching |

### 4.2 Why MongoDB Atlas + Prisma ORM

**MongoDB Atlas** is chosen as the primary database because:

- **E-Commerce Catalog Flexibility:** Multi-vendor marketplaces feature highly dynamic product attributes across diverse categories (e.g., electronics specs, clothing sizes/colors, grocery expiration dates). MongoDB's document model naturally accommodates polymorphic product variants, dynamic category attributes, and nested structures without complex join overhead.
- **Multi-Document ACID Transactions:** Atlas clusters run as replica sets out of the box, ensuring that financial operations (commission deductions, vendor wallet balance adjustments, manual payment confirmations, and multi-branch stock movements) execute atomically and safely.
- **Scalability & Performance:** High read and write throughput for browsing catalogs, real-time cart operations, and audit logs.
- **Managed Operations:** Atlas handles automated backups, point-in-time recovery, monitoring, and zero-downtime upgrades — eliminating all self-hosted DB ops overhead from the Hostinger VPS.

**Prisma ORM (MongoDB Provider)** is chosen because:

- **End-to-End Type Safety:** Prisma generates exact TypeScript types directly from `schema.prisma`, ensuring runtime type consistency across all Next.js Route Handlers, Server Actions, and UI components.
- **Structured Schema & Guardrails:** Enforces clean modeling discipline over MongoDB collections, preventing schema drift while retaining document flexibility.
- **Transactional Support:** Full integration with MongoDB transactions via `prisma.$transaction([...])` for multi-step financial and inventory operations.

**Next.js Built-In Caching** is chosen for the caching layer because:

- **Native Data Cache:** Next.js App Router provides built-in request deduplication, persistent Data Cache for `fetch()` requests, and granular cache revalidation (`revalidatePath`, `revalidateTag`).
- **Zero Additional Infrastructure:** Eliminates the maintenance, memory footprint, and connection management overhead of a separate caching service, while delivering sub-millisecond responses for catalog and dashboard reads.

### 4.3 Key Prisma Schema Domains (MongoDB)

The following top-level model domains are established for MongoDB with Prisma:

| Domain | Core Models |
|---|---|
| **Identity & Auth** | `User`, `Session`, `OtpToken`, `CustomRole`, `RolePermission` |
| **Seller & Shop** | `Shop`, `ShopApplication`, `Branch`, `ShopStaff`, `ShopStaffRole` |
| **Catalog** | `Product`, `ProductVariant`, `Category`, `CategoryAttribute`, `ProductImage` |
| **Inventory** | `StockLevel`, `StockMovement`, `InventoryTransfer`, `InventoryCount` |
| **Orders & Checkout** | `Order`, `OrderItem`, `OrderStatusHistory`, `Cart`, `CartItem` |
| **Delivery** | `DeliveryRoute`, `CourierAssignment`, `ProofOfDelivery`, `VehicleFleet` |
| **Payments & Finance** | `Payment`, `Commission`, `VendorPayout`, `PayoutBatch`, `ManualPaymentRequest` |
| **Disputes** | `Dispute`, `DisputeEvidence`, `DisputeRuling` |
| **Notifications** | `NotificationLog`, `EmailLog` |
| **Audit** | `AuditEvent` |

---

## 5. Payment Integration

### 5.1 Confirmed Decision

| Layer | Technology | Notes |
|---|---|---|
| **Displayed payment options** | WaafiPay (EVC Plus, ZAAD, SAHAL) | Shown to the user on the payment screen as selectable methods |
| **Integration pattern** | Manual Pay (no direct API call to WaafiPay) | Customer selects a WaafiPay method, receives payment instructions (merchant number + reference code), completes transfer independently, and submits a payment confirmation request |
| **Admin confirmation flow** | Admin/Staff verifies transfer in merchant portal, then manually confirms the payment in the Anzaloti dashboard | Triggers order fulfilment and email notification to customer |
| **Financial records** | MongoDB Atlas + Prisma transactions | Transactionally safe ledgers and audit records via Atlas replica set transactions |

### 5.2 Manual Pay Flow

```text
[Customer selects WaafiPay method (EVC Plus / ZAAD / SAHAL)]
        |
        v
[System displays: Merchant Number + unique Reference Code + amount]
        |
        v
[Customer transfers money via their mobile wallet independently]
        |
        v
[Customer clicks "I've Paid" and optionally uploads a screenshot]
        |
        v
[ManualPaymentRequest record created — status: PENDING]
        |
        v
[Admin / Staff verifies transfer in WaafiPay merchant portal]
        |
        v
[Admin confirms payment in Anzaloti dashboard]
        |
        v
[Order status → CONFIRMED; Email notification sent to customer]
```

> **Why Manual Pay?** This avoids the complexity of WaafiPay API credentials, sandbox environments, and webhook infrastructure during Phase 1, while still surfacing all Somali mobile-money options (EVC Plus, ZAAD, SAHAL) to customers in a familiar payment UI.

---

## 6. Infrastructure & Deployment

### 6.1 Confirmed Decision

| Layer | Technology | Notes |
|---|---|---|
| **Hosting** | Hostinger VPS (KVM) | Full Linux server; self-managed Node.js + Nginx reverse proxy |
| **Next.js runtime** | Node.js standalone (`output: 'standalone'`) | Persistent process managed by PM2 |
| **Database & ORM** | MongoDB Atlas + Prisma | Managed Atlas cluster (replica set built-in) connected via Atlas connection string; Prisma ORM for ACID multi-document transactions |
| **Caching layer** | Next.js built-in caching | Native Data Cache, `unstable_cache`, and Route Segment caching |
| **Background queues** | Hostinger host queue / worker | Host-level Node.js queue and cron processes managed via PM2 |
| **Web server / proxy** | Nginx | Reverse proxy to Next.js; SSL termination via Let's Encrypt (Certbot) |
| **Process manager** | PM2 | Auto-restart, cluster mode, log management for Node.js |
| **File / media** | Hostinger VPS storage | Self-hosted storage on Hostinger VPS, served via Nginx with static caching |
| **CI/CD** | GitHub Actions + SSH deploy | Push to main -> lint -> test -> SSH into VPS -> pull + restart PM2 |
| **Environment secrets** | `.env` file on VPS (restricted permissions) | Per-environment (dev / staging / production); includes `MONGODB_URI` (Atlas), `GMAIL_USER`, `GMAIL_APP_PASSWORD` |
| **Monitoring** | PM2 logs + Sentry (error tracking) | Error alerts + uptime monitoring |
| **Backup** | MongoDB Atlas automated backups | Atlas continuous backups with point-in-time recovery; no manual `mongodump` needed |
| **SSL** | Let's Encrypt via Certbot (auto-renew) | Free; auto-renewed every 90 days |

### 6.2 Environment Strategy

```text
development   -> local Next.js dev server + MongoDB Atlas (dev cluster / free tier) + Next.js Data Cache
staging       -> Hostinger VPS staging environment (subdomain: staging.anzaloti.com) + Atlas staging cluster
production    -> Hostinger VPS production (anzaloti.com) + Nginx + PM2 + Certbot SSL + Atlas production cluster
```

All environment variables (`MONGODB_URI` for Atlas, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and other API keys) are stored in a `.env` file on the VPS with restricted permissions (`chmod 600`) and are **never** committed to the repository.

### 6.3 VPS Server Stack Diagram

```text
[Internet]
    |
    v
[Nginx — port 80/443, SSL via Let's Encrypt]
    |
    +---> Static Media Files [/var/www/anzaloti/uploads] (Hostinger VPS File Storage)
    |
    v
[Next.js Standalone (port 3000, managed by PM2)]
  ├── Built-in Data Cache & Route Caching
  └── Hostinger Queue Worker (PM2 background process)
         ├── Email dispatch (Nodemailer → Gmail SMTP)
         └── Manual payment confirmation checks & notifications
    |
    v
[MongoDB Atlas — managed cloud cluster, replica set built-in]
    Connected via TLS Atlas URI (no open VPS port needed)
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
| State management | **Zustand** | Sole client-side state manager; no Context or extra libraries |
| Backend API | **Next.js Route Handlers** | Co-located; no separate server; TypeScript shared |
| Primary database | **MongoDB Atlas + Prisma** | Managed cloud MongoDB with built-in replica set for ACID transactions + Prisma type safety |
| Auth | **NextAuth.js v5** | Custom email-OTP credential flow |
| Caching layer | **Next.js built-in caching** | Native Data Cache, `unstable_cache`, and Route Segment caching |
| Background queues | **Hostinger host-level queues / workers** | Host-level Node.js queue workers and cron on Hostinger VPS |
| Payment | **Manual Pay** (WaafiPay methods displayed) | Customer pays via EVC Plus / ZAAD / SAHAL manually; admin confirms in dashboard |
| File & media storage | **Hostinger VPS storage** | Self-hosted storage on Hostinger; zero external storage costs |
| Email / Alerts | **Nodemailer + Gmail SMTP** | Transactional emails: OTPs, order updates, payout alerts |
| Hosting | **Hostinger VPS** (Nginx + PM2 + Certbot) + **MongoDB Atlas** | VPS for app runtime; Atlas for managed database |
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
| Vercel / managed cloud (for Next.js) | Hostinger VPS chosen for app runtime cost control and full ownership |
| External file storage (Cloudinary / S3) | Hostinger VPS storage used directly for complete data sovereignty |
| Separate cache servers (Redis) | Next.js native Data Cache handles caching requirements |
| Direct WaafiPay API integration | Manual Pay flow adopted for Phase 1; avoids API credential and webhook complexity |
| SMS notifications (Africa's Talking) | Email via Gmail (Nodemailer) used instead; simpler, zero per-message cost |
| Extra state libraries (Redux / Context) | Zustand selected as the sole state management solution |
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
