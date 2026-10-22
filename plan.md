# Anzaloti — Full Implementation Plan

## Document status

- **Project:** Anzaloti — multi-vendor e-commerce marketplace
- **Document:** `plan.md`
- **Current SDLC phase:** Planning (Step 4 in Project Roadmap)
- **Status:** Active — Implementation roadmap based on `Analysis.md`, `brand.md`, and `tech-stack.md`
- **Source documents:** [`Analysis.md`](./Analysis.md) · [`brand.md`](./brand.md) · [`tech-stack.md`](./tech-stack.md)

---

## 1. Plan Overview

This document is the single authoritative implementation plan for the Anzaloti platform. It converts all agreed requirements (`Analysis.md`), brand decisions (`brand.md`), and technology decisions (`tech-stack.md`) into a sequenced, phase-by-phase, task-by-task execution roadmap.

### 1.1 Guiding Rules for Implementation

1. **No coding begins before system design is authorized.** Each phase must be reviewed before the next begins.
2. **No technology substitutions** — all stack choices are locked in `tech-stack.md`. Any change requires a formal revision of that document.
3. **Security-first** — every feature must be built with the RBAC, isolation, and audit controls agreed in `Analysis.md §11`.
4. **Atomic financial operations** — all payment, payout, commission, and inventory moves use `prisma.$transaction([...])` with MongoDB Atlas replica set.
5. **Bilingual by default** — every user-facing string must support EN / Af-Soomaali from the first build, not added later.
6. **Manual Pay first** — no WaafiPay API integration; all payment flows are manual confirmation by admin as defined in `tech-stack.md §5`.

### 1.2 Tech Stack Snapshot (Reference)

| Layer | Choice |
|---|---|
| Frontend + Backend | Next.js 14+ (App Router, TypeScript) |
| Styling | TailwindCSS v4 + brand tokens |
| State | Zustand |
| Database | MongoDB Atlas + Prisma ORM |
| Auth | NextAuth.js v5 (email OTP) |
| Email | Nodemailer + Gmail SMTP |
| Payments | Manual Pay (WaafiPay methods displayed; admin confirms) |
| File Storage | Hostinger VPS (`/var/www/anzaloti/uploads`) |
| Hosting | Hostinger VPS (Nginx + PM2 + Certbot) |
| CI/CD | GitHub Actions + SSH deploy |
| Testing | Vitest (unit) + Playwright (E2E) |

---

## 2. Project Phases Summary

| Phase | Name | Deliverable | Depends On | Status |
|---|---|---|---|---|
| **0** | Project Setup & Foundations | Repo, dev environment, design tokens | — | **Completed** |
| **1** | Authentication & RBAC Core | Login, OTP, session, role engine | Phase 0 | **Completed** |
| **2** | Seller Onboarding & Shop Lifecycle | Registration, KYC, shop approval flows | Phase 1 | In Progress |
| **3** | Branch Management | Branch CRUD, GPS, plan limits | Phase 2 |
| **4** | Product Catalogue & Categories | Products, variants, SKUs, admin approval | Phase 3 |
| **5** | Inventory Management | Stock tracking, transfers, counting, restocking | Phase 4 |
| **6** | Customer Marketplace (Storefront) | Public catalog, cart, checkout, search | Phase 4 |
| **7** | Orders & Fulfillment | Order lifecycle, cancellations, returns, disputes | Phase 6 |
| **8** | Payment — Manual Pay Flow | Payment request, admin verification, email confirm | Phase 7 |
| **9** | Commissions, Payouts & Finance | Commission engine, payout scheduler, ledger | Phase 8 |
| **10** | Anzaloti-Delivery (Fleet & Dispatch) | Courier ops, dispatch, OTP handover, POD | Phase 7 |
| **11** | Notifications & Email System | Nodemailer, transactional emails, email log | Phase 1 |
| **12** | Admin Dashboard | Platform-wide dashboards, tools, analytics | Phase 9 |
| **13** | Vendor Dashboard | Vendor-facing dashboards, reports, payout center | Phase 9 |
| **14** | Testing & Security Hardening | Vitest unit, Playwright E2E, security audit | All phases |
| **15** | Deployment & Go-Live | VPS setup, Atlas prod cluster, CI/CD pipeline | Phase 14 |
| **16** | Maintenance & Monitoring | PM2 + Sentry, Atlas backup, post-launch ops | Phase 15 |

---

## 3. Phase 0 — Project Setup & Foundations

**Goal:** Establish the monorepo, CI/CD pipeline, design token system, shared types, and local development environment before writing any feature code.

### 0.1 Repository & Tooling Setup

- [x] Initialize Next.js 14 monorepo with TypeScript strict mode (`npx create-next-app@latest`)
- [x] Configure `tsconfig.json` with `"strict": true` and path aliases (`@/`, `@types/`, `@lib/`)
- [x] Install and configure TailwindCSS with CSS variable design tokens from `brand.md §3`
- [x] Set up `next/font` loading for Inter, Plus Jakarta Sans, and Sometype Mono
- [x] Install ESLint (Next.js rules), Prettier, and configure `.eslintrc` + `.prettierrc`
- [x] Set up Husky + lint-staged / code formatting config
- [x] Install Vitest and Playwright; configure test runners (Smoke test suite passing)
- [x] Install Prisma + `@prisma/client`; initialize `schema.prisma` with `provider = "mongodb"`

