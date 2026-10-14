# Anzaloti — Brand Identity & Design System

## Document status

- **Project:** Anzaloti — multi-vendor e-commerce marketplace
- **Document:** `brand.md`
- **Current SDLC phase:** Branding (Step 2 in Project Roadmap)
- **Status:** Completed & Agreed; approved to proceed to Step 3 (`tech-stack.md`)

---

## 1. Brand Essence & Strategy

### 1.1 Brand Story
**Anzaloti** is Somalia's premier next-generation multi-vendor e-commerce marketplace. The platform connects everyday consumers with trusted local retailers, fashion boutiques, electronics distributors, grocery stores, and specialty shops. Supported by its integrated logistics wing, **Anzaloti-Delivery**, Anzaloti provides rapid, reliable, and trackable doorstep delivery alongside automated mobile-money checkout via EVC Plus, ZAAD, and SAHAL.

### 1.2 Mission & Vision
- **Mission:** Empower Somali merchants with modern digital storefronts while giving consumers an effortless, secure, and fast shopping experience.
- **Vision:** To become the most trusted and ubiquitous digital commerce and delivery network in the Horn of Africa.

### 1.3 Official Brand Slogan & Taglines

- **Official Brand Slogan (Af-Soomaali):**
  > *"Duni aad wax walba ka heli karto, oo gacantaada ku jirta."*
- **Official Brand Slogan (English Translation):**
  > *"A world where you can find everything, right in your hands."*

#### Campaign & Audience Adaptations
- **Short Tagline (English):** *"A world of everything, in your hands."* / *"The world at your fingertips."*
- **Short Tagline (Af-Soomaali):** *"Dunida oo dhan, gacantaada ku jirta."*
- **Vendor-Facing:** *"Ganacsigaaga gaarsii heer sare — ku biir Anzaloti."* (*"Take your business to the next level — grow with Anzaloti."* )

### 1.4 Core Brand Pillars

```text
+---------------------------------------------------------------------------------+
|                                 ANZALOTI PILLARS                                |
+-----------------------+------------------------+--------------------------------+
|        TRUST          |         SPEED          |          EMPOWERMENT           |
| Verified merchants,   | Fast fulfillment,      | Equipping local shops with     |
| official mobile money | real-time fleet        | enterprise inventory, branch,  |
| escrow & audit logs.  | tracking, same-day.    | and multi-location tools.      |
+-----------------------+------------------------+--------------------------------+
```

---

## 2. Voice and Tone Guidelines

Anzaloti communicates with clarity, warmth, and business authority. Because our audience spans individual retail shoppers, enterprise shop owners, and delivery drivers, our tone adapts to the context while remaining cohesive.

### 2.1 Brand Voice Attributes
1. **Reliable & Confident:** We are precise about payments, order statuses, and delivery ETAs. No vague promises.
2. **Helpful & Accessible:** Plain language that is easy to understand in both English and Somali. Avoid unnecessary technical jargon.
3. **Energetic & Forward-Looking:** Welcoming shoppers to the digital commerce future with vibrant visual presentation.

### 2.2 Audience-Specific Tone Matrix

| Audience | Tone | Example Message |
|---|---|---|
| **Shoppers** | Friendly, enthusiastic, transparent | *"Your order from Mogadishu Electronics is packed and on its way! Track your driver live."* |
| **Shop Owners (Vendors)** | Professional, empowering, partner-oriented | *"Your weekly payout of $450.00 has been verified and settled to your EVC Plus account."* |
| **Couriers (Anzaloti-Delivery)**| Concise, actionable, safety-first | *"New pickup ready at Bakaara Branch #2. Click to accept route."* |
| **Dispute & Support** | Empathetic, objective, decisive | *"We have reviewed the delivery proof for Order #ANZ-8812 and processed your full refund."* |

### 2.3 Bilingual Language Policy
All critical UI elements, SMS notifications, order status badges, and receipts support seamless toggling between **English** and **Af-Soomaali**.

---

## 3. Color Palette & Visual System (Based on e-Dokani Design System)

The Anzaloti visual system is directly informed by modern, high-contrast, premium e-commerce dashboard aesthetics (inspired by the e-Dokani design language). It features a versatile palette anchored by Cobalt Royal Blue, energetic Warm Coral, vibrant Emerald Mint, and deep matte Slate/Charcoal.

