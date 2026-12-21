# Anzaloti System Design

This document describes how the Anzaloti marketplace is built today. It covers the frontend surfaces, backend APIs, data model, security, and the main business flows. Diagrams show the structure. Screenshots show the live UI.

Related documents: [README.md](README.md), [tech-stack.md](tech-stack.md), [brand.md](brand.md), [Analysis.md](Analysis.md).

## 1. Purpose and scope

Anzaloti is a multi-vendor e-commerce platform for Somalia. Shoppers buy from verified local shops. Vendors manage branches, catalog, stock, and orders. Platform staff approve shops, products, payments, and disputes. Couriers run Anzaloti-Delivery with a 4-digit handover OTP.

The running system is one Next.js application. The browser talks to App Router pages and `/api` route handlers. Prisma reads and writes MongoDB. Email goes out through SMTP. KYC files stay on the application host.

## 2. High-level architecture

```mermaid
flowchart LR
  subgraph clients [Clients]
    Shopper[Shopper]
    Vendor[Vendor]
    Admin[PlatformStaff]
    Courier[Courier]
  end

  subgraph app [Next.js application]
    UI[AppRouterPages]
    MW[middleware.ts]
    API[RouteHandlers]
    LIB[libDomainModules]
  end

  subgraph data [DataAndSideEffects]
    DB[(MongoDB)]
    AUDIT[(AuditDatabase)]
    SMTP[SMTP]
    FILES[UploadDirectory]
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

| Layer | Technology in this repository |
|---|---|
| Web app | Next.js 15.5 App Router, React 18, TypeScript |
| Styling | Tailwind CSS 3, brand tokens in `app/globals.css` |
| Auth | NextAuth v4 JWT sessions, email OTP, password login |
| API | Next.js route handlers under `app/api` |
| Validation | Zod |
| Database | MongoDB via Prisma 5.22 |
| Client state | Zustand for language; localStorage for cart and wishlist |
| Mail | Nodemailer |
| Maps | Leaflet / react-leaflet |

## 3. Roles and portals

| Role | Portal | Landing route |
|---|---|---|
| Guest / Customer | Marketplace and customer dashboard | `/`, `/dashboard` |
| ShopOwner / ShopStaff | Vendor portal | `/vendor` |
| Courier | Delivery portal | `/delivery` |
| SystemAdmin / SystemStaff | Admin portal | `/admin` |

```mermaid
flowchart TD
  Login[LoginOrRegister] --> Role{UserRole}
  Role -->|Customer| Market[MarketplaceAndDashboard]
  Role -->|ShopOwnerOrShopStaff| VendorPortal[VendorPortal]
  Role -->|Courier| DeliveryPortal[DeliveryPortal]
  Role -->|SystemAdminOrSystemStaff| AdminPortal[AdminPortal]
```

`middleware.ts` is the first access check for protected portals and matching APIs. Page UI is not the security boundary. Route handlers check the session again through `lib/api-auth.ts`, `lib/rbac.ts`, and related helpers.

## 4. Frontend design

### 4.1 Route groups

```text
app/
  (marketplace)/     Public storefront: home, search, categories, shops, product, cart, checkout, tracking
  (admin)/admin/     Platform operations
  (vendor)/vendor/   Shop operations
  (delivery)/        Courier operations
  dashboard/         Customer account
  login/ register/   Authentication
  not-found.tsx      404 page
  api/               Backend route handlers
```

Marketplace pages share `AuthHeader` and `AuthFooter`. Admin and vendor portals use sidebar layouts. The courier portal is a dedicated operations screen.

### 4.2 Shared UI behavior

- Brand colors: primary `#03045E`, near black `#171717`, pale blue `#EFF4FF`, white, and status colors from [brand.md](brand.md).
- Dark mode uses `html.dark` with a full black page background.
- Language toggle stores `en` or `so` in the Zustand store in [lib/i18n.ts](lib/i18n.ts).
- Theme toggle stores light or dark preference in localStorage and a cookie.
- Cart and wishlist counts also read `anzaloti_checkout_items` and `anzaloti_wishlist` from localStorage, with `/api/cart` as the server cart.

