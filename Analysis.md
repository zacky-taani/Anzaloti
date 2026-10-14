# Anzaloti — Requirements Analysis

## Document status

- **Project:** Anzaloti — multi-vendor e-commerce marketplace
- **Document:** `Analysis.md`
- **Current SDLC phase:** Requirements Analysis
- **Status:** All core requirements and open decisions (4.4, 5.2, 6.2, 7.2, 8.2, 9.6, 10.7, 12.2, 14) have been reviewed, decided, and agreed. Requirements Analysis is finalized and approved to proceed to the next phase (`brand.md` and `tech-stack.md`).

---

## 1. Project context

Anzaloti is a multi-vendor e-commerce marketplace. Vendors manage their shop, branches, products, stock, and shop orders. Customers can order products from one or more shops. Anzaloti manages the marketplace, approval workflows, commissions, delivery service, payment records, disputes, and platform administration.

The delivery service operated by Anzaloti is named **Anzaloti-Delivery** and may use cars, trucks, and motorcycles.

## 2. Project workflow and roadmap

This is the workflow being used for the project. Requirements analysis has been completed and agreed before moving on to documentation and implementation phases.

```text
Planning
   |
   v
plan.md
   |
   v
Requirements Analysis  <--- COMPLETED & AGREED
   |
   v
Analysis.md
   |
   v
Branding  <--- NEXT PHASE
   |
   v
brand.md
   |
   v
Technology Stack
   |
   v
tech-stack.md
   |
   v
System Design
   |
   v
Coding and Integration
   |
   v
Testing and Security Verification
   |
   v
Deployment
   |
   v
Maintenance and Improvement
```

| Phase / deliverable | Status in this project workflow |
|---|---|
| `plan.md` | Completed previously |
| `Analysis.md` | Completed; all open decisions resolved and agreed |
| `brand.md` | Next phase |
| `tech-stack.md` | Following `brand.md` |
| System design | Remaining |
| Coding and integration | Remaining; do not begin before design and user authorization |
| Testing and security verification | Remaining |
| Deployment | Remaining |
| Maintenance and improvement | Later phase |

### Analysis work areas

The requirements work covers seller/shop approval, branches, inventory, products and variants, transfers/counting/restocking, orders and checkout, payments/commissions/payouts/refunds, security and permissions, data retention/backup/recovery, and cross-shop delivery logistics.

---

## 3. User types and responsibility boundaries

The platform has five user types:

1. **System Admin** — administers the platform and oversees approval, financial records, permissions, disputes, and system operations.
2. **System Staff** — staff whose roles and permissions are defined by the System Admin.
3. **Vendor / Shop Owner** — owns one shop and may manage its branches, products, inventory, shop staff, orders, and shop financial information.
4. **Shop Staff** — helps operate a shop and can access only the permissions and branch or branches assigned to that staff member.
5. **Customer** — browses and buys products, chooses delivery or pickup, tracks orders, and may request returns, refunds, or dispute review under the platform process.

A person may have **one shop**, and that shop may have **multiple branches**. A person does not create multiple shops under the same owner arrangement.

---

## 4. Seller registration and shop approval

### 4.1 Agreed requirements

- A vendor must submit a registration application before operating a shop on the marketplace.
- The application includes required information and documents. The Admin determines which documents are required.
- The Admin reviews the application and decides whether to approve or reject it.
- A rejected vendor must submit a new application rather than reopen the rejected application.
- A waiting period of **7 days** applies after rejection.
- A vendor may submit a maximum of **3 applications in total**. If all three are rejected, the vendor cannot submit a fourth application; the Admin does not override this limit.
- A resubmitted application must include the required documents again.
- A shop is hidden from the public marketplace until it is approved.
- The shop owner retains access to the owner dashboard while the application is pending.
- The Admin records a reason when rejecting an application.
- The Admin may request additional documents from an existing vendor when necessary for business or security reasons. The request includes a reason and a deadline.
- An owner may close their shop. Reopening a closed shop requires Admin approval.
- A shop that is closed keeps its owner dashboard and historical shop data available to the owner.
- A suspended shop cannot sell but retains owner dashboard access.

### 4.2 Shop states recorded in the requirements