### 3.1 Core Color Tokens

```text
[ #3B59E4 ]          [ #FE974A ]            [ #34BF87 ]           [ #02061D ]           [ #FFFFFF ]
Royal Cobalt Blue    Warm Coral / Amber     Fresh Mint Emerald    Deep Slate / Navy     Pure White
(Primary Brand/CTA)  (Pending / Alert)      (Success / Active)    (Text / Dark Surface) (Light Surface / Contrast)
```

| Token | Hex Code | Semantic Role & UI Application |
|---|---|---|
| `--color-primary` | `#3B59E4` | Primary brand color, primary action buttons (*"Print Label"*, *"Buy Now"*), active nav indicators, links |
| `--color-accent-orange` | `#FE974A` | Secondary accent, pending status badges, delivery notifications, promotional tags |
| `--color-accent-green` | `#34BF87` | Success indicators, verified badges, order *"Processing"* / *"Delivered"* pills, positive metric trends (+10%) |
| `--color-danger` | `#FF4747` | Critical warnings, *"Not Paid"*, *"Canceled"*, *"Refund Failed"* tags, destructive action buttons |
| `--color-dark-base` | `#02061D` | Deep slate-navy text in light mode, high-contrast accents |
| `--color-pure-white` | `#FFFFFF` | Light mode surface background, dark mode primary typography |

---

### 3.2 Exact Light Mode UI System (as seen in `lightMood.webp`)