### 4.3 Frontend request path

```mermaid
sequenceDiagram
  participant Browser
  participant Page as AppRouterPage
  participant MW as middleware.ts
  participant API as RouteHandler
  participant Lib as DomainModule
  participant DB as MongoDB

  Browser->>Page: Open route
  Page->>MW: Protected portal request
  MW-->>Page: Allow or redirect
  Page->>API: fetch /api/...
  API->>Lib: Validate session and input
  Lib->>DB: Prisma query or transaction
  DB-->>Lib: Documents
  Lib-->>API: Result
  API-->>Page: JSON
  Page-->>Browser: Render UI
```

## 5. Backend design

### 5.1 Access control

[middleware.ts](middleware.ts) runs on `/admin`, `/vendor`, `/delivery`, `/dashboard`, courier application, and the matching API prefixes.

- No session: pages redirect to `/login?callbackUrl=...`; APIs return 401.
- Wrong role: pages redirect away; APIs return 403.
- Legacy URLs such as `/payments` and `/security` redirect to `/admin/payments` and `/admin/security`.
- Platform authenticator 2FA is currently disabled in [lib/auth-security.ts](lib/auth-security.ts). Admin access uses password or email OTP, not an authenticator app.

### 5.2 API groups

| Group | Examples | Purpose |
|---|---|---|
| Auth | `/api/auth/[...nextauth]`, `/api/auth/register`, `/api/auth/send-otp` | Login, registration, OTP |
| Marketplace | `/api/marketplace/products`, `/api/marketplace/shops`, `/api/categories` | Public catalog |
| Cart and checkout | `/api/cart`, `/api/checkout`, `/api/payments/manual-pay` | Cart, order creation, payment proof |
| Orders | `/api/orders`, `/api/orders/[id]/status`, `/api/orders/[id]/dispute` | Order lifecycle |
| Vendor | `/api/vendor/products`, `/api/vendor/inventory`, `/api/vendor/branches`, `/api/vendor/staff` | Shop operations |
| Admin | `/api/admin/dashboard`, `/api/admin/shops`, `/api/admin/payments`, `/api/admin/products` | Approvals and finance |
| Delivery | `/api/delivery/routes`, `/api/delivery/handover` | Courier dispatch and OTP handover |
| Uploads | `/api/uploads/kyc` | KYC document storage |
| Cron | `/api/cron/*` | Expiry, stock alerts, retention, auto-complete |
| Health | `/api/health` | Liveness check |

### 5.3 Domain modules

Business rules live in `lib/`, not only in page components.

| Module | Responsibility |
|---|---|
| [lib/auth.ts](lib/auth.ts) | NextAuth providers, JWT/session callbacks |
| [lib/auth-security.ts](lib/auth-security.ts) | Lockout, OTP rate limits, 2FA switch |
| [lib/marketplace.ts](lib/marketplace.ts) | Cart totals, commissions, payment providers, order helpers |
| [lib/inventory.ts](lib/inventory.ts) | Stock levels and movements |
| [lib/delivery.ts](lib/delivery.ts) | Courier routing and handover |
| [lib/payout-policy.ts](lib/payout-policy.ts) | Vendor payout rules |
| [lib/audit-log.ts](lib/audit-log.ts) | Append-only audit events |
| [lib/email.ts](lib/email.ts) | Transactional mail |
| [lib/prisma.ts](lib/prisma.ts) | Shared Prisma client |

### 5.4 Authentication