| State | Marketplace visibility / sales | Owner dashboard |
|---|---|---|
| Pending | Not public; cannot sell as an approved shop | Available |
| Approved | Available to operate, subject to product approval | Available |
| Rejected | Not approved for public operation | Restricted read-only access (view rejection reason, 7-day countdown, reapply button up to 3 attempts total; operational tools locked) |
| Suspended | Cannot sell | Available; operational actions restricted |
| Closed | Cannot sell | Available; historical data remains |

### 4.3 Product approval and edits

- Every new product requires Admin approval before it is published.
- Important product edits require reapproval. The important fields discussed include product name, price, description, images, category, and condition.
- Stock quantity updates do not require the important-edit approval process.
- While an important edit is under review, the previously approved version remains visible.
- If an edit is rejected, the previous approved version remains in effect.

### 4.4 Agreed decisions (formerly open)

1. **Failure to provide extra documents before deadline:** If an existing vendor fails to submit requested extra documents before the specified deadline, their shop is automatically set to **Suspended**. New sales, listings, and customer checkouts are blocked. Existing in-flight orders must still be fulfilled or refunded.
2. **Starting event for the 7-day wait:** The 7-day waiting period starts at the exact **system timestamp when the Admin records the rejection**, ensuring deterministic tracking independent of external message delivery latency.
3. **Admin-initiated shop closure:** Admin can close/terminate a shop for fraud, gross policy violations, or legal mandates. The closure requires a logged reason, triggers an immediate revocation of public visibility, and places a **14–30 day hold on payout settlements** to ensure any outstanding customer disputes, returns, or chargebacks are resolved. Reopening an Admin-closed shop requires Super-Admin authorization.
4. **Owner dashboard in `Rejected` state:** The owner receives **restricted read-only access**. They can view the rejection reason, monitor the 7-day countdown timer, and submit a new application (up to the 3-attempt lifetime limit). Operational tools (product creation, inventory changes, branch setup) remain locked.

---

## 5. Shop branch management

### 5.1 Agreed requirements

- Only the shop owner has the shop-level authority to create and manage branches; Shop Staff do not independently create branches.
- A shop may have multiple branches.
- The owner can create, activate, and deactivate branches.
- A separate Admin approval for each branch is not required.
- Branch information includes:
  - Branch name
  - Address
  - Phone number
  - Opening hours
  - Unique branch code
  - GPS coordinates
  - Branch manager

### 5.2 Agreed decisions (formerly open)

1. **Branch limits per shop plan:**
   - **Starter / Free Plan:** 1 branch (main shop).
   - **Standard / Growth Plan:** Up to 3 branches.
   - **Premium / Pro Plan:** Up to 10 branches (with custom enterprise arrangements supported for larger operations).
2. **Branch code generation:** The branch code is auto-generated by default using the format `[SHOP-CODE]-BR01`, `[SHOP-CODE]-BR02`, with the option for the owner to edit it provided it remains unique within their shop.
3. **Branch manager assignment:** Optional at branch creation (defaults to the Shop Owner), but mandatory prior to assigning dedicated Shop Staff to that specific branch.
4. **Effect of branch deactivation:**
   - New customer checkouts targeting the deactivated branch are immediately blocked.
   - Existing active orders must be fulfilled by the vendor or transferred with customer consent.
   - Branch stock records remain in the database but are marked inactive/unavailable for sale until reactivated or transferred.
5. **Branch reactivation process:** Controlled directly by the Shop Owner as a self-service toggle in the owner dashboard; does not require Admin re-approval.
6. **Mandatory GPS coordinates:** Mandatory for every branch to enable accurate routing for Anzaloti-Delivery, pickup map displays, and distance-based delivery fee calculations.

---

## 6. Product catalogue, variants, and identifiers

### 6.1 Agreed requirements

- Product stock is tracked by branch.
- Product variants have separate SKUs and separate stock quantities at each branch.
- The system generates SKUs automatically.
- Variant-specific pricing is optional.
- Categories may have their own custom attributes.
- Products use SKU identification, with barcode support where a barcode is supplied or required.
- Expiry-date and batch tracking apply to categories that require them, such as food, medicine, and cosmetics.
- Products can have images shared by the whole product and images specific to a variant.
- Normal stock quantities are tracked for each product or variant at each branch.

### 6.2 Agreed decisions (formerly open)