- **Visual References:**
  - [View Anzaloti Light Mode Full Sidebar UI](file:///c:/Users/mrzaa/Desktop/Anzaloti/img/anzaloti-light-full-sidebar.jpg)
  - [View Anzaloti Light Mode Dashboard Overview](file:///c:/Users/mrzaa/Desktop/Anzaloti/img/anzaloti-light-dashboard.jpg)
- **Page Background:** `#F4F5F7` (Soft, clean neutral canvas)
- **Card & Container Surface:** `#FFFFFF` (Pure white with `1px solid #E6E8EC` border and subtle `border-radius: 14px`)
- **Primary Text:** `#02061D` (Deep, crisp contrast for titles and metrics)
- **Secondary / Muted Text:** `#6F767E` (Subtle gray for timestamps, SKUs, and labels)
- **Active Navigation Pill:** Light blue wash (`rgba(59, 89, 228, 0.08)`) with `#3B59E4` text and icon
- **Status Pills:**
  - *Pending:* Background `rgba(254, 151, 74, 0.12)`, Text `#FE974A`
  - *Processing / Completed:* Background `rgba(52, 191, 135, 0.12)`, Text `#34BF87`
  - *Canceled / Cancel Order:* Outline / Ghost button with red text `#FF4747`

---

### 3.3 Exact Dark Mode UI System (as seen in `darkMood.webp` & `e-dokani.webp`)

- **Visual References:**
  - [View Anzaloti Dark Mode Full Sidebar UI](file:///c:/Users/mrzaa/Desktop/Anzaloti/img/anzaloti-full-sidebar-dashboard.jpg)
  - [View Anzaloti Dark Mode Dashboard Overview](file:///c:/Users/mrzaa/Desktop/Anzaloti/img/anzaloti-dark-dashboard.jpg)
- **Page Background:** `#111315` (Deep matte charcoal/black)
- **Sidebar & Header Surface:** `#16181A` with subtle right border `1px solid #272B30`
- **Card & Data Table Containers:** `#1A1D1F` (Elevated dark slate with `1px solid #272B30` border)
- **Table Row Separators:** `1px solid #272B30` (with subtle hover highlight `#202427`)
- **Active Navigation Pill:** Dark pill `#272B30` with high-contrast pure white text `#FFFFFF`
- **Primary Text:** `#FFFFFF` (Pure white for maximum readability)
- **Secondary / Muted Text:** `#6F767E` / `#9A9FA5` (Muted silver for secondary metadata)
- **Status Pills & Action Buttons:**
  - *Primary Button ("Print Label", "Export"):* Solid `#3B59E4` with white text `#FFFFFF`
  - *Pending Badge:* Dark orange pill `#2A2219` with `#FE974A` text
  - *Processing Badge:* Dark green pill `#152A20` with `#34BF87` text
  - *Not Paid / Canceled Badge:* Solid or bordered `#FF4747` pill
  - *Cancel Order Action:* Bordered ghost button with red text `#FF4747`

---

## 4. Typography System

Anzaloti utilizes a curated three-tier typographic pairing designed for modern digital commerce, pairing geometric brand personality with razor-sharp dashboard legibility and monospace financial precision.

**Visual reference:** [ClickUp](https://clickup.com/) informs the clean, modern, approachable typography direction. This is a style reference only; Anzaloti retains its own font choices and distinct brand identity.

### 4.1 Typeface Selection & Roles

#### 1. Primary UI Typeface: **`Inter`** ([Google Fonts](https://fonts.google.com/specimen/Inter))
- **Role:** Main interface, vendor/admin dashboards, order tables, navigation menus, forms, and general body copy.
- **Why it fits:** The global gold standard for dashboard data density, neutral aesthetic, and pixel-crisp rendering on all screens.
- **Weights Used:**
  - **Regular (400):** General body descriptions, addresses, customer notes.
  - **Medium (500):** Navigation items, table headers (`SKU`, `Product`, `Status`), secondary buttons.
  - **Semi-Bold (600):** Card titles, modal headers, status badges.
  - **Bold (700):** Primary call-to-actions, prominent UI highlights.

#### 2. Secondary Display Typeface: **`Plus Jakarta Sans`** ([Google Fonts](https://fonts.google.com/specimen/Plus+Jakarta+Sans))
- **Role:** Marketing headings, marketplace hero banners, storefront titles, category landing page displays, and promotional campaigns.
- **Why it fits:** Warm, geometric, and energetic curves that give the customer-facing marketplace brand personality and premium flair.
- **Weights Used:**
  - **Semi-Bold (600):** Section headers, feature highlights.
  - **Bold (700):** Category titles, storefront banners.
  - **Extra-Bold (800):** Main hero headlines, promotional banners (*"Duni aad wax walba ka heli karto"*).

#### 3. Monospace Precision Typeface: **`Sometype Mono`** ([Google Fonts](https://fonts.google.com/specimen/Sometype+Mono))
- **Role:** Technical, financial, and security data:
  - 4-digit customer delivery OTP codes (e.g. `4 8 2 1`)
  - Order reference numbers (e.g. `#ANZ-881249`)
  - Product SKUs & Branch codes (e.g. `SHP01-BR02-AIR-01`)
  - Mobile-money transaction IDs (EVC Plus / ZAAD / SAHAL)
- **Why it fits:** Clean, contemporary monospace proportion designed specifically for digital code and tabular financial figures.
- **Weights Used:**
  - **Medium (500) / Bold (700):** High-legibility OTP verification and transaction references.

---

### 4.2 Type Hierarchy Scale

| Level | Typeface | Size (rem / px) | Weight | Line Height | Usage |
|---|---|---|---|---|---|
| **Display / Hero** | `Plus Jakarta Sans` | `2.25rem` / 36px | Extra-Bold (800) | 1.15 | Marketplace hero banners, landing page headlines |
| **Heading 1 (H1)** | `Plus Jakarta Sans` | `1.75rem` / 28px | Bold (700) | 1.2 | Shop storefront headers, main page titles (*"All Orders"*) |
| **Section Header (H2)** | `Inter` | `1.25rem` / 20px | Semi-Bold (600) | 1.3 | Card headers (*"Basic Details"*, *"Product Information"*) |
| **Subheader (H3)** | `Inter` | `1.0rem` / 16px | Semi-Bold (600) | 1.4 | Group headings, customer names, modal headers |
| **Body (Regular)** | `Inter` | `0.875rem` / 14px | Regular (400) | 1.5 | Product descriptions, terms, general notes |
| **Table Labels / Headers** | `Inter` | `0.75rem` / 12px | Medium (500) | 1.4 | Column headers (`ORDER ID`, `CUSTOMER`, `STATUS`) |
| **Technical / OTP / SKU** | `Sometype Mono` | `0.875rem` / 14px | Medium (500) / Bold (700) | 1.2 | Delivery OTPs, order reference IDs, transaction receipts |
| **Status Badge / Caption** | `Inter` | `0.6875rem` / 11px | Semi-Bold (600) | 1.2 | Status pills (*"Pending"*, *"Processing"*, *"Delivered"*) |

---

## 5. Logo & Iconography System

### 5.1 Logo Concept & Geometry
The **Anzaloti** logo combines two symbolic motifs:
1. An open shopping bag/cart converging into an upward arrowhead, symbolizing commerce, growth, and rapid delivery.
2. Clean, uppercase typography with balanced kerning.

```text
       [ ▲ ] 
      [ / \ ]        A N Z A L O T I
     [ |___| ]       MARKETPLACE
   (Brand Mark)       (Wordmark)
```

### 5.2 Logo Variations
- **Primary Logo:** Full-color mark + wordmark (Navy & Electric Coral `#FE974A` on White background).
- **Inverted Logo:** White mark + wordmark on Deep Slate (`#02061D`) background.
- **App Icon (Square / Favicon):** Cobalt Blue (`#3B59E4`) rounded container with clean white monogram.

### 5.3 Clear Space & Minimum Sizing
- **Clear Space:** Equal to 50% of the height of the "A" mark around the perimeter. No text or graphic elements may encroach on this zone.
- **Minimum Digital Size:** 120px width for horizontal logo; 32px x 32px for favicon/monogram.

### 5.4 Sidebar Iconography & Navigation System

To mirror the clean line-icon aesthetic from the reference designs, Anzaloti standardizes on 24x24px geometric vector outline icons (`Lucide Icons` / `Tabler Icons` standard, 1.75px stroke width):

| Section | Menu Item | Icon Description & Concept | UI Role |
|---|---|---|---|
| **Header** | `Collapse Toggle` | `ChevronLeftDouble` / `ChevronsLeft` | Collapses sidebar into icon-only mode |
| **Main** | `Dashboard` | `LayoutDashboard` (4-quadrant grid) | Overview, sales charts, recent stats |
| | `Ecommerce` | `ShoppingBag` (with expandable chevron) | Dropdown parent for commerce modules |
| | `• All Orders` | `ClipboardList` / `Receipt` | Active highlighted view, order list |
| | `• All Products` | `Package` (3D box outline) | Product catalog and listing creation |
| | `• Categories` | `Layers` (stacked geometric layers) | Taxonomy and attribute schemas |
| | `• Inventory & Restock` | `Boxes` / `Warehouse` | Branch stock levels, counting, restocks |
| | `Branches` | `BuildingStore` / `Storefront` | Multi-branch locations & GPS setup |
| | `Anzaloti-Delivery` | `Truck` / `BikeFast` | Live fleet routing, vehicle tracking |
| | `Earnings` | `CircleDollar` / `Banknote` | Vendor wallet, payout history |
| | `Promotion` | `Tag` / `Gift` | Coupons, seasonal deals, campaigns |
| | `Customer` | `Users` (duo user silhouette) | Customer database, order history |
| | `Message Center` | `MessageSquare` / `ChatBubble` | In-app vendor-buyer chat |
| **Product & Ops**| `Return Requests` | `RotateCcw` / `Undo2` with **Red Badge [ 2 ]** | Return inspection, refund approvals |
| | `Disputes` | `ShieldAlert` / `Scale` | Claims arbitration, dispute center |
| | `Reviews` | `Star` (outline star) | Customer ratings and product reviews |
| **Account** | `Staff & Custom Roles` | `UserCheck` / `ShieldCheck` | 2-Tier RBAC custom role manager |
| | `Help & Support` | `HelpCircle` / `LifeBuoy` | Support ticketing and knowledge base |
| | `Settings` | `Settings` / `Sliders` | Shop profile, branch shifts, security |

---

## 6. Sub-Brand: Anzaloti-Delivery

**Anzaloti-Delivery** is the operational logistics backbone of the marketplace. Its visual presentation is engineered for high visibility on urban roads across cars, trucks, and motorcycles.

```text
    ANZALOTI ⚡ DELIVERY
   [ Rapid Dispatch Fleet ]
```

### 6.1 Fleet & Courier Identity
- **Primary Vehicle Color:** Pure White or Deep Slate base with high-visibility **Warm Orange (`#FE974A`)** chevrons and reflective trim.
- **Courier Gear:**
  - High-visibility branded vests/jackets with reflective strips.
  - Insulated delivery backpacks (motorcycles) bearing the Anzaloti-Delivery logo and 24/7 support hotline.
- **Vehicle Badging:**
  - Motorcycles: Front wind guard and rear insulated carrier box branding.
  - Vans & Trucks: Side door decals and rear panel slogan *"Your Marketplace, Delivered."*

---

## 7. Multi-Vendor Marketplace Badging System

To help customers instantly gauge shop trustworthiness and delivery speed, Anzaloti standardizes four trust badges across all product cards and shop headers:

| Badge | Visual Appearance | Meaning / Qualification |
|---|---|---|
| **Verified Merchant** | Blue Checkmark Shield (`#3B59E4`) | Full business KYC approved, tax registration verified by Anzaloti Trust & Safety. |
| **Official Store** | Gold Crown Ribbon (`#FE974A`) | Authorized brand distributor or manufacturer flagship store. |
| **Anzaloti Express** | Orange Lightning Bolt (`#FE974A`) | Items stocked in central warehouse or ready for immediate same-day courier dispatch. |
| **Top Rated Seller** | Emerald Star (`#34BF87`) | Store rating $\ge 4.8 / 5.0$ with over 100 completed orders and $< 1\%$ dispute rate. |

---

## 8. Packaging & Physical Touchpoints

1. **Tamper-Evident Courier Tape:** Custom security tape branded with *"Anzaloti Sealed For You — Check OTP Before Accepting"*.
2. **Eco-Friendly Mailer Bags:** Durable, water-resistant poly-mailers and kraft boxes branded with the Anzaloti minimalist monogram.
3. **Receipt & Return Flyer:** Clean thermal printout inside the package displaying the independent Shop Name, Branch details, Customer OTP record, and a QR code to track delivery or initiate returns.

---

## 9. Roadmap from branding to delivery

This table reflects the agreed project workflow, clearly showing what has been completed, what is coming up next, and what remains for subsequent phases.

### 9.1 Progress & status summary

- **What we did:**
  - **Step 1: Requirements Analysis (`Analysis.md`) — Completed & Approved.** Resolved and formalized all 28 critical open decisions across seller onboarding, branch limits, catalogue SKUs, inventory transfers, multi-shop deliveries, WaafiPay aggregator, payouts, data retention, and custom 2-tier RBAC permissions.
  - **Step 2: Branding (`brand.md`) — Completed & Approved.** Established the complete visual identity, bilingual voice/tone guidelines, HSL color palette, typography hierarchy, Anzaloti-Delivery fleet guidelines, and multi-vendor trust badges.
- **Upcoming step:**
  - **Step 3: Technology Decisions (`tech-stack.md`) — Next Phase.** Formulating frontend and backend framework selections, database, caching, SMS provider, cloud infrastructure, and WaafiPay integration architecture.
- **What is left:**
  - **Step 4: Planning (`plan.md`)** — Remaining.
  - **Step 5: System Design** — System architecture, database schemas, and API contracts.
  - **Step 6: Coding and Integration** — Core platform implementation.
  - **Step 7: Testing & Security Verification** — End-to-end testing, payment verification, and security controls.
  - **Step 8: Deployment** — Production setup.
  - **Step 9: Maintenance & Improvement** — Post-launch operations.

### 9.2 Project workflow table

| Step | Work | Deliverable | Status |
|---|---|---|---|
| 1 | Requirements analysis | `Analysis.md` | **Completed & Approved** |
| 2 | Branding | `brand.md` | **Completed & Approved** |
| 3 | Technology decisions | `tech-stack.md` | **Next phase** |
| 4 | Planning | `plan.md` | Remaining |
| 5 | System design | System architecture, data models, workflows | Remaining |
| 6 | Coding and integration | Implementation after design authorization | Remaining |
| 7 | Testing and security verification | Comprehensive test suite and security controls | Remaining |
| 8 | Deployment | Production deployment | Remaining |
| 9 | Maintenance and improvement | Operations and ongoing enhancements | Later phase |

**Next project activity:** Proceed to **Step 3: Technology Decisions (`tech-stack.md`)** in accordance with the project workflow.