```mermaid
sequenceDiagram
  participant User
  participant LoginPage
  participant AuthAPI as NextAuth
  participant DB as MongoDB
  participant Mail as SMTP

  User->>LoginPage: Email and password
  LoginPage->>AuthAPI: credentials callback
  AuthAPI->>DB: Load user and check lockout
  AuthAPI->>Mail: Send login OTP when required
  User->>LoginPage: Enter email OTP
  LoginPage->>AuthAPI: email-otp callback
  AuthAPI->>DB: Consume OTP and create JWT session
  AuthAPI-->>LoginPage: Session cookie
  LoginPage-->>User: Redirect by role
```

Failed passwords increment `failedLoginAttempts`. Three failures lock the account for 30 minutes. Sessions last 30 minutes.

## 6. Data design

MongoDB collections are defined in [prisma/schema.prisma](prisma/schema.prisma). Multi-document updates that must succeed together use `prisma.$transaction`, which needs a replica set.

```mermaid
erDiagram
  User ||--o{ Cart : owns
  User ||--o{ Order : places
  User ||--o| Shop : owns
  User ||--o| Courier : is
  Shop ||--o{ Branch : has
  Shop ||--o{ Product : lists
  Product ||--o{ ProductVariant : has
  ProductVariant ||--o{ StockLevel : stockedAt
  Branch ||--o{ StockLevel : holds
  Cart ||--o{ CartItem : contains
  Order ||--o{ OrderItem : contains
  Order ||--o| ManualPaymentRequest : paidBy
  Order ||--o{ DeliveryRoute : fulfilledBy
  Order ||--o{ Dispute : mayHave
  Shop ||--o{ VendorPayout : receives
```

Main groups:

- Identity: `User`, `Session`, `OtpToken`, staff roles
- Catalog: `Category`, `Product`, `ProductVariant`, `ProductImage`, `Shop`, `Branch`
- Inventory: `StockLevel`, `StockMovement`, transfers, counts, restocks
- Commerce: `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory`
- Money: `ManualPaymentRequest`, `Payment`, `Commission`, `VendorPayout`, `PayoutBatch`, `RefundRecord`
- Delivery: `Courier`, `DeliveryRoute`, `CourierAssignment`, `ProofOfDelivery`, `CourierEarning`, `VehicleFleet`
- Trust: `ShopApplication`, `ShopDocument`, `Dispute`, `AuditEvent`

Order status values used in the schema include `PendingPayment`, `Paid`, `Processing`, `ReadyForPickup`, `ReadyForDelivery`, `InTransit`, `Delivered`, `Completed`, `Cancelled`, and `Expired`.

## 7. Core flows

### 7.1 Browse to checkout

```mermaid
sequenceDiagram
  participant Shopper
  participant Storefront
  participant CartAPI as CartAndCheckoutAPI
  participant DB as MongoDB

  Shopper->>Storefront: Search or open product
  Storefront->>CartAPI: Add item
  CartAPI->>DB: Upsert cart and reserve stock rules
  Shopper->>Storefront: Checkout with address
  Storefront->>CartAPI: POST /api/checkout
  CartAPI->>DB: Create order PendingPayment with 15 minute expiry
  CartAPI-->>Storefront: Order number and payment instructions
```

Checkout groups items by shop. Default delivery fee is `$2.50` per shop for Anzaloti-Delivery. Pickup fee is `$0`. Unpaid orders expire after 15 minutes. Cron route `/api/cron/release-expired-reservations` releases reserved stock.

### 7.2 Manual mobile-money payment

Shoppers pay with EVC Plus, ZAAD, or SAHAL, then submit the payment reference. An administrator reviews `/admin/payments` and confirms or rejects the request. Confirmed payment moves the order out of `PendingPayment`.

Commission in [lib/marketplace.ts](lib/marketplace.ts):

- 3% of product subtotal
- 2% of delivery fee

Vendor payouts have a `$50` minimum request. Courier cash-out minimum is `$10`.

### 7.3 Vendor fulfillment and delivery

