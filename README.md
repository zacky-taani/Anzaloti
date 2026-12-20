# Anzaloti

Somalia's multi-vendor marketplace for local shops, shoppers, and doorstep delivery.

Anzaloti connects customers with verified merchants and runs checkout, inventory, payouts, and **Anzaloti-Delivery** in one Next.js application. Shoppers pay with EVC Plus, ZAAD, or SAHAL. An administrator confirms each payment manually. Vendors manage branches, stock, and staff. Couriers handle pickup and proof of delivery.

The official slogan is *"Duni aad wax walba ka heli karto, oo gacantaada ku jirta"* — *"A world where you can find everything, right in your hands."*

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3-149eca)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2d3748)](https://www.prisma.io/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47a248)](https://www.mongodb.com/atlas)

Repository: [github.com/zacky-taani/Anzaloti](https://github.com/zacky-taani/Anzaloti)

## Table of contents

- [Project introduction](#project-introduction)
- [Key features](#key-features)
- [User roles](#user-roles)
- [Screenshots and visual documentation](#screenshots-and-visual-documentation)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Project structure](#project-structure)
- [Database design](#database-design)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Authentication and security](#authentication-and-security)
- [Application workflows](#application-workflows)
- [Development guidelines](#development-guidelines)
- [Testing and quality assurance](#testing-and-quality-assurance)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contribution guidelines](#contribution-guidelines)
- [License and contact](#license-and-contact)
- [Approved documents and implementation notes](#approved-documents-and-implementation-notes)

## Project introduction

Anzaloti is a multi-vendor e-commerce marketplace for the Somali market. Customers order from more than one shop. Each shop keeps its own branches, products, stock, and orders. The platform operates approval, commissions, delivery, payment records, disputes, and administration.

Anzaloti-Delivery is the platform logistics service. Approved requirements describe cars, trucks, motorcycles, and related fleet types, with customer tracking and proof of delivery.

### Purpose

Local merchants need a digital storefront, inventory tools, and a payout path that matches mobile money. Shoppers need one place to buy from several shops, pay with EVC Plus, ZAAD, or SAHAL, and track delivery. Anzaloti is that shared marketplace and operations system.

### Vision and objectives

The approved brand vision is to become the most trusted digital commerce and delivery network in the Horn of Africa. The mission is to give Somali merchants modern storefronts and give shoppers a clear, secure, and fast shopping experience.

Primary objectives already reflected in the approved requirements and the codebase:

- Multi-vendor catalog with shop and branch isolation.
- Bilingual English and Af-Soomaali customer and vendor communication.
- Manual mobile-money payment confirmation, commissions, and vendor payouts.
- Inventory movement with an audit trail.
- Courier dispatch, handover, and proof of delivery.
- Role-based access for platform staff, vendors, shop staff, customers, and couriers.

## Key features

Status in this README means:

| Status | Meaning |
|---|---|
| Implemented | Present in application code, routes, or schema |
| Partially implemented | Present, with a documented limit |
| Planned | Required in approved docs, not present as a dependency or finished integration |

### Customer experience

| Feature | Status |
|---|---|
| Public marketplace home, search, categories, product pages, and shop storefronts | Implemented |
| Cart, wishlist, compare, deals, and checkout pages | Implemented |
| Order detail and order-tracking pages | Implemented |
| English and Af-Soomaali language toggle stored with Zustand | Implemented |
| Combined multi-shop delivery rules from `Analysis.md` | Planned behavior; checkout and delivery code exist, and combined-route discount rules should be verified against a live order before they are treated as complete |

### Vendor and shop management

| Feature | Status |
|---|---|
| Vendor registration and shop application | Implemented |
| Shop statuses: Pending, Approved, Rejected, Suspended, Closed | Implemented |
| KYC document upload and extra-document requests | Implemented |
| Shop staff and shop staff roles | Implemented |
| Vendor dashboard for orders, products, inventory, branches, documents, disputes, and earnings | Implemented |

### Product and catalog management

| Feature | Status |
|---|---|
| Categories, category attributes, products, variants, and images | Implemented |
| Product approval and rejection by platform staff | Implemented |
| Important edits queued for review; stock quantity updates bypass that approval path | Implemented in catalog rules |

### Orders and checkout

| Feature | Status |
|---|---|
| Checkout creates shop-scoped orders | Implemented |
| Order statuses from pending payment through completed, cancelled, and expired | Implemented in shared types and order models |
| Cancellation, status history, and disputes with evidence and rulings | Implemented |

### Payments and financial management

| Feature | Status |
|---|---|
| Manual Pay for EVC Plus, ZAAD, and SAHAL | Implemented |
| Admin verification of manual payment requests | Implemented |
| Commissions, vendor payouts, payout batches, and refund records | Implemented |
| WaafiPay API charging | Planned not to be built. Approved stack decision is manual confirmation only |

### Inventory and stock management

| Feature | Status |
|---|---|
| Stock levels per variant and branch | Implemented |
| Movements, transfers, counts, and restock records | Implemented |
| Low-stock cron endpoint | Implemented |

### Branch management

| Feature | Status |
|---|---|
| Branch records with shop ownership | Implemented |
| Vendor branch pages | Implemented |
| Plan limits and mandatory GPS from `Analysis.md` | Required by the approved analysis; confirm limit enforcement in `lib/branches.ts` when changing branch rules |

### Delivery management

| Feature | Status |
|---|---|
| Courier records, routes, assignments, proof of delivery, earnings, and fleet records | Implemented |
| Courier portal at `/delivery` and admin courier tools | Implemented |
| Courier application page | Implemented |
| Handover API | Implemented |

### Admin management

| Feature | Status |
|---|---|
| Admin home, shops, products, categories, payments, earnings, disputes, couriers, roles, and security | Implemented |

### Authentication and security

| Feature | Status |
|---|---|
| Email or phone plus password, then email OTP when the device is not trusted | Implemented |
| Account lockout after repeated failures | Implemented |
| Platform-staff authenticator (TOTP) and recovery codes | Implemented |
| Route protection for admin, vendor, and courier surfaces | Implemented |
| Audit events, including a separate audit database when configured | Implemented |
| Registration limited to the browser that created the account | Removed. A 6-digit email code is enough to finish verification |

### Notifications

| Feature | Status |
|---|---|
| Transactional email through Gmail SMTP and an `EmailLog` record | Implemented |
| In-app `NotificationLog` model | Implemented |
| Durable standalone email worker | Not implemented. `deploy/README.md` states that email currently runs inside the web process |

## User roles

Roles are defined in `types/index.ts` and stored on `User.role`.

| Role | Responsibility |
|---|---|
| System Admin | Platform operations, shop and product approval, payment verification, payouts, disputes, couriers, roles, and security. Must use two-factor authentication for admin operations. |
| System Staff | Same admin surface as System Admin, limited by the assigned platform staff role. Two-factor authentication is required. |
| Shop Owner | Owns a shop, branches, catalog, inventory, staff, orders, documents, and earnings. |
| Shop Staff | Works inside a shop, optionally limited to branch ids on the staff profile. |
| Customer | Browses, orders, pays, tracks delivery, and may apply to become a vendor or courier. |
| Courier | Uses the delivery portal, receives assignments, and records handover and proof of delivery. |

## Screenshots and visual documentation

These files exist in the repository. They are brand and layout references, not a complete capture of every screen.

| Interface | Asset |
|---|---|
| Admin dashboard, light mode | [public/brand/ANZALOTI-Light-Mode.png](public/brand/ANZALOTI-Light-Mode.png) |
| Admin dashboard, dark mode | [public/brand/ANZALOTI-Dark-Mode.png](public/brand/ANZALOTI-Dark-Mode.png) |
| Homepage hero artwork | [public/home-hero-slider.png](public/home-hero-slider.png) |
| Homepage category strip artwork | [public/home-categories-strip.png](public/home-categories-strip.png) |
| Feature strip artwork | [public/features-strip.png](public/features-strip.png) |
| Newsletter artwork | [public/newsletter-banner.png](public/newsletter-banner.png) |
| Login hero artwork | [public/login-hero.png](public/login-hero.png) |
| Not-found illustration | [public/404-illustration.png](public/404-illustration.png) |

The repository does not contain separate screenshot files for the customer dashboard, cart, checkout, vendor dashboard, or product management screens. Those interfaces are the routes listed under [Project structure](#project-structure). Product photos under `public/products/` and `public/categories/` are catalog assets, not interface screenshots.

## Technology stack

Versions below are the versions declared in `package.json` unless a row says otherwise. `tech-stack.md` and `plan.md` still name a few older or different targets. Those differences are listed at the end of this document.

### Frontend

| Technology | Version in this repository | Role |
|---|---|---|
| Next.js | 15.5.28 | App Router UI and server |
| React | 18.3.1 | UI |
| TypeScript | 5.6.3 | Application language |
| Leaflet and React Leaflet | 1.9.4 and 4.2.1 | Maps |

### Backend

| Technology | Version in this repository | Role |
|---|---|---|
| Next.js Route Handlers | 15.5.28 | HTTP API under `app/api` |
| Zod | 4.6.7 | Request validation |
| Nodemailer | 10.2.1 | SMTP email |

### Database

| Technology | Role |
|---|---|
| MongoDB | Primary database. Approved production target is MongoDB Atlas. Local development uses a MongoDB replica set because financial and OTP flows call `prisma.$transaction`. |
| Separate audit database | Optional `AUDIT_MONGODB_URI` for insert-only audit events |

### ORM

| Technology | Version | Role |
|---|---|---|
| Prisma Client and Prisma CLI | 5.22.0 | Schema, client, and `prisma db push` |

Prisma Migrate is not used. There is no `prisma/migrations` directory. The provider in `prisma/schema.prisma` is `mongodb`.

### Authentication

| Technology | Version in this repository | Role |
|---|---|---|
| NextAuth.js | 4.24.15 | JWT sessions and credentials providers |
| bcryptjs | 3.0.3 | Password and OTP hashes |

### State management

| Technology | Version | Role |
|---|---|---|
| Zustand | 5.0.1 | Client language preference in `lib/i18n.ts` |

Zustand is an installed dependency. It is not the only client state mechanism. Cart and wishlist data in the marketplace UI also use browser storage.

### Styling and UI

| Technology | Version in this repository | Role |
|---|---|---|
| Tailwind CSS | 3.4.15 | Utility styling |
| Inter, Plus Jakarta Sans, Sometype Mono | `next/font` | Brand typography from `brand.md` |
| Lucide React | 0.460.0 | Icons |

Approved documents specify Tailwind CSS v4. The installed package is Tailwind CSS 3.4.

### File storage

| Technology | Role |
|---|---|
| Local or VPS filesystem | `UPLOAD_DIR`. Example production path in `.env.example` is `/var/www/anzaloti/uploads`. KYC uploads are served through application routes. |

### Background jobs and caching

| Technology | Status |
|---|---|
| Cron HTTP routes under `app/api/cron` | Implemented. Protected by `CRON_SECRET`. |
| Host crontab sample | `deploy/crontab.example` |
| Next.js data cache | Used by the framework. A separate cache server is not configured. |
| Email queue | In-process only, per `deploy/README.md` |

### Development tools

| Tool | Version | Command |
|---|---|---|
| ESLint | 8.57.1, with `eslint-config-next` 15.5.28 | `npm run lint` |
| Prettier | Configured in `.prettierrc` | No npm script is defined |
| Vitest | 4.1.12, with Vite 7.3.7 | `npm test` |
| tsx | 4.23.15 | Seed scripts |
| Sharp | 0.35.5 | Image processing at build and runtime |
| Sentry | `@sentry/nextjs` 10.76.2 | Optional error reporting |

Playwright is named in `plan.md` and `deploy/README.md`. It is not listed in `package.json`, and there is no Playwright config in the repository.

Husky is marked complete in `plan.md`. There is no `.husky` directory in the repository.

### Deployment and infrastructure

| Piece | Where it lives |
|---|---|
| GitHub Actions CI and SSH deploy | `.github/workflows/ci.yml` |
| PM2 process file | `ecosystem.config.json` |
| Nginx sample | `deploy/nginx/anzaloti.conf` |
| Production notes | `deploy/README.md` |
| Approved host | Hostinger VPS, Nginx, PM2, Certbot, Node.js 20 |

The workflow deploys only after the verify job succeeds on a push to `main`. The server must already contain the clone and a production `.env`. The workflow does not create secrets or run database migrations.

## System architecture

Anzaloti is a modular monolith. One Next.js application serves the storefront, admin portal, vendor portal, courier portal, and HTTP API. Prisma talks to MongoDB. SMTP sends mail. Files stay on the application host.

```mermaid
flowchart LR
  subgraph clients [Clients]
    Shopper[Shopper]
    Vendor[Vendor]
    Admin[Platform staff]
    Courier[Courier]
  end

  subgraph app [Next.js application]
    UI[App Router surfaces]
    MW[middleware.ts]
    API[Route handlers]
    LIB[lib domain modules]
  end

  subgraph data [Data and side effects]
    DB[(MongoDB)]
    AUDIT[(Audit database)]
    SMTP[Gmail SMTP]
    FILES[Upload directory]
  end

  Shopper --> UI
  Vendor --> UI
  Admin --> UI
  Courier --> UI
  UI --> MW
  MW --> API
  API --> LIB
  LIB --> DB
  LIB --> AUDIT
  LIB --> SMTP
  LIB --> FILES
```

### Surfaces

| Route group | Audience | Access |
|---|---|---|
| `app/(marketplace)` | Customers and guests | Public, with authenticated checkout and orders |
| `app/(admin)` | System Admin and System Staff | `middleware.ts` plus two-factor gate |
| `app/(vendor)` | Shop Owner and Shop Staff | `middleware.ts` |
| `app/(delivery)` | Courier | `middleware.ts` |
| `app/api` | All surfaces | Route handlers; admin, vendor, and delivery APIs are role-checked |

### Authentication and authorization

`middleware.ts` checks the NextAuth JWT for `/admin`, `/vendor`, `/delivery`, and the matching API prefixes. Domain services in `lib/` enforce shop scope, permissions, payouts, inventory, and catalog rules again on the server. Do not rely on the page UI alone.

### Database communication

`lib/prisma.ts` exports one Prisma Client for the Next.js process. The datasource URL is `MONGODB_URI`. Multi-document work that must succeed or fail together uses `prisma.$transaction`. That requires a replica set, which Atlas provides and a standalone local `mongod` does not.

## Project structure

```text
Anzaloti/
├── app/
│   ├── (marketplace)/          Customer storefront
│   ├── (admin)/admin/          Platform dashboard
│   ├── (vendor)/vendor/        Shop dashboard
│   ├── (delivery)/delivery/    Courier portal
│   ├── api/                    Route handlers
│   ├── login/                  Sign-in
│   ├── register/               Customer and vendor registration
│   └── dashboard/              Signed-in landing
├── components/                 Shared UI, including brand and admin chrome
├── lib/                        Auth, catalog, inventory, payouts, email, Prisma
├── prisma/schema.prisma        MongoDB models
├── types/                      Shared enums
├── tests/                      Vitest suites
├── scripts/                    Seed and local maintenance scripts
├── deploy/                     Nginx, cron, and PM2 helpers
├── public/                     Marketplace images and brand references
├── .github/workflows/ci.yml    CI and production deploy
├── ecosystem.config.json       PM2 app definition
├── Analysis.md                 Approved requirements
├── brand.md                    Approved brand system
├── tech-stack.md               Approved technology decisions
└── plan.md                     Implementation plan and phase status
```

| Path | Purpose |
|---|---|
| `app/(marketplace)` | Home, search, categories, products, shops, cart, checkout, orders, wishlist, deals, compare, about, and contact |
| `app/(admin)/admin` | Shops, products, categories, payments, earnings, disputes, couriers, roles, and security |
| `app/(vendor)/vendor` | Shop home, products, inventory, branches, orders, staff, documents, disputes, and earnings |
| `app/api/marketplace` | Public catalog and shop reads |
| `app/api/admin` | Platform mutations |
| `app/api/vendor` | Shop mutations |
| `app/api/cron` | Scheduled maintenance endpoints |
| `lib` | Business rules shared by routes |
| `tests` | Automated tests that do not require a browser runner |

Generated output such as `.next/` and dependencies in `node_modules/` are not part of the design.

## Database design

The application database is MongoDB, accessed only through Prisma. Models use `@db.ObjectId` and `@map("_id")`.

Prisma is generated with `npm run prisma:generate` and applied with `npm run prisma:push`. Push updates the Atlas or local schema from `schema.prisma`. It is not a migration history.

### Main models

| Area | Models |
|---|---|
| Identity | `User`, `Session`, `OtpToken`, `AuditEvent` |
| Shop | `Shop`, `ShopApplication`, `ShopDocument`, `ExtraDocumentRequest`, `ShopClosureEvent`, `Branch`, `ShopStaff`, `ShopStaffRole`, `PlatformStaffRole` |
| Catalog | `Category`, `CategoryAttribute`, `Product`, `ProductVariant`, `ProductImage` |
| Inventory | `StockLevel`, `StockMovement`, `InventoryTransfer`, `InventoryCount`, `RestockRecord` |
| Commerce | `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory` |
| Disputes | `Dispute`, `DisputeEvidence`, `DisputeRuling` |
| Money | `ManualPaymentRequest`, `Payment`, `Commission`, `VendorPayout`, `PayoutBatch`, `RefundRecord` |
| Delivery | `Courier`, `DeliveryRoute`, `CourierAssignment`, `ProofOfDelivery`, `CourierEarning`, `VehicleFleet` |
| Mail | `EmailLog`, `NotificationLog` |

### Important relationships

- A `Shop` belongs to an owner user id and has branches, staff, products, applications, and documents.
- A `Product` belongs to one shop and one category, and has variants and images.
- A `ProductVariant` is stocked through `StockLevel` rows keyed by variant and branch.
- An `Order` has items, status history, and can lead to a manual payment, commission, and payout records.
- A `User` has OTP tokens and sessions. Shop staff profiles point at a user. Platform staff can point at `PlatformStaffRole`.

`CustomRole` and `UserCustomRole` appear only as comments in `schema.prisma`. The live role records are `PlatformStaffRole` and `ShopStaffRole`.

A file named `prisma/dev.db` is present in the tree. The Prisma datasource does not use it. The running database is the MongoDB database named in `MONGODB_URI`.

## Getting started

### Prerequisites

- Node.js 20. CI uses Node.js 20.
- npm
- A MongoDB replica set. Use MongoDB Atlas, or a local `mongod` started with a replica set name. A standalone server will reject Prisma transactions.
- A Gmail account with an app password if you need real OTP and notification email.

### Clone and install

```bash
git clone https://github.com/zacky-taani/Anzaloti.git
cd Anzaloti
npm ci --legacy-peer-deps
```

`npm ci --legacy-peer-deps` matches CI. NextAuth declares an older optional Nodemailer peer, while this app sends mail with Nodemailer 10.

### Environment

```bash
copy .env.example .env
```

On macOS or Linux, use `cp .env.example .env`. Replace every placeholder. Do not commit `.env`.

### Database

Set `MONGODB_URI` to the replica set connection string. Then:

```bash
npm run prisma:generate
npm run prisma:push
```

Optional development seed scripts write sample users, shops, categories, and products. Read `scripts/seedInitialData.ts` before running them. Do not point them at a production database.

```bash
npm run seed
npm run seed:wholesale
```

### Development server

```bash
npm run dev
```

The app is served at [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

`npm run build` generates the Prisma Client and then runs `next build`. Production hosting on the VPS uses the standalone server through PM2. See [Deployment](#deployment).

## Environment variables

Never commit real values. `.env` is local. Production secrets belong on the server and in GitHub Actions secrets, not in git.

Placeholders below are examples, not working credentials.

### Required to boot the application

| Variable | Required | Visibility | Purpose | Example placeholder |
|---|---|---|---|---|
| `MONGODB_URI` | Required | Secret | Prisma MongoDB connection string. Must be a replica set. | `mongodb+srv://<user>:<password>@cluster.example.net/anzaloti` |
| `NEXTAUTH_SECRET` | Required in production | Secret | Signs NextAuth JWTs and trusted-device cookies | A random string of at least 32 characters |
| `NEXTAUTH_URL` | Required for correct auth URLs | Public site origin | Canonical application URL | `http://localhost:3000` |

`NEXTAUTH_SECRET` is optional for local development only because the process check throws when `NODE_ENV` is `production` and the variable is missing. Set it locally as well.

### Required for email and account security features

| Variable | Required | Visibility | Purpose | Example placeholder |
|---|---|---|---|---|
| `GMAIL_USER` | Required to send mail | Secret | SMTP account | `noreply@example.com` |
| `GMAIL_APP_PASSWORD` | Required to send mail | Secret | Google app password, not the mailbox password | `<16-character app password>` |
| `PAYOUT_ACCOUNT_ENCRYPTION_KEY` | Required for payout account storage | Secret | Separate 32-byte key, base64-encoded | `<base64 key>` |
| `TOTP_ENCRYPTION_KEY` | Required for authenticator secrets | Secret | Separate 32-byte key, base64-encoded | `<base64 key>` |
| `CRON_SECRET` | Required for cron routes | Secret | Bearer token for `app/api/cron` | `<random secret>` |

If `GMAIL_APP_PASSWORD` is missing or left as the local placeholder `local_dev_password`, OTP mail is not accepted by Gmail.

### Audit, uploads, and monitoring

| Variable | Required | Visibility | Purpose | Example placeholder |
|---|---|---|---|---|
| `AUDIT_MONGODB_URI` | Optional | Secret | Insert-only connection for `audit_events`. When unset, audit writes do not use this separate database. | `mongodb+srv://<audit-user>:<password>@cluster.example.net/anzaloti_audit` |
| `UPLOAD_DIR` | Optional | Server path | KYC and upload storage. Defaults are defined by the upload code when unset; production example is a VPS path. | `/var/www/anzaloti/uploads` |
| `REAPPLICATION_COOLDOWN_DAYS` | Optional | Configuration | Days before a rejected shop can apply again. Default in code is 7. | `7` |
| `SENTRY_DSN` | Optional | Secret | Server and edge Sentry DSN | `<dsn>` |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional | Public | Browser Sentry DSN. Anything with the `NEXT_PUBLIC_` prefix is exposed to the browser. | `<dsn>` |
| `SENTRY_ENVIRONMENT` | Optional | Configuration | Sentry environment name | `production` |
| `SENTRY_RELEASE` | Optional | Configuration | Server release name | `<git sha>` |
| `NEXT_PUBLIC_SENTRY_RELEASE` | Optional | Public | Browser release name | `<git sha>` |
| `SENTRY_ORG` | Optional | Configuration | Source-map upload organization | `<org slug>` |
| `SENTRY_PROJECT` | Optional | Configuration | Source-map upload project | `<project slug>` |
| `SENTRY_AUTH_TOKEN` | Optional | Secret | Source-map upload token. Never expose it to the browser. | `<token>` |

### Deployment secrets

These are GitHub Actions secrets, not application `.env` keys. They are required only for the deploy job.

| Secret | Purpose |
|---|---|
| `DEPLOY_HOST` | VPS hostname |
| `DEPLOY_USER` | SSH user |
| `DEPLOY_PRIVATE_KEY` | Private deploy key |
| `DEPLOY_KNOWN_HOSTS` | Verified host key |

### Script-only variables

`ADMIN_SEED_EMAIL`, `ADMIN_EMAIL`, `ADMIN_SEED_PASSWORD`, `ADMIN_PHONE`, `CONFIRM_FRESH_DB_SEED`, `MONGODB_URL`, `ALLOW_TEST_DB_WRITES`, `ALLOW_PHONE_INDEX_REBUILD`, `TEST_USER_EMAIL`, and `CHROME_PATH` are read by scripts under `scripts/`. They are not required to run the website. Do not set the confirmation flags against a database you cannot afford to change.

## Authentication and security

Sign-in has two credential providers in `lib/auth.ts`.

1. **Password.** The person submits email or phone and a password. Passwords are stored with bcrypt. The comparison rejects passwords longer than 72 bytes.
2. **Email OTP.** A 6-digit code is hashed and stored on `OtpToken` for 10 minutes. Gmail SMTP delivers it. The code is required when registration is still pending, when two-factor authentication is enabled, when the role is System Admin or System Staff, or when the browser is not a trusted device.

After a successful OTP, the server can set an httpOnly trusted-device cookie. A later password login on that browser can skip a new email code until the cookie expires or the password changes.

Other controls:

- Three failed attempts lock the account for 30 minutes (`lib/auth-security.ts`).
- JWT session max age is 30 minutes.
- System Admin and System Staff must finish TOTP setup before other admin pages. Secrets and recovery codes are encrypted with `TOTP_ENCRYPTION_KEY`.
- Vendor and courier route groups reject the wrong role.
- Payout account data uses `PAYOUT_ACCOUNT_ENCRYPTION_KEY`.
- Security-sensitive changes are written as `AuditEvent` records. Production should use a separate audit database user with insert-only access.

Registration creates a customer with `registrationPending` until the email code is consumed. Verification is not tied to a single browser.

## Application workflows

### Customer registration and verification

Implemented.

```mermaid
sequenceDiagram
  participant Person
  participant Register as POST /api/auth/register
  participant DB as MongoDB
  participant Mail as Gmail SMTP
  participant Login as email-otp provider

  Person->>Register: Name, email, password
  Register->>DB: Create user with registrationPending
  Register->>Mail: Send 6-digit code
  Person->>Login: Email and code
  Login->>DB: Mark code used and clear registrationPending
```

If SMTP rejects the message, the API returns an error telling the person to request a new code from the sign-in page. The account row may already exist.

### Customer login

Implemented.

```mermaid
flowchart TD
  A[Submit email or phone and password] --> B{Password valid and account active?}
  B -->|No| C[Failed attempt or lockout]
  B -->|Yes| D{Pending registration, staff 2FA, or untrusted device?}
  D -->|Yes| E[Send OTP and require the code]
  D -->|No| F[Issue session]
  E --> F
```

### Vendor onboarding

Implemented. A signed-in customer submits a shop application. Platform staff approve, reject, suspend, request documents, or close the shop. Shop status values live on the `Shop` model. Rejected applicants wait `REAPPLICATION_COOLDOWN_DAYS` before another application. The default is 7 days.

### Product approval

Implemented. New products and important edits stay out of the public catalog until an admin approves them. Approved products can remain visible while a later edit is pending. Stock quantity changes are excluded from that approval path.

### Order and payment lifecycle

Implemented as manual pay. The customer places an order, sees the delivery fee and total, and submits a mobile-money payment request. An administrator verifies or rejects it. Confirmation changes payment and order state inside a transaction. Refund and dispute records exist for later exceptions.

```mermaid
flowchart LR
  Cart[Cart] --> Checkout[Checkout]
  Checkout --> Order[Order PendingPayment]
  Order --> Request[ManualPaymentRequest]
  Request --> Review[Admin verifies]
  Review --> Paid[Payment confirmed]
  Paid --> Fulfill[Processing and delivery]
  Fulfill --> Done[Completed]
```

WaafiPay is the named mobile-money rail in the requirements. The software does not call a WaafiPay API.

### Inventory management

Implemented. Each sellable variant has stock at a branch: on hand, reserved, and in transit. Sales, restocks, transfers, counts, and adjustments write `StockMovement` rows with the actor and quantities. Vendor pages expose inventory, transfers, and counts.

### Delivery workflow

Implemented in schema, admin courier tools, the courier portal, and the handover API. A courier is assigned to a route, records proof of delivery, and can earn against the delivery. Automatic payout release after the dispute window is described in `deploy/README.md` as cron-driven, with withdrawals still requiring an administrator.

## Development guidelines

These notes follow the repository as it exists. They are not a separate style-guide package.

- TypeScript is strict. Path aliases are `@/*`, `@types/*`, and `@lib/*`.
- Keep database access in server code: route handlers and modules under `lib/`. Do not import Prisma into client components.
- Validate request bodies with Zod where the route already does so, and return the existing `{ success, error }` JSON shape.
- Put shared business rules in `lib/` rather than copying them into each page.
- UI copy that customers and vendors see should have English and Af-Soomaali where neighboring screens already do.
- Use the brand colors and typefaces documented in `brand.md`. Current primary blue in the marketplace UI is `#2F4EFF`. `plan.md` also records an earlier token `#03045E`. Do not introduce a third palette.
- Do not log secrets, OTP codes, or connection strings.
- Financial and stock changes belong inside `prisma.$transaction`.
- Tests live in `tests/` and run with Vitest. Add a test next to the behavior you change when that area already has one.

### Git workflow

`main` is the production branch. Pull requests run the verify job. A push to `main` can deploy.

```bash
git checkout -b your-change
git add -p
git commit
git push -u origin your-change
```

Open a pull request against `main`. Do not force-push `main`. Do not commit `.env`.

## Testing and quality assurance

| Check | Command | What it runs |
|---|---|---|
| Unit and integration tests | `npm test` | Vitest, `tests/*.test.ts` |
| Typecheck | `npx tsc --noEmit` | Used in CI. No npm script. |
| Lint | `npm run lint` | `next lint` |
| Production build | `npm run build` | Prisma generate and Next.js build |

CI on every push to `main` and on pull requests runs install, Prisma generate, typecheck, lint, test, and build. The CI database URL is a local MongoDB address used only in that workflow.

Current test files cover auth security, OTP, RBAC, staff, shops, branches, catalog, inventory, orders and payments, delivery, payouts, two-factor authentication, audit logging, cron authorization, and a smoke test.

Playwright end-to-end tests are not installed. `deploy/README.md` still asks for Playwright journeys before launch. That step is manual until a runner is added.

## Deployment

Production deployment is documented and automated, and it still depends on infrastructure that this repository does not create.

Implemented in the repository:

- Standalone Next.js output.
- `ecosystem.config.json` starts `.next/standalone/server.js` under PM2 on `127.0.0.1:3000` in production.
- `.github/workflows/ci.yml` verifies the build and, on `main`, SSHs to the host, fast-forwards `main`, installs, builds, and reloads PM2.
- `deploy/nginx/anzaloti.conf`, `deploy/crontab.example`, and `deploy/configure-pm2-logrotate.sh` are host setup files.
- `deploy/README.md` is the operator runbook.

You still provide:

- An Ubuntu VPS with Node.js 20, Nginx, PM2, Certbot, and Git.
- DNS, TLS, and a production `.env` with mode `600`.
- A MongoDB Atlas cluster limited to the VPS address, plus a separate audit database user.
- GitHub environment `production` with the deploy secrets and required reviewers.
- Sentry projects if monitoring is turned on.

The deploy job does not run `prisma db push`. Apply schema changes deliberately against the production cluster.

`plan.md` marks Phase 15 as codebase-ready and Phase 16 as configured for PM2, Sentry, and Atlas backups. Sentry is wired in code and stays inactive until DSN values are set. Atlas backup policies are configured in Atlas, not in this repo.

## Roadmap

Phase status is taken from `plan.md`. "Completed" there means the phase was checked off in the plan. It does not mean every sentence in `Analysis.md` has a matching test.

| Phase | Name | Plan status |
|---|---|---|
| 0–14 | Setup through testing and security hardening | Completed |
| 15 | Deployment and go-live | Codebase ready. Runbook and scripts are in the repo. The VPS, Atlas project, and DNS are outside the repo. |
| 16 | Maintenance and monitoring | PM2 and Sentry hooks are configured. Sentry and Atlas alerts still need values in their own consoles. |

Not in the current product, by approved decision or by missing code:

- Native mobile apps. `tech-stack.md` defers them.
- WaafiPay server-side charging.
- Playwright in the test script.
- A durable email or payout worker separate from the web process.

## Contribution guidelines

1. Clone the repository and follow [Getting started](#getting-started).
2. Create a branch from `main`.
3. Keep the change limited to the behavior you intend to change.
4. Run `npm test` and `npm run lint`. For UI or API changes, also run `npx tsc --noEmit`.
5. Push the branch and open a pull request. CI must pass before merge.
6. Do not commit secrets, `.env`, uploaded KYC files, or local database files.

There is no separate contributor license agreement or code-of-conduct file in the repository.

## License and contact

No license file is present. All rights are reserved by the copyright holder until a license is added.

No official support email, phone number, or social account is specified in the repository. The public contact page is the in-app route `/contact`.

## Approved documents and implementation notes

Read these before changing product behavior:

| Document | What it decides |
|---|---|
| [Analysis.md](Analysis.md) | Requirements, roles, orders, payments, delivery, and security |
| [brand.md](brand.md) | Name, voice, color, and typography |
| [tech-stack.md](tech-stack.md) | Approved technologies |
| [plan.md](plan.md) | Phase plan and checklist |
| [deploy/README.md](deploy/README.md) | Production runbook |

Where those documents and `package.json` disagree, the installed code is what runs:

| Topic | Approved document | This repository |
|---|---|---|
| Next.js | 14 or newer | 15.5.28 |
| NextAuth | v5 in `plan.md` and `tech-stack.md` | 4.24.15 |
| Tailwind CSS | v4 | 3.4.15 |
| End-to-end tests | Playwright | Not installed. Vitest is installed. |
| Primary blue | `#03045E` in the plan token list and `#2F4EFF` in `brand.md` | Marketplace UI uses `#2F4EFF` |