### 0.2 Design Token System (TailwindCSS v4)

Based on `brand.md §3`, configure all color tokens in `globals.css`:

- [x] `--color-primary: #3B59E4` (Royal Cobalt Blue)
- [x] `--color-accent-orange: #FE974A` (Warm Coral / Amber)
- [x] `--color-accent-green: #34BF87` (Fresh Mint Emerald)
- [x] `--color-danger: #FF4747` (Critical / Destructive)
- [x] `--color-dark-base: #02061D` (Deep Slate / Navy)
- [x] `--color-pure-white: #FFFFFF`
- [x] Light mode surface tokens (`#F4F5F7` bg, `#FFFFFF` card, `#6F767E` muted text)
- [x] Dark mode surface tokens (`#111315` bg, `#1A1D1F` card, `#272B30` border)
- [x] Typography scale tokens from `brand.md §4.2`
- [x] Status pill token variants (Pending orange, Processing green, Canceled red)

### 0.3 App Router Directory Structure

Set up the four surfaces defined in `tech-stack.md §2.3`:

```text
/app
  /(marketplace)          → Customer storefront (public)
  /(admin)                → System Admin + System Staff dashboard
  /(vendor)               → Shop Owner + Shop Staff dashboard
  /(delivery)             → Anzaloti-Delivery courier operations
  /api/                   → Next.js Route Handlers
/components               → Shared UI components
/lib                      → Utilities, Prisma client, email helpers
/types                    → Shared TypeScript interfaces and enums
/prisma                   → schema.prisma
```

- [x] Create route groups with placeholder layout files for all four surfaces
- [x] Configure `middleware.ts` for route-level RBAC enforcement
- [x] Create `lib/prisma.ts` singleton (global Prisma client for dev/prod)

### 0.4 MongoDB Atlas Setup

- [x] Create Atlas schema configuration (`prisma/schema.prisma`)
- [x] Configure database environment variables (`.env` and `.env.example`)
- [x] Prisma Client successfully generated and mapped

### 0.5 CI/CD Pipeline

- [x] Deferred to Phase 15 per user instruction

### 0.6 Shared Types & Enums

Define in `/types` directory (referenced by all layers):

- [x] User role enums: `SystemAdmin`, `SystemStaff`, `ShopOwner`, `ShopStaff`, `Courier`, `Customer`
- [x] Shop state enums: `Pending`, `Approved`, `Rejected`, `Suspended`, `Closed`
- [x] Order state enums: `PendingPayment`, `Paid`, `Processing`, `ReadyForPickup`, `Delivered`, `Completed`, `Cancelled`, `Expired`
- [x] Payment state enums: `Pending`, `PendingVerification`, `Confirmed`, `Failed`, `Refunded`
- [x] Stock movement type enums: `Sale`, `Restock`, `TransferOut`, `TransferIn`, `Adjustment`, `WriteOff`

---

## 4. Phase 1 — Authentication & RBAC Core

**Goal:** Implement the authentication system (email OTP), session management, and the custom two-tier RBAC engine that gates all subsequent features.

### 1.1 Prisma Schema — Identity & Auth Domain

- [x] `User` — id, email, name, role (enum), isActive, shopId?, courierId?, createdAt
- [x] `Session` — NextAuth.js adapter session model
- [x] `OtpToken` — userId, token (hashed), expiresAt, used (boolean)
- [x] `CustomRole` — id, name, tier (Platform | Shop), permissions (JSON), shopId?
- [x] `RolePermission` — roleId, permissionKey (enum string)
- [x] `UserCustomRole` — userId, customRoleId, branchIds[] (for Shop Staff scoping)

### 1.2 NextAuth.js Configuration

- [x] Install `next-auth` and configure `lib/auth.ts` + `/app/api/auth/[...nextauth]/route.ts`
- [x] Create **custom credentials provider** for email + OTP flow:
  - User submits email address
  - System generates a 6-digit OTP, stores hashed in `OtpToken` with 10-minute TTL
  - Nodemailer sends OTP email via Gmail SMTP
  - User submits OTP; system verifies hash and issues JWT session
- [x] Configure JWT session strategy with 30-minute inactivity expiry
- [x] Configure session callbacks to embed `role`, `shopId`, `customRoleId` into JWT

### 1.3 RBAC Middleware & Permission Engine

- [x] Build `lib/rbac.ts` — permission checking utility:
  - `hasPermission(session, permissionKey): boolean`
  - `hasBranchAccess(session, branchId): boolean`
  - `requireRole(session, ...roles): void` (throws 403 if not authorized)
- [x] Configure `middleware.ts` to protect route groups:
  - `/(admin)` → requires `SystemAdmin` or `SystemStaff`
  - `/(vendor)` → requires `ShopOwner` or `ShopStaff`
  - `/(delivery)` → requires `Courier`
  - `/(marketplace)` → public (with optional `Customer` auth for cart/orders)
- [x] Enforce **immediate session revocation** on role change (invalidate existing JWT)

### 1.4 Email OTP System (Nodemailer)