1. **SKU uniqueness scope:** Enforced unique per **Shop** (`shop_id + sku`). Auto-generated using the pattern `[SHOP-PREFIX]-[CAT]-[PROD-ID]-[VAR-ID]`.
2. **Barcode uniqueness scope:** Optional; if provided, it must be unique within the shop's catalogue and adhere to standard barcode validation (e.g., EAN-13, UPC-A).
3. **Admin category attribute workflow:** Admins use a dynamic schema builder in the Admin Panel to define custom attributes per category (e.g., Size, Color, Expiry Date, Material). Admins configure attribute data types (`text`, `number`, `select`, `boolean`, `date`) and toggle whether each attribute is `mandatory` or `optional` during vendor product creation.

---

## 7. Inventory management

### 7.1 Agreed requirements

- Stock is tracked separately for each branch. Shop-wide stock is an aggregate of branch stock; it is not a shared pool that allows one branch's stock to be treated as physically available at another branch.
- A central warehouse may be supported as an optional inventory location.
- Stock is reserved when payment is confirmed (or during the active checkout/payment window).
- A branch stops ordinary sales of an item when that item is out of stock, subject to vendor-enabled backorders.
- The owner and Shop Staff who have the required permission may adjust stock.
- The owner sets the low-stock threshold separately for a product at each branch.
- The system records stock movement history, including the person responsible, timestamp, previous quantity, new quantity, and movement type.
- Inventory is checked using both system records and physical/manual stock counting.
- The vendor can choose whether backorders are allowed for a product.

### 7.2 Agreed decisions (formerly open)

1. **Stock reservation release on failure/timeout:** Unpaid orders hold stock for **15 minutes**. If payment fails or the window expires, an automated worker releases the reserved stock back to available inventory. If the payment gateway reports the transaction is `Processing`, the hold is extended by up to 30 minutes.
2. **Backorder rules vs. out-of-stock:**
   - If `allow_backorders = false`: Checkout blocks purchases as soon as stock reaches 0.
   - If `allow_backorders = true`: Customers can purchase items with 0 stock, but the product page and checkout explicitly state: *"Backorder: Estimated dispatch in X days"*. The order is flagged as `Backordered` in the vendor portal.
3. **Exact stock update point for transfers:** Uses a **3-stage In-Transit model**:
   - *Stage 1 (Approved):* Stock is deducted from Source `available` and added to `in_transit`.
   - *Stage 2 (Dispatched):* Physical movement begins.
   - *Stage 3 (Received & Confirmed):* Destination branch verifies physical count; stock is deducted from `in_transit` and added to Destination `available`.
   - *Cancellation:* If cancelled before dispatch, stock moves from `in_transit` back to Source `available`.
4. **Approval for physical count differences:** Tiered approval:
   - *Minor variance (< $50 or < 5 units):* Branch Manager can adjust with a mandatory logged reason code.
   - *Major variance (≥ $50 or high-value items):* Requires Shop Owner approval before inventory numbers are officially updated.
5. **Low-stock alert recipients:** Automated in-app notifications and email/push digests are sent to the **Shop Owner** and the **Branch Manager** of the affected branch.
6. **Central warehouse access:** Controlled by the Shop Owner and designated staff members granted the `Warehouse Manager` or `Warehouse Staff` role. Admins have read-only visibility into aggregated data.
7. **Reconciliation after failed/cancelled stock operations:** Every adjustment creates an immutable ledger entry in `StockMovement`. Damaged, missing, or failed transfers that cannot be reconciled back to the source are written off as `Transfer Loss / Write-Off` with mandatory notes.

---

## 8. Transfers, stock counting, and restocking

### 8.1 Agreed requirements

- A staff member may request a stock transfer.
- The shop owner approves a transfer request.
- Authorized inventory staff may enter physical-count differences and correct quantities.
- The owner or authorized staff manually records received/restocked inventory.
- Stock adjustments keep a record of the actor, time, previous quantity, new quantity, and reason.
- Restocking records include the product, quantity, branch, date, and responsible person.
- Failed or cancelled transfers must not leave incorrect stock quantities in the system.

### 8.2 Agreed decisions (formerly open)