```mermaid
sequenceDiagram
  participant Admin
  participant Vendor
  participant Courier
  participant Shopper
  participant API
  participant DB as MongoDB

  Admin->>API: Confirm payment
  API->>DB: Mark order Paid
  Vendor->>API: Process and mark ready
  Courier->>API: Accept route and pick up
  Courier->>Shopper: Deliver and collect 4-digit OTP
  Courier->>API: POST /api/delivery/handover
  API->>DB: Mark Delivered and store proof
  Shopper->>API: Optional dispute within 48 hours
```

### 7.4 Admin approvals

Platform staff review:

- Shop applications and KYC documents
- Product approval or rejection
- Manual payments
- Disputes and refunds
- Courier applications
- Payout batches

Admin settings at `/admin/security` currently show account, language, appearance, and sign-out. They do not require authenticator setup.

## 8. Security, jobs, and deployment

Security controls in the current code:

- JWT session cookies through NextAuth
- Role checks in middleware and API helpers
- Password hashing with bcrypt
- OTP for registration and login verification
- Account lockout and IP rate limits
- Security headers in [next.config.ts](next.config.ts)
- Separate audit database URI for append-only audit events
- Cron routes protected by `CRON_SECRET`

Background jobs are HTTP cron endpoints, not a separate worker process:

- `/api/cron/release-expired-reservations`
- `/api/cron/low-stock-alerts`
- `/api/cron/auto-complete-orders`
- `/api/cron/check-overdue-docs`
- `/api/cron/data-retention`

Production target in [deploy/README.md](deploy/README.md): Hostinger VPS, Nginx, PM2, Certbot, MongoDB Atlas, Node.js 20.

## 9. UI screenshot gallery

Screenshots were captured from the running local app at `http://localhost:3000`.

### Marketplace home, light mode

![Marketplace home light mode](docs/system-design/marketplace-home-light.png)

### Marketplace home, dark mode

![Marketplace home dark mode](docs/system-design/marketplace-home-dark.png)

### Search

![Marketplace search](docs/system-design/marketplace-search.png)

### Shops

![Shop listing](docs/system-design/marketplace-vendors.png)

### Product detail

![Product detail](docs/system-design/marketplace-product.png)

### Cart

![Shopping cart](docs/system-design/marketplace-cart.png)

### Checkout

![Checkout](docs/system-design/marketplace-checkout.png)

### Login

![Login](docs/system-design/auth-login.png)

### Register

![Register](docs/system-design/auth-register.png)

### Customer dashboard

![Customer dashboard](docs/system-design/dashboard-customer.png)

### Vendor dashboard

![Vendor dashboard](docs/system-design/dashboard-vendor.png)

### Admin dashboard

![Admin dashboard](docs/system-design/dashboard-admin.png)

### Courier portal

![Courier portal](docs/system-design/dashboard-delivery.png)

### 404 page

![Page not found](docs/system-design/page-404.png)

## 10. Design notes

- The system is a modular monolith: one deployable Next.js app, not separate frontend and backend services.
- Authorization is enforced on the server. Hidden buttons are not access control.
- Catalog, cart, checkout, inventory, payments, delivery, and admin approval are already implemented as routes and Prisma models.
- Manual payment confirmation is the live payment path. There is no automatic mobile-money webhook in this repository.
- Email sending currently runs in-process with the web app.

## 11. Project Workflow & Status

| Step | Work | Deliverable | Status |
|---|---|---|---|
| 1 | Requirements analysis | `Analysis.md` | Completed and Approved |
| 2 | Branding | `brand.md` | Completed and Approved |
| 3 | Technology decisions | `tech-stack.md` | Completed and Approved |
| 4 | Planning | `plan.md` | Completed and Approved |
| 5 | System design | `System Design.md` | Completed |
| 6 | Coding and integration | Implementation phases 0-13 | Completed |
| 7 | Testing and security verification | Phase 14 | Completed |
| 8 | Deployment | Phase 15 | Codebase ready and configured |
| 9 | Maintenance and improvement | Phase 16 | Configured and monitored |