- [x] Create `lib/email.ts` — Nodemailer transport configured with Gmail SMTP (`GMAIL_USER`, `GMAIL_APP_PASSWORD`)
- [x] Build email templates (bilingual EN / Af-Soomaali) for OTP verification and welcome
- [x] Create `/api/auth/send-otp` Route Handler
- [x] Create `/api/auth/verify-otp` Route Handler
- [x] Log all sent emails to `EmailLog` collection

### 1.5 Auth UI Pages

Apply brand design system (dark + light mode, Inter font, brand colors):

- [x] `/login` — Email input + OTP entry form (bilingual)
- [x] `/register` — New user registration (Customer and Vendor flows)
- [x] Redirect logic: post-login route each role to their correct surface

---

## 5. Phase 2 — Seller Onboarding & Shop Lifecycle

**Goal:** Implement vendor registration, the KYC application workflow, shop approval/rejection by admin, and all shop lifecycle state transitions (`Analysis.md §4`).

### 2.1 Prisma Schema — Seller & Shop Domain

- [x] `Shop` — id, ownerId, name, slug, state (enum), plan (Starter|Standard|Premium), createdAt
- [x] `ShopApplication` — id, shopId, submittedAt, status, rejectionReason?, attemptNumber (max 3), rejectedAt?
- [x] `ShopDocument` — applicationId, documentType, fileUrl, uploadedAt
- [x] `ExtraDocumentRequest` — shopId, requestedBy (adminId), reason, deadline, submittedAt?, status

### 2.2 Vendor Registration Flow