- All transfer, physical count, and reconciliation rules are closed and unified with the inventory controls in [7.2](#72-agreed-decisions-formerly-open).

---

## 9. Orders, checkout, and delivery

### 9.1 Order structure

- A customer may check out products from multiple shops in one checkout.
- The checkout creates a separate shop order for each shop under the customer's overall checkout/purchase.
- Shop orders remain independent for fulfilment, commission, delivery allocation, vendor earnings, and order status.
- A vendor sees and manages only their own shop's products, stock, and orders.
- The customer can track their orders.

### 9.2 Checkout and stock

- Checkout checks stock and prevents overselling.
- Supported payment methods are EVC Plus, ZAAD, and SAHAL via **WaafiPay**.
- An order is not marked paid until payment has been verified.
- The customer sees the delivery fee and total before confirming checkout.
- The customer chooses Anzaloti-Delivery or pickup from the shop.
- Pickup has no delivery fee and therefore no delivery commission.

### 9.3 Order states and payment outcomes

```text
Pending Payment -> Paid -> Processing -> Ready for Pickup/Delivery -> Completed
       |             |
       v             v
    Expired/Failed   Cancelled (where allowed by the cancellation rules)
```

- An unpaid order expires after **15 minutes**, unless the payment provider reports that the transaction is still processing.
- When a payment is still processing, its result is checked rather than immediately expiring the order.
- When it is no longer processing and remains unpaid after the 15-minute window, the order expires and its reserved stock is released.
- If payment arrives late, check the order state. If the order cannot be fulfilled, refund the late payment rather than automatically treating it as a new order.
- If one shop order is paid while another shop order from the checkout remains unpaid, keep the paid order and leave the other unpaid order pending/subject to its payment timeout. The customer must be shown each shop order's separate status.

### 9.4 Cancellation, item unavailability, and returns

- A customer may request cancellation before the shop starts processing the order.
- Once processing has started, shop approval is required for cancellation.
- Cancellation decisions must check the payment state.
- If an item becomes unavailable after payment, the customer chooses between a replacement and a refund. A replacement must not be forced on the customer.
- Returns are considered for damaged, incorrect, or not-as-described items.
- The shop responds to the return request; Anzaloti handles disputes and refunds under the agreed process.
- A single general Anzaloti return policy applies across shops.
- The customer first raises a dispute with the shop. If the customer disagrees with the shop's response, the Admin reviews the dispute.

### 9.5 Delivery, pickup, and notifications

- Anzaloti operates the delivery service named **Anzaloti-Delivery**, using cars, trucks, and motorcycles.
- A customer can choose pickup, in which case no delivery fee is charged.
- For orders from multiple shops, deliveries may be separate or combined when locations and conditions allow. The delivery fee must be shown before checkout, and the shop orders remain independent.
- A driver records delivery confirmation. The customer may also confirm receipt.
- Notifications use both in-app notifications and SMS for order confirmation, payment status, preparation, pickup/delivery, and returns.

### 9.6 Agreed decisions (formerly open)

1. **Combined vs. separate deliveries across shops:**
   - **Combined Delivery:** If branches from different shops fall within the same geographic delivery zone/radius and have matching preparation timeframes, Anzaloti-Delivery consolidates them into a single courier route with a discounted combined delivery fee.
   - **Separate Deliveries:** If branches are distant or preparation schedules diverge significantly, orders are fulfilled via separate independent deliveries with separate tracking to avoid delay.
2. **Proof of Delivery & Auto-completion:**
   - Drivers complete delivery by submitting a **4-digit customer verification OTP** (or customer signature and photo proof).
   - Once submitted, order status transitions to `Delivered`.
   - The customer has **48 hours** to raise an issue or manually confirm receipt; after 48 hours without a dispute, the order auto-completes to `Completed`.

---

## 10. Payments, commissions, vendor earnings, payouts, and refunds

### 10.1 Payment methods and verification

- Primary mobile-money integration uses **WaafiPay** as an aggregator covering **EVC Plus, ZAAD, and SAHAL**.
- An order remains Pending Payment until verified.
- A screenshot by itself is never accepted as payment evidence.
- Verification checks status, reference, amount, currency, merchant destination, and prevents duplicate processing.
- Webhook callbacks are authenticated and processed idempotently.

### 10.2 Commission rules

- **Product commission:** 3% of the product amount.
- **Delivery commission:** 2% of the delivery fee only.
- Product and delivery charges are calculated separately.
- If the customer picks up the order, delivery fee and delivery commission are $0.
- Commission is calculated separately for each shop order.

### 10.3 Payment and financial records

Each record contains customer amount, Anzaloti commission, vendor net amount, status, and transaction reference. Admins have platform-wide financial visibility; vendors access only their own shop statements.

### 10.4 Vendor payouts and holds

- Vendor payout is released after the order reaches `Completed` (past the 48-hour delivery clearance window).
- Payout holds apply to unresolved disputes, returns, or cancellations.
- Payment verification and payout approval are decoupled.

### 10.5 Refund records and failures

Statuses: `Pending`, `Approved`, `Rejected`, `Completed`, `Failed`. Retries must be idempotent.

### 10.6 Payment timeout

Unpaid orders expire after 15 minutes unless reported as processing. Late payments for expired orders are refunded.

### 10.7 Agreed decisions (formerly open)

1. **Gateway selection:** **WaafiPay Aggregator (Phase 1)** is adopted to provide a single integration point for EVC Plus, ZAAD, and SAHAL. Direct telco integrations remain an option for Phase 2 based on transaction volume.
2. **Vendor payout schedule:** **Weekly automated settlement (e.g., every Monday)** or **On-Demand withdrawal** with a minimum threshold of $50, subject to the condition that the order is `Completed` and the 48-hour post-delivery dispute window has elapsed.
3. **Data retention periods:**
   - Financial, tax, and payout records: **7 years**.
   - Orders and fulfillment history: **5 years**.
   - Audit trails and security event logs: **2 years**.
   - Temporary customer verification data: **90 days** post-deletion/expiry.
4. **Recovery objectives (RPO / RTO):**
   - **RPO (Recovery Point Objective):** ≤ **15 minutes** (via continuous WAL archiving and frequent transactional snapshots).
   - **RTO (Recovery Time Objective):** ≤ **2 hours** for full platform recovery.

---

## 11. Security and permissions — agreed requirements

The platform adheres to the 45 established security controls covering:
- Accounts, sessions, 2FA (mandatory for Admin/Staff, optional for Vendor/Customer).
- Role-based access control and strict multi-vendor data isolation.
- Audit logging, incident response, and encrypted data storage.
- Server-side validation, rate limiting, and secrets management.
- Dual-authorization / second-admin approval for high-value financial actions.

---

## 12. Data retention, backup, recovery, and payment reconciliation

### 12.1 Agreed requirements

- Enforce retention schedules and secure automated data purging.
- Off-site, encrypted automated database and file backups with regular restoration tests.
- Point-in-time recovery (PITR) enabled.
- Daily reconciliation between internal order/transaction ledgers and payment provider reports.
- Immediate alerts on reconciliation anomalies or failed verification webhooks.

### 12.2 Agreed decisions (formerly open)

1. **Retention schedules:** Formally adopted as detailed in [10.7](#107-agreed-decisions-formerly-open).
2. **Target RPO and RTO:** Formally adopted as detailed in [10.7](#107-agreed-decisions-formerly-open).
3. **Provider integration approach:** Standardized on WaafiPay aggregator for EVC Plus, ZAAD, and SAHAL.
4. **Controlled manual verification fallback:** If automated gateway webhooks are temporarily unavailable:
   - Customer submits the mobile-money reference code and sending phone number.
   - Order enters `Pending Verification`.
   - Finance Staff / Admin accesses the official telecom/aggregator merchant web portal to locate the matching transaction.
   - Admin marks the payment verified in the system by entering the confirmed merchant portal receipt ID. Screenshots alone remain strictly disallowed.

---

## 13. Notifications

Agreed notification channels: **in-app notifications and SMS**. Events include order placement, payment updates, preparation, delivery dispatch/OTP, and refund status.

---

## 14. Requirements Decision Register

All previously open decisions have been finalized and approved:

| Item # | Area | Decision Topic | Agreed Outcome | Status |
|---|---|---|---|---|
| 1 | Seller Onboarding | Extra-document deadline failure | Automatic shop suspension; existing orders must still be completed or refunded | **Resolved** |
| 2 | Seller Onboarding | 7-day wait start event | Exact system timestamp when rejection is recorded by Admin | **Resolved** |
| 3 | Shop Lifecycle | Admin-initiated shop closure | Mandatory logged reason, immediate unpublishing, 14–30 day payout hold for disputes | **Resolved** |
| 4 | Shop Lifecycle | Dashboard in `Rejected` state | Restricted read-only dashboard: view reason, countdown, and reapply button | **Resolved** |
| 5 | Branches | Plan-based branch limits | Starter: 1 branch; Standard: up to 3; Premium: up to 10 (enterprise options) | **Resolved** |
| 6 | Branches | Branch code generation | Auto-generated (`[SHOP]-BR01`), owner can edit if unique within shop | **Resolved** |
| 7 | Branches | Branch manager assignment | Optional at creation (defaults to Owner); required before assigning branch staff | **Resolved** |
| 8 | Branches | Branch deactivation effect | Blocks new checkouts; active orders fulfilled/transferred; stock deactivated | **Resolved** |
| 9 | Branches | Branch reactivation | Owner self-service toggle directly in dashboard; no Admin approval needed | **Resolved** |
| 10 | Branches | GPS coordinates | Mandatory for every branch (for delivery routing, fees, pickup maps) | **Resolved** |
| 11 | Products | SKU uniqueness scope | Unique per Shop (`shop_id + sku`); auto-generated with shop prefix | **Resolved** |
| 12 | Products | Barcode uniqueness scope | Unique per shop; standard formats validated; barcode is optional | **Resolved** |
| 13 | Products | Category attribute workflow | Admin dynamic schema builder (type, required/optional per category) | **Resolved** |
| 14 | Inventory | Stock reservation release | 15-minute unpaid timeout; auto-released; extended up to 30 mins if `Processing` | **Resolved** |
| 15 | Inventory | Backorders vs. out-of-stock | If disabled, sales blocked at 0. If enabled, badged as backorder with dispatch ETA | **Resolved** |
| 16 | Inventory | Transfer stock deduction point | 3-stage In-Transit model: Available -> In-Transit -> Destination Available | **Resolved** |
| 17 | Inventory | Physical count discrepancies | Minor (< $50) adjusted by Branch Manager; Major (≥ $50) requires Owner approval | **Resolved** |
| 18 | Inventory | Low-stock alert recipients | In-app notification + email/push to Shop Owner and assigned Branch Manager | **Resolved** |
| 19 | Inventory | Central warehouse access | Shop Owner and users with `Warehouse Manager` permission role | **Resolved** |
| 20 | Inventory | Reconciliation of failures | Immutable `StockMovement` ledger; lost in-transit items written off with notes | **Resolved** |
| 21 | Orders/Delivery | Multi-shop delivery rules | Combined route & discount if same zone/time; separate routes if divergent | **Resolved** |
| 22 | Orders/Delivery | Proof of delivery & dispute flow | Driver OTP verification; marked `Delivered`; 48h dispute window before auto-complete | **Resolved** |
| 23 | Payments | Payment gateway | WaafiPay aggregator (EVC Plus, ZAAD, SAHAL) for Phase 1 | **Resolved** |
| 24 | Payouts | Vendor payout schedule | Weekly automated settlement or on-demand ($50 min), post 48h delivery clearance | **Resolved** |
| 25 | Data/Recovery | Data retention periods | Financial: 7 yrs; Orders: 5 yrs; Audit: 2 yrs; Temp customer verification: 90 days | **Resolved** |
| 26 | Data/Recovery | Initial RPO and RTO | RPO ≤ 15 minutes; RTO ≤ 2 hours | **Resolved** |
| 27 | Verification | Manual payment verification | Reference code matched against telecom portal by staff; screenshots rejected | **Resolved** |

---

## 15. Roadmap from analysis to delivery

| Step | Work | Deliverable | Status |
|---|---|---|---|
| 1 | Planning | `plan.md` | Completed |
| 2 | Requirements analysis | `Analysis.md` | **Completed & Approved** |
| 3 | Branding | `brand.md` | **Next phase** |
| 4 | Technology decisions | `tech-stack.md` | Remaining |
| 5 | System design | System architecture, data models, workflows | Remaining |
| 6 | Coding and integration | Implementation after design authorization | Remaining |
| 7 | Testing and security verification | Comprehensive test suite and security controls | Remaining |
| 8 | Deployment | Production deployment | Remaining |
| 9 | Maintenance and improvement | Operations and ongoing enhancements | Later phase |

**Next project activity:** Proceed to **Step 3: Branding (`brand.md`)** in accordance with the project workflow.