- [x] `/register/vendor` — Multi-step form: personal details → shop details → document upload
- [x] Document upload handler: save files to `/uploads/kyc/` (`/api/uploads/kyc`)
- [x] On submit: create `Shop` (state: `Pending`) + `ShopApplication` (attempt #1)
- [x] Send confirmation email to vendor; send notification email to admin

### 2.3 Admin Shop Approval Workflow

Following `Analysis.md §4.1 & §4.4`:

- [x] Admin dashboard: list all pending applications with document viewer (`/admin/shops`)
- [x] `/api/admin/shops/[id]/approve` — Set shop state to `Approved`; email vendor
- [x] `/api/admin/shops/[id]/reject` — Set state to `Rejected`; log exact `rejectedAt` timestamp; enforce 7-day wait; email vendor with reason
- [x] Reapplication gate: block 4th submission; enforce 7-day cooldown
- [x] `/api/admin/shops/[id]/suspend` — Set to `Suspended`; restrict selling; keep dashboard accessible
- [x] `/api/admin/shops/[id]/close` — Mandatory reason required; immediate unpublish; 14–30 day payout hold; requires Super-Admin for reopening

### 2.4 Extra Document Request Flow

Following `Analysis.md §4.4 item 1`:

- [x] Admin sends document request with reason + deadline (`ExtraDocumentRequest` & `/api/admin/shops/[id]/request-docs`)
- [x] Vendor sees request on dashboard with deadline countdown
- [ ] If deadline missed: auto-suspend shop via cron job
- [ ] If documents submitted in time: request marked fulfilled, review continues

### 2.5 Product Approval System

Following `Analysis.md §4.3`:

- [ ] All new products marked `PendingApproval` on creation
- [ ] Important edits (name, price, description, images, category, condition) trigger reapproval
- [ ] Previously approved version stays live while edit is under review
- [ ] `/api/admin/products/[id]/approve` and `/reject`
- [ ] Stock quantity edits bypass approval flow entirely

---

## 6. Phase 3 — Branch Management

**Goal:** Implement multi-branch creation, GPS coordinates, plan-based limits, staff assignment, and branch lifecycle controls (`Analysis.md §5`).

### 3.1 Prisma Schema — Branch Domain

- [ ] `Branch` — id, shopId, name, address, phone, openingHours (JSON), branchCode (unique per shop), gpsLat, gpsLng, managerId?, isActive, createdAt
- [ ] `ShopStaff` — id, userId, shopId, branchIds[], customRoleId, isActive
- [ ] `ShopStaffRole` — id, name, shopId, permissions (JSON array of permission keys)

### 3.2 Branch CRUD API

Following `Analysis.md §5.2`:

- [ ] `/api/vendor/branches` POST — Create branch; enforce plan-based limit (Starter: 1, Standard: 3, Premium: 10)
- [ ] `/api/vendor/branches/[id]` PATCH — Update branch details
- [ ] `/api/vendor/branches/[id]/deactivate` — Block new checkouts; keep active orders running; mark stock inactive
- [ ] `/api/vendor/branches/[id]/reactivate` — Self-service toggle; no admin approval required
- [ ] Auto-generate branch code: `[SHOP-CODE]-BR01`, `[SHOP-CODE]-BR02`, etc. (editable if unique)

### 3.3 Staff Assignment & Branch Scoping

- [ ] `/api/vendor/staff` — Invite staff member by email; assign role + branch(es)
- [ ] Server-side enforcement: all queries for `ShopStaff` filter by `branchIds`; cross-branch access returns 403
- [ ] Immediate effect: role/permission changes invalidate active staff sessions

---

## 7. Phase 4 — Product Catalogue & Categories

**Goal:** Implement the full product catalogue, variant system, SKU management, category attribute schemas, and the admin product approval workflow (`Analysis.md §6`).

### 4.1 Prisma Schema — Catalog Domain

- [ ] `Category` — id, name (EN + SO), parentId?, attributeSchema (JSON), createdAt
- [ ] `CategoryAttribute` — id, categoryId, key, label (EN + SO), type (text|number|select|boolean|date), required, options[]
- [ ] `Product` — id, shopId, categoryId, name (EN + SO), description (EN + SO), condition, status, approvedVersion (JSON snapshot), pendingEditVersion (JSON?), createdAt
- [ ] `ProductVariant` — id, productId, sku (unique per shop), barcode?, price, compareAtPrice?, attributes (JSON), isActive
- [ ] `ProductImage` — id, productId, variantId?, fileUrl, isPrimary, sortOrder

### 4.2 Admin Category Builder

- [ ] `/admin/categories` — Admin CRUD for category hierarchy
- [ ] Dynamic attribute schema builder: add/edit/delete attributes per category
- [ ] Attribute configuration: key, label (bilingual), data type, required toggle, select options

### 4.3 Product Listing (Vendor)

- [ ] Multi-step product form: basic info → variants → images → submit for approval
- [ ] Auto-generate SKU on variant creation: `[SHOP-PREFIX]-[CAT]-[PROD-ID]-[VAR-ID]`
- [ ] Barcode field: optional, validated against EAN-13 / UPC-A; unique per shop
- [ ] Expiry date / batch tracking: shown only for applicable categories (food, medicine, cosmetics)
- [ ] Image upload: product-level and variant-level, stored on Hostinger VPS

---

## 8. Phase 5 — Inventory Management

**Goal:** Implement branch-level stock tracking, stock reservations, low-stock alerts, inter-branch transfers, physical counting, and restocking (`Analysis.md §7 & §8`).

### 5.1 Prisma Schema — Inventory Domain

- [ ] `StockLevel` — id, productVariantId, branchId, quantity (available), inTransit, reserved, lowStockThreshold, allowBackorders
- [ ] `StockMovement` — id, variantId, branchId, movementType (enum), quantityBefore, quantityAfter, delta, actorId, reason, createdAt
- [ ] `InventoryTransfer` — id, shopId, sourceBranchId, destBranchId, status (Requested|Approved|Dispatched|Received|Cancelled), requestedBy, approvedBy?, items (JSON), createdAt
- [ ] `InventoryCount` — id, branchId, conductedBy, items (JSON), status, createdAt
- [ ] `RestockRecord` — id, branchId, variantId, quantity, supplier?, receivedBy, date, notes

### 5.2 Stock Reservation Engine

Following `Analysis.md §7.2 item 1`:

- [ ] On checkout initiation: atomically reserve stock (decrement `available`, increment `reserved`)
- [ ] 15-minute timeout worker: if order stays `PendingPayment`, release reservation
- [ ] If payment `Processing`: extend hold up to 30 minutes
- [ ] On payment confirmed: write `StockMovement` of type `Sale`
- [ ] On cancellation: release reservation back to `available`

### 5.3 Inter-Branch Stock Transfer (3-Stage Model)

Following `Analysis.md §7.2 item 3`:

- [ ] **Stage 1 (Approved):** Deduct from Source `available`, add to `inTransit`
- [ ] **Stage 2 (Dispatched):** Physical movement; no stock change
- [ ] **Stage 3 (Received):** Deduct from `inTransit`, add to Destination `available`
- [ ] **Cancellation:** Move `inTransit` back to Source `available`
- [ ] All wrapped in `prisma.$transaction([...])`

### 5.4 Physical Stock Counting

Following `Analysis.md §7.2 item 4`:

- [ ] Minor variance (< $50 or < 5 units): Branch Manager approves → immediate adjustment
- [ ] Major variance (≥ $50): Flags for Shop Owner approval before update
- [ ] All adjustments written as immutable `StockMovement` records

### 5.5 Low-Stock Alerts

- [ ] PM2 cron job: check all `StockLevel` where `available ≤ lowStockThreshold`
- [ ] Send email to Shop Owner + assigned Branch Manager via Nodemailer

---

## 9. Phase 6 — Customer Marketplace (Storefront)

**Goal:** Build the public-facing customer marketplace: product browsing, shop pages, search, cart, and checkout flow (`Analysis.md §9`).

### 6.1 Prisma Schema — Cart Domain

- [ ] `Cart` — id, customerId?, sessionId (guest carts), items[], updatedAt
- [ ] `CartItem` — id, cartId, productVariantId, quantity, branchId

### 6.2 Marketplace Pages (SSR / RSC)

- [ ] `/` — Homepage: featured categories, promoted shops, trending products
- [ ] `/category/[slug]` — Category page with dynamic attribute filters
- [ ] `/shop/[slug]` — Shop storefront with trust badges and branch selector
- [ ] `/product/[slug]` — Product detail: variants, images, stock status, delivery estimate
- [ ] `/search` — Full-text search results with filters

### 6.3 Trust Badges (`brand.md §7`)

- `Verified Merchant` (blue checkmark — KYC approved)
- `Official Store` (gold crown — brand flagship)
- `Anzaloti Express` (orange lightning — same-day dispatch)
- `Top Rated Seller` (emerald star — ≥ 4.8 rating, >100 orders, <1% dispute rate)

### 6.4 Cart & Checkout

Following `Analysis.md §9.2`:

- [ ] Multi-shop cart: group items by shop; show per-shop subtotals
- [ ] Delivery selection: `Anzaloti-Delivery` or `Pickup` per shop order
- [ ] Display total breakdown BEFORE confirming: subtotal + delivery fees
- [ ] On "Place Order": create one `Order` per shop; set each to `PendingPayment`; reserve stock atomically
- [ ] Bilingual language toggle (EN / Af-Soomaali) in all UI

---

## 10. Phase 7 — Orders & Fulfillment

**Goal:** Implement the full order lifecycle, cancellations, returns, and the dispute system (`Analysis.md §9.3, §9.4`).

### 7.1 Prisma Schema — Orders Domain

- [ ] `Order` — id, customerId, shopId, branchId, status (enum), deliveryMethod, deliveryFee, subtotal, commissionProduct, commissionDelivery, vendorNet, createdAt
- [ ] `OrderItem` — id, orderId, productVariantId, quantity, unitPrice, isBackordered
- [ ] `OrderStatusHistory` — id, orderId, status, changedBy, note, createdAt
- [ ] `Dispute` — id, orderId, raisedBy, shopResponse?, adminRuling?, status, createdAt
- [ ] `DisputeEvidence` — id, disputeId, fileUrl, uploadedBy, uploadedAt
- [ ] `DisputeRuling` — id, disputeId, ruledBy, outcome, notes, ruledAt

### 7.2 Order Status Machine

```text
PendingPayment → Paid → Processing → ReadyForPickup/Delivery → Delivered → Completed
     ↓               ↓
  Expired         Cancelled
```

- [ ] 15-minute expiry worker: auto-expire `PendingPayment` orders; release stock
- [ ] Each status change writes immutable `OrderStatusHistory` record
- [ ] Customer email notification on every status change

### 7.3 Cancellation & Returns (`Analysis.md §9.4`)

- [ ] Customer can cancel freely before `Processing`; shop approval required after
- [ ] Item unavailability post-payment: customer chooses Replacement or Refund (never forced)
- [ ] Customer initiates return (damaged / incorrect / not-as-described)
- [ ] Shop responds within 48 hours; if disputed → Admin arbitration
- [ ] One unified Anzaloti return policy across all shops

### 7.4 Auto-Completion (`Analysis.md §9.6`)

- [ ] After delivery confirmed: 48-hour dispute window begins
- [ ] After 48 hours with no dispute: PM2 cron auto-transitions order to `Completed`

---

## 11. Phase 8 — Payment — Manual Pay Flow

**Goal:** Implement the full Manual Pay flow as defined in `tech-stack.md §5`.

### 8.1 Prisma Schema — Payment Domain

- [ ] `ManualPaymentRequest` — id, orderId, method (EVCPlus|ZAAD|SAHAL), merchantNumber, referenceCode, amount, screenshotUrl?, status (Pending|UnderReview|Confirmed|Rejected), submittedAt, reviewedBy?, reviewedAt?, notes?
- [ ] `Payment` — id, orderId, amount, method, status, confirmedBy, confirmedAt, createdAt
- [ ] `Commission` — id, orderId, productCommission (3%), deliveryCommission (2%), total, createdAt
- [ ] `VendorPayout` — id, shopId, orderId, netAmount, status (Held|Released), releaseDate?

### 8.2 Payment Screen (Customer)

- [ ] Show three payment method cards: EVC Plus, ZAAD, SAHAL (styled with brand colors)
- [ ] On selection: display payment instructions (merchant number + reference code + amount + bilingual steps)
- [ ] "I've Paid" button: collect optional screenshot; create `ManualPaymentRequest` (status: `Pending`)
- [ ] Email customer: "Payment under review"

### 8.3 Admin Payment Verification Queue

- [ ] Admin sees list of pending manual payment requests
- [ ] View: order, method, reference code, amount, screenshot
- [ ] Admin verifies in WaafiPay merchant portal externally
- [ ] Admin enters receipt ID → confirm: `Order.status = Paid`; calculate `Commission`; email customer
- [ ] Reject: email customer with reason; release reserved stock

### 8.4 Commission Calculation (`Analysis.md §10.2`)

- [ ] Product commission: 3% of product subtotal (per shop order)
- [ ] Delivery commission: 2% of delivery fee (0 if pickup)
- [ ] Write `Commission` record transactionally with payment confirmation

---

## 12. Phase 9 — Commissions, Payouts & Finance

**Goal:** Implement vendor payout scheduling, payout holds, weekly settlements, and financial ledger records (`Analysis.md §10.4, §10.7`).

### 9.1 Prisma Schema — Finance Domain

- [ ] `PayoutBatch` — id, batchDate, processedBy, totalVendors, totalAmount, status, createdAt
- [ ] `RefundRecord` — id, orderId, amount, reason, status (Pending|Approved|Rejected|Completed|Failed), retryCount, createdAt

### 9.2 Payout Release Logic

- [ ] `VendorPayout` created with `status = Held` when order is paid
- [ ] After 48-hour post-delivery window with no dispute: `status → Released`
- [ ] Held if: unresolved dispute, active return, or pending cancellation

### 9.3 Weekly Payout Scheduler (PM2 Cron)

- [ ] Every Monday: query all `VendorPayout` with `status = Released`, net ≥ $50, order = `Completed`
- [ ] Group by vendor → create `PayoutBatch`
- [ ] Send payout notification email to each vendor with breakdown
- [ ] On-demand withdrawal: vendor requests from dashboard (if ≥ $50 available)

### 9.4 Data Retention Cron Jobs (`Analysis.md §10.7 item 3`)

- [ ] Financial, tax, payout records: retain **7 years**
- [ ] Orders and fulfillment history: retain **5 years**
- [ ] Audit trails and security events: retain **2 years**
- [ ] Temporary OTP / verification data: purge after **90 days**

### 9.5 Refund Processing

- [ ] Idempotent retry (max 3 attempts, exponential backoff)
- [ ] Statuses: `Pending → Approved → Completed` or `Rejected` or `Failed`
- [ ] Email customer on each status change

---

## 13. Phase 10 — Anzaloti-Delivery (Fleet & Dispatch)

**Goal:** Implement courier operations: onboarding, shift management, dispatch, OTP delivery handover, and proof of delivery (`Analysis.md §3.4`).

### 10.1 Prisma Schema — Delivery Domain

- [ ] `Courier` — id, userId, status (Offline|Online|OnRoute), vehicleClass, licenseNumber, vehiclePlate, tier, walletBalance, createdAt
- [ ] `DeliveryRoute` — id, orderId[], courierId?, status, pickupBranchIds[], deliveryAddress, estimatedFee, createdAt
- [ ] `CourierAssignment` — id, routeId, courierId, assignedAt, acceptedAt?, declinedAt?, declineReason?
- [ ] `ProofOfDelivery` — id, routeId, deliveryOtp, otpEnteredAt?, photoUrl?, gpsLat?, gpsLng?, status
- [ ] `CourierEarning` — id, courierId, routeId, baseFee, distanceFee, multiBranchBonus, surgeFee, total, settledAt?
- [ ] `VehicleFleet` — id, plate, vehicleClass, assignedCourierId?

### 10.2 Courier Onboarding & KYC

- [ ] Courier registration: National ID, driver's license, vehicle registration, mobile-money account
- [ ] Admin KYC review and activation
- [ ] Tier progression: `Active → VerifiedPro (100+ deliveries, ≥4.8 rating) → EliteCaptain (500+, <0.5% incident)`

### 10.3 Dispatch Engine

Following `Analysis.md §3.4.4`:

- [ ] When order is `ReadyForPickup/Delivery`: find nearest available courier (GPS distance, vehicle capacity)
- [ ] Push dispatch offer card: branch, destination, cargo, earnings
- [ ] 60-second acceptance timer; decline → auto-cascade to next courier

### 10.4 Multi-Shop Route Consolidation (`Analysis.md §3.4.6`)

- [ ] Same geographic zone + matching preparation: consolidate into single courier route (multi-stop)
- [ ] Combined delivery discount applied to customer fee

### 10.5 Doorstep OTP Handover (`Analysis.md §3.4.7`)

- [ ] Customer receives 4-digit OTP via email and in-app on dispatch
- [ ] Courier enters OTP at doorstep → atomic update: Order → `Delivered`; `CourierEarning` created; 48-hour dispute window begins; GPS logged

### 10.6 Courier Wallet & Payouts

- [ ] Earnings: Base fee + Distance fee + Multi-branch bonus + Surge fee
- [ ] Weekly automated payout to EVC Plus / ZAAD / SAHAL
- [ ] On-demand cashout: minimum $10

---

## 14. Phase 11 — Notifications & Email System

**Goal:** Build the full transactional email system using Nodemailer + Gmail SMTP.

### 11.1 Email Templates (Bilingual EN / Af-Soomaali)

Design and build HTML email templates for:

- [ ] OTP Verification
- [ ] Welcome (Customer / Vendor / Courier)
- [ ] Shop Application Received / Approved / Rejected / Suspended
- [ ] Product Approved / Rejected
- [ ] Extra Document Request
- [ ] Order Placed Confirmation
- [ ] Payment Instructions (Manual Pay)
- [ ] Payment Confirmed / Rejected
- [ ] Order Status Updates (Processing → Ready → Picked Up → Delivered → Completed)
- [ ] Delivery OTP (4-digit to customer)
- [ ] Cancellation Confirmed
- [ ] Return Request Received
- [ ] Dispute Opened / Resolved
- [ ] Refund Processed
- [ ] Low Stock Alert (Vendor + Branch Manager)
- [ ] Weekly Payout Statement (Vendor)
- [ ] Courier Weekly Earnings Summary

### 11.2 Email Queue (PM2 Background Worker)

- [ ] Build `lib/emailQueue.ts` — async queue processed by PM2 worker
- [ ] Never block request handlers with synchronous email sends
- [ ] Retry failed emails up to 3 times with exponential backoff
- [ ] Log all sent / failed emails to `EmailLog` collection

### 11.3 In-App Notifications

- [ ] `NotificationLog` — userId, type, title (EN + SO), body (EN + SO), read, createdAt
- [ ] Notification bell in all dashboards with unread count badge
- [ ] Mark as read functionality; real-time via polling or Server-Sent Events

---

## 15. Phase 12 — Admin Dashboard

**Goal:** Build the System Admin and System Staff platform management surface.

### 12.1 Dashboard Overview

- [ ] KPI metrics: total orders, GMV, active vendors, active couriers, pending payments
- [ ] Charts: daily/weekly revenue, order volume, top categories
- [ ] Recent activity feed: new applications, pending payments, open disputes

### 12.2 Shop Governance

- [ ] Applications queue with document viewer
- [ ] Actions: Approve, Reject (with reason), Suspend, Request Documents, Close

### 12.3 Catalogue & Quality Control

- [ ] Product approval queue: pending new products + pending edits
- [ ] Category management with dynamic attribute schema builder

### 12.4 Payment Verification Queue

- [ ] List `ManualPaymentRequest` records with status `Pending`
- [ ] Confirm (enter receipt ID) or Reject (enter reason)
- [ ] Triggers email to customer

### 12.5 Dispute Resolution Center

- [ ] Open disputes list with evidence viewer
- [ ] Admin ruling form: Full Refund / Partial Refund / Rejected

### 12.6 Financial Control

- [ ] Transaction ledger: all payments, commissions, payouts, refunds
- [ ] Payout batch review and approval (dual-Admin for > $1,000)

### 12.7 Logistics & Fleet Management

- [ ] Live fleet map: all `Online` couriers
- [ ] Courier KYC review, activation, tier management
- [ ] Dispatch reassignment tool

### 12.8 Custom Role Builder (Admin Tier)

- [ ] Create/edit/delete custom System Staff roles
- [ ] Toggle permission switches from `Analysis.md §11.2.A`

---

## 16. Phase 13 — Vendor Dashboard

**Goal:** Build the Shop Owner and Shop Staff management surface.

### 13.1 Vendor Overview

- [ ] Sales summary: today, this week, this month
- [ ] Order fulfillment status breakdown
- [ ] Low-stock alerts widget; payout balance

### 13.2 Orders Module

- [ ] All orders list: filterable by status, branch, date
- [ ] Order detail with timeline
- [ ] Status update actions, cancellation approval, return request review

### 13.3 Product & Catalogue Module

- [ ] Product list with approval status badges
- [ ] Create/edit product form (multi-step)
- [ ] Variant management: SKUs, pricing, barcode, images

### 13.4 Inventory Module

- [ ] Stock levels per branch (sortable, searchable)
- [ ] Transfer request form + approval queue
- [ ] Physical count entry; restock entry; stock movement history log

### 13.5 Branch Module

- [ ] Branch list with status, GPS, contact info
- [ ] Create / edit / deactivate / reactivate branch
- [ ] Staff management: invite, assign role + branches, deactivate

### 13.6 Earnings & Finance Module

- [ ] Wallet balance and available-for-withdrawal amount
- [ ] Payout history, commission statements per order
- [ ] On-demand withdrawal request (if ≥ $50)

### 13.7 Custom Role Builder (Shop Tier)

- [ ] Create/edit/delete custom Shop Staff roles
- [ ] Toggle permission switches from `Analysis.md §11.2.B`

---

## 17. Phase 14 — Testing & Security Hardening

**Goal:** Ensure all features are thoroughly tested and all security controls from `Analysis.md §11` are verified.

### 14.1 Unit Tests (Vitest)

- [ ] RBAC permission engine
- [ ] Commission calculation (3% product + 2% delivery)
- [ ] Stock reservation and release logic
- [ ] OTP generation, hashing, and expiry
- [ ] 3-stage transfer state machine
- [ ] Payout eligibility rules (48-hour window, $50 minimum)
- [ ] Refund idempotency logic
- [ ] Branch limit enforcement by plan

### 14.2 End-to-End Tests (Playwright)

Critical user journeys:

- [ ] Customer: register → browse → cart → checkout → manual pay → track order
- [ ] Vendor: register → application → approval → list product → fulfill order
- [ ] Admin: review application → approve → verify payment → issue payout
- [ ] Courier: go online → dispatch offer → accept → scan package → OTP delivery
- [ ] Dispute: customer raises → shop responds → admin rules → refund issued

### 14.3 Security Controls Verification (`Analysis.md §11`)

- [ ] 2FA enforcement for System Admin and System Staff
- [ ] Account lockout after 3 failed attempts (30-minute lockout)
- [ ] Session expiry after 30 minutes of inactivity
- [ ] Cross-vendor data isolation: Shop A cannot access Shop B data via API
- [ ] Cross-branch isolation: Staff assigned to Branch A cannot access Branch B
- [ ] Immutable audit log: verify no UPDATE/DELETE on `AuditEvent` collection
- [ ] High-value payout (> $1,000): dual-Admin confirmation required
- [ ] HTTPS/TLS enforced on all endpoints
- [ ] File upload validation: type, size limits, sanitized filenames
- [ ] Rate limiting on OTP and auth endpoints

---

## 18. Phase 15 — Deployment & Go-Live

**Goal:** Set up the Hostinger VPS production environment and execute initial production deployment.

### 15.1 Hostinger VPS Setup

- [ ] Provision Hostinger KVM VPS (Ubuntu LTS)
- [ ] Install: Node.js (LTS), Nginx, PM2, Certbot
- [ ] Configure Nginx as reverse proxy to Next.js on port 3000
- [ ] SSL via Certbot (Let's Encrypt, auto-renew every 90 days)
- [ ] Create `/var/www/anzaloti/uploads/` with correct permissions

### 15.2 MongoDB Atlas Production Cluster

- [ ] Provision Atlas M10 cluster for production
- [ ] Configure IP access list (VPS IP only)
- [ ] Enable Atlas continuous backup and point-in-time recovery
- [ ] Set `MONGODB_URI` production connection string in VPS `.env`

### 15.3 Environment Configuration (VPS `.env`, `chmod 600`)

```text
MONGODB_URI=<Atlas production connection string>
NEXTAUTH_SECRET=<cryptographically random 64-char secret>
NEXTAUTH_URL=https://anzaloti.com
GMAIL_USER=<anzaloti.noreply@gmail.com>
GMAIL_APP_PASSWORD=<Gmail App Password>
NODE_ENV=production
```

### 15.4 PM2 Configuration (`ecosystem.config.js`)

- [ ] Next.js standalone app (cluster mode)
- [ ] Email queue worker
- [ ] Payout scheduler (weekly)
- [ ] Stock expiry worker (15-minute checks)
- [ ] `pm2 startup` + `pm2 save`

### 15.5 CI/CD Deployment Pipeline

GitHub Actions on push to `main`:
1. ESLint + TypeScript type-check
2. Vitest unit + integration tests
3. If all pass: SSH → `git pull` → `npm run build` → `pm2 reload all`

### 15.6 Pre-Launch Checklist

- [ ] Run Playwright E2E suite against production
- [ ] Verify all email templates render correctly
- [ ] Confirm Atlas backup is active
- [ ] Confirm all PM2 processes are `online`
- [ ] Confirm Nginx serving on port 443 with valid SSL
- [ ] Seed initial data: categories, admin account, platform settings
- [ ] Smoke test: end-to-end checkout → manual payment → admin confirm

---

## 19. Phase 16 — Maintenance & Monitoring

**Goal:** Establish ongoing operational excellence and post-launch improvement cycles.

### 16.1 Error Monitoring (Sentry)

- [ ] Install `@sentry/nextjs`; configure source maps and release tracking
- [ ] Set alert thresholds for error spikes and P95 latency

### 16.2 PM2 Log Management

- [ ] Configure log rotation (max 10 MB per log, 7-day retention)
- [ ] Monitor all PM2 processes; set crash alert triggers

### 16.3 MongoDB Atlas Monitoring

- [ ] Enable Atlas Performance Advisor (slow query detection)
- [ ] Set alerts: storage > 70%, connection spikes, replication lag
- [ ] Review backup snapshots weekly; run restore test monthly

### 16.4 Post-Launch Operational Schedule

| Frequency | Task |
|---|---|
| Weekly | Review PM2 logs for anomalies |
| Weekly | Monitor payout batch execution (every Monday) |
| Weekly | Check for unresolved `PendingVerification` orders |
| Monthly | Purge expired OTP tokens and temporary verification data |
| Monthly | Run data retention purge jobs |
| Quarterly | Full security review (RBAC permissions, audit logs, access controls) |
| Ongoing | Atlas Performance Advisor → index optimizations |

### 16.5 Future Phase Roadmap (Phase 2 Scope)

| Item | Notes |
|---|---|
| React Native mobile apps (iOS + Android) | Existing Route Handler API serves as backend |
| Direct WaafiPay API integration | Replace Manual Pay with live webhook-based flow |
| GraphQL API layer | If client complexity warrants it |
| Direct telco integrations (Hormuud, Telesom) | Based on Phase 1 transaction volume |
| Central Anzaloti warehouse hub | Anzaloti Express fulfillment |
| AI product recommendation engine | Based on order history and browsing data |
| Advanced vendor analytics & forecasting | Revenue trends, cohort analysis |
| PWA push notifications | Offline cart, background sync |

---

## 20. Project Workflow & Status

| Step | Work | Deliverable | Status |
|---|---|---|---|
| 1 | Requirements analysis | `Analysis.md` | **Completed & Approved** |
| 2 | Branding | `brand.md` | **Completed & Approved** |
| 3 | Technology decisions | `tech-stack.md` | **Completed & Approved** |
| 4 | Planning | `plan.md` | **Completed & Approved** |
| 5 | System design | System architecture, data models, API contracts | **Next phase** |
| 6 | Coding and integration | Implementation (Phases 0–13 above) | Remaining |
| 7 | Testing and security verification | Phase 14 above | Remaining |
| 8 | Deployment | Phase 15 above | Remaining |
| 9 | Maintenance and improvement | Phase 16 above | Later phase |

**Next project activity:** Proceed to **Step 5: System Design** — detailed data model schemas, API contract definitions, and system architecture diagrams.

---

*This plan is derived from and fully aligned with `Analysis.md` (requirements), `brand.md` (design system), and `tech-stack.md` (technology decisions). No implementation may deviate from these source documents without formal revision.*
