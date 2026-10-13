# Anzaloti — Requirements Analysis

## Document status

- **Project:** Anzaloti — multi-vendor e-commerce marketplace
- **Document:** `Analysis.md`
- **Current SDLC phase:** Requirements Analysis
- **Status:** Requirements agreed so far are recorded below. Items marked **Open** have not yet received a final decision and are not treated as agreed requirements.

---

## 1. Project context

Anzaloti is a multi-vendor e-commerce marketplace. Vendors manage their shop, branches, products, stock, and shop orders. Customers can order products from one or more shops. Anzaloti manages the marketplace, approval workflows, commissions, delivery service, payment records, disputes, and platform administration.

The delivery service operated by Anzaloti is named **Anzaloti-Delivery** and may use cars, trucks, and motorcycles.

## 2. Project workflow and roadmap

This is the workflow being used for the project. Requirements analysis must be reviewed before moving on to the following documentation and implementation phases.

```text
Planning
   |
   v
plan.md
   |
   v
Requirements Analysis  <--- CURRENT PHASE
   |
   v
Analysis.md
   |
   v
Branding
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
| `plan.md` | Worked on previously |
| `Analysis.md` | Current phase; agreed requirements and unresolved decisions are recorded here |
| `brand.md` | Remaining |
| `tech-stack.md` | Remaining |
| System design | Remaining |
| Coding and integration | Remaining; do not begin before the user authorizes implementation |
| Testing and security verification | Remaining |
| Deployment | Remaining |
| Maintenance and improvement | Later phase |

### Analysis work areas

The requirements work has been organized around seller/shop approval, branches, inventory, products and variants, transfers/counting/restocking, orders and checkout, payments/commissions/payouts/refunds, security and permissions, and data retention/backup/recovery.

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
| Rejected | Not approved for public operation | Dashboard access for this state has not been finalized |
| Suspended | Cannot sell | Available |
| Closed | Cannot sell | Available; historical data remains |

### 4.3 Product approval and edits

- Every new product requires Admin approval before it is published.
- Important product edits require reapproval. The important fields discussed include product name, price, description, images, category, and condition.
- Stock quantity updates do not require the important-edit approval process.
- While an important edit is under review, the previously approved version remains visible.
- If an edit is rejected, the previous approved version remains in effect.

### 4.4 Open decisions

- What happens when an existing vendor does not provide requested extra documents before the deadline.
- The exact starting event for the 7-day wait: recording the rejection or notifying the vendor.
- The detailed Admin process and powers for closing a shop beyond the owner-initiated closure already discussed.
- Whether the owner dashboard remains available while an application/shop is in the Rejected state.

---

## 5. Shop branch management

### 5.1 Agreed requirements

- Only the shop owner has the shop-level authority to create and manage branches; Shop Staff do not independently create branches under the agreed approach.
- A shop may have multiple branches.
- The maximum number of branches depends on the shop plan. The plan limits themselves have not yet been set.
- The owner can create, activate, and deactivate branches.
- A separate Admin approval for each branch is not required under the agreed approach.
- Branch information includes:
  - Branch name
  - Address
  - Phone number
  - Opening hours
  - Unique branch code
  - GPS coordinates
  - Branch manager

### 5.2 Open decisions

- Branch limits for each shop plan.
- Whether the branch code is generated automatically or entered manually.
- Whether assigning a branch manager is mandatory.
- What happens to existing orders and stock when a branch is deactivated.
- The exact process for reactivating a deactivated branch.
- Whether GPS coordinates are mandatory for every branch.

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

### 6.2 Open decisions

- Whether SKU uniqueness is enforced across a whole shop.
- Whether a supplied barcode must be unique across a whole shop.
- The exact Admin workflow for managing category-specific attributes.

---

## 7. Inventory management

### 7.1 Agreed requirements

- Stock is tracked separately for each branch. Shop-wide stock is an aggregate of branch stock; it is not a shared pool that allows one branch's stock to be treated as physically available at another branch.
- A central warehouse may be supported as an optional inventory location.
- Stock is reserved when payment is confirmed.
- A branch stops ordinary sales of an item when that item is out of stock, subject to the still-open rules for vendor-enabled backorders.
- The owner and Shop Staff who have the required permission may adjust stock.
- The owner sets the low-stock threshold separately for a product at each branch.
- The system records stock movement history, including the person responsible, timestamp, previous quantity, new quantity, and movement type.
- Inventory is checked using both system records and physical/manual stock counting.
- The vendor can choose whether backorders are allowed for a product.

### 7.2 Open decisions

- How stock reservation is released when payment fails, times out, or remains under provider processing.
- The full rules for selling backordered items and reconciling backorders with the out-of-stock rule.
- The exact moment stock is deducted from the source branch and added to the destination branch for a transfer.
- What approval is required when a physical count differs from system stock.
- Who receives low-stock alerts.
- Which roles can view or operate the optional central warehouse.
- How stock is reconciled after failed, cancelled, or disputed operations.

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

### 8.2 Open decisions

- The detailed approval rule when a physical count does not match recorded stock.
- The precise source/destination stock update point in the transfer workflow.
- The detailed reconciliation process after a failed or cancelled transfer.

---

## 9. Orders and checkout

### 9.1 Order structure

- A customer may check out products from multiple shops in one checkout.
- The checkout creates a separate shop order for each shop under the customer's overall checkout/purchase.
- Shop orders remain independent for fulfilment, commission, delivery allocation, vendor earnings, and order status.
- A vendor sees and manages only their own shop's products, stock, and orders.
- The customer can track their orders.

### 9.2 Checkout and stock

- Checkout checks stock and prevents overselling.
- Supported payment methods are EVC Plus, ZAAD, and SAHAL, subject to the provider integration decision still listed in the open items.
- An order is not marked paid until payment has been verified.
- The customer sees the delivery fee and total before confirming checkout.
- The customer chooses Anzaloti-Delivery or pickup from the shop.
- Pickup has no delivery fee and therefore no delivery commission.

### 9.3 Agreed order states and payment outcomes

The order-state flow discussed is:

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
- An order must not be automatically marked completed without delivery evidence merely because the customer does not confirm. The driver-record and dispute process applies.
- Notifications use both in-app notifications and SMS for:
  - Order confirmation
  - Payment success or failure
  - Order preparation
  - Pickup or delivery
  - Return and refund updates

### 9.6 Open decisions

- Detailed rules for deciding when orders from multiple shops may share one delivery versus requiring separate deliveries.
- Detailed delivery proof and customer-confirmation/dispute handling.
- Further operational details for returns and delivery-related disputes where the agreed general process does not already specify the outcome.

---

## 10. Payments, commissions, vendor earnings, payouts, and refunds

### 10.1 Payment methods and verification

- The intended mobile-money methods are **EVC Plus, ZAAD, and SAHAL**.
- An order remains Pending Payment until the payment has been verified.
- A screenshot by itself is not sufficient evidence that a payment succeeded.
- Payment verification must check the payment status, transaction reference, amount, currency, intended merchant destination, and duplicate use before marking an order paid.
- Provider callbacks or server-to-server verification must be authenticated and processed idempotently where the provider supports them.
- A transaction must not be mapped to multiple orders.
- A repeated callback must not process the same payment twice.
- If an excess or duplicate payment is suspected, it is investigated; a second payment is not automatically applied to a new order.

### 10.2 Commission rules

The commission rules recorded in the latest payment examples are:

- **Product commission:** 3% of the product amount.
- **Delivery commission:** 2% of the delivery fee only.
- Product and delivery charges are calculated separately.
- If the customer picks up the order, there is no delivery fee and no delivery commission.
- Commission is calculated separately for each shop order.

Examples recorded during the requirements discussion:

| Transaction portion | Amount | Anzaloti commission | Amount remaining before other costs |
|---|---:|---:|---:|
| Shop A product order | $100.00 | $3.00 | $97.00 for the vendor's product portion |
| Shop B product order | $50.00 | $1.50 | $48.50 for the vendor's product portion |
| Product portion | $100.00 | $3.00 | $97.00 for the vendor's product portion |
| Delivery portion | $5.00 | $0.10 | $4.90 of the delivery fee before other costs |

For a product total of $10 and a delivery fee of $2, the product commission is $0.30 and the delivery commission is $0.04. For pickup, the product commission still applies but delivery commission is $0.

### 10.3 Payment and financial records

Each payment record includes:

- Customer payment amount
- Anzaloti commission
- Vendor's remaining amount
- Payment status
- Transaction reference

The Admin can view platform-wide payment records, commissions, fund holds/releases, and refunds. Vendors can view only their own financial reports and commissions.

### 10.4 Vendor payouts and holds

- Vendor payout is released after the order is completed and pickup/delivery is confirmed.
- Funds connected to an unresolved dispute, cancellation, return, or refund remain on hold as applicable.
- Refund/dispute handling must take place before the affected payout is released.
- If a refund is approved, process the refund and do not release the affected funds.
- If a refund is rejected, the affected funds may be released when no other hold applies.
- Payment verification and payout approval are separate steps.

### 10.5 Refund records and failures

A refund record includes the amount, reason, order, and status. The statuses discussed are:

`Pending`, `Approved`, `Rejected`, `Completed`, and `Failed`.

- A failed refund is marked **Refund Failed**.
- Retrying a refund must be safe and must avoid issuing the same refund twice.
- The Admin resolves refund cases that cannot be completed normally.

### 10.6 Payment timeout

- An unpaid order expires after 15 minutes unless the payment is reported as still processing.
- The system checks the result of a processing payment.
- If the payment is still unpaid and not processing after the allowed window, the order expires and stock reservation is released.
- A late payment is checked against the order's current state and refunded if the order cannot be fulfilled.

### 10.7 Open decisions

- Whether payments will be handled through **WaafiPay as one gateway/aggregator** or through **separate direct integrations** with EVC Plus, ZAAD, and SAHAL. This has not been finalized.
- The exact payout timing/settlement schedule beyond the agreed condition that the order must be completed and pickup/delivery confirmed.
- Data-retention periods for financial and related records.
- Initial Recovery Point Objective (RPO) and Recovery Time Objective (RTO).

---

## 11. Security and permissions — agreed requirements

The following 45 requirements were selected for the security and permissions requirements set. They describe intended controls; they have not yet been implemented or security-tested.

### 11.1 Accounts, login, sessions, and recovery

1. Users sign in using email or phone number and password, and can reset a password.
2. Two-factor authentication (2FA) is mandatory for System Admin and System Staff. It is optional for Vendor, Shop Staff, and Customer.
3. Three incorrect login attempts cause a 30-minute lockout.
4. Passwords must contain at least 8 characters, including letters and numbers.
5. Sessions expire after 30 minutes of inactivity for all roles.
6. The system records logins and alerts on suspicious activity.
7. Account recovery uses a verified email address or phone number. Admin and Staff recovery follows a special process.
8. A login from a new device requires additional verification, with stricter verification for Admin and Staff.
9. Shop Staff invitations must be verified and accepted, and the staff member sets a password before logging in.
10. Sensitive actions require the user's current password or 2FA.

### 11.2 Roles, permissions, and staff management

11. The System Admin manages System Staff and their custom roles/permissions. The Vendor manages Shop Staff.
12. The last active System Admin cannot be deleted or disabled until another active System Admin exists.
13. Shop Staff can access only their assigned branches. A Shop Owner can access all branches belonging to their own shop.
14. The Admin deactivates System Staff; the Vendor deactivates Shop Staff. Historical records are preserved.
15. Permission changes take effect immediately. Removed permissions stop working immediately.
16. High-risk activity may trigger an alert and temporary access restriction.
17. Role/job-need boundaries restrict access to private data; unnecessary sensitive data is hidden.

### 11.3 Audit trails, privacy, and incident response

18. Important actions are written to audit logs. Ordinary dashboard users cannot modify those logs.
19. A customer may request deletion of their data, but orders, financial matters, and other outstanding obligations are checked first.
20. Data is retained according to its type and applicable legal/business obligations.
21. For an incident, the team investigates, contains the issue, preserves evidence, records the event, and notifies the appropriate parties when required.
22. Application logs must not contain passwords, API keys, or sensitive payment data; access to logs is restricted.
23. Data exports require permission and are audited.
24. Production access is limited. Separate accounts, protected secrets, and access/change logs are used.
25. Emergency lockdown must be able to disable risky accounts, sessions, and API keys while preserving evidence.
26. Secure deletion considers legal, order, financial, and dispute obligations. Backup retention follows its retention schedule.
27. Security policy is reviewed every 3 months and after major changes.

### 11.4 Application, API, database, uploads, and infrastructure security

28. Sensitive data is encrypted in transit and at rest, and passwords are securely hashed.
29. Regular automated backups are stored separately with protection, and restoration is tested.
30. API authentication, authorization, validation, rate limits, and protection of API keys are required.
31. Validation is enforced on the server. Protections are required against SQL/NoSQL injection and cross-site scripting (XSS).
32. File uploads validate type, size, permission, and secure storage.
33. Security monitoring and alerts collect appropriate evidence logs; high-risk events may cause restricted access.
34. HTTPS, secure cookies, CSRF protection, and security headers are applied where appropriate.
35. Secrets stay in server-side environment configuration or a secrets manager. They must not be placed in the frontend or GitHub. Exposed secrets are rotated.
36. Security tests are performed before important releases, and high-risk dependency issues are addressed.
37. The database is not publicly exposed. Database users have least-privilege permissions and connections are secure.
38. Dependency vulnerabilities are checked regularly and security updates are tested.
39. Encryption keys are stored separately, access is restricted, and keys are rotated as needed.
40. Third-party service security, data handling, and failure behavior are reviewed.
41. Multi-vendor data isolation is enforced on the server for every request.

### 11.5 Payment and high-risk operation controls

42. Mobile-money payments are verified through the provider's official merchant webhook/server-to-server method where available. Reference, amount, order, and status are validated and duplicate processing is prevented.
43. The Admin panel requires 2FA, strict permission checks, session checks, and additional verification for high-risk actions.
44. High-risk Admin actions require special permissions, verification, and audit records. Second-Admin approval applies to some high-risk or large-money actions.
45. Bot protection, rate limits, and anomaly detection are used; CAPTCHA may be added when needed.

> These controls are agreed requirements for later design and implementation, not a statement that Anzaloti already has these protections working.

---

## 12. Data retention, backup, recovery, and payment reconciliation

### 12.1 Agreed requirements

- Define retention periods for orders, transactions, refunds, vendor payouts, audit logs, customer data, and temporary verification data.
- Retention must follow applicable legal and provider requirements.
- Data that no longer needs to be retained is securely deleted or anonymized.
- Schedule database and file backups.
- Store backups securely outside the production environment.
- Verify backup completion and test restoration.
- Use point-in-time recovery if supported by the selected database/hosting setup.
- Document recovery procedures and test them.
- Define initial RPO and RTO, then validate them through recovery testing.
- Payment verification for EVC Plus, ZAAD, and SAHAL must use each provider's official merchant integration where available.
- Where authenticated provider callbacks/server-to-server checks are available, use them. If they are not available, use a controlled merchant-verification process rather than treating a screenshot as proof.
- Check payment reference, status, amount, currency, merchant destination, and duplicate use before marking payment successful.
- Never store a customer's mobile-money PIN.
- Prevent duplicate processing and reconcile internal payment records with provider records.
- Keep payment verification separate from vendor payout approval.
- Apply payout holds for unresolved cancellations, returns, refunds, or disputes.
- Log and alert on critical verification failures, backup failures, suspected duplicate transactions, and reconciliation discrepancies so they can be investigated.

### 12.2 Open decisions

- Exact retention durations by data category.
- Initial RPO and RTO targets.
- The provider integration approach for the three intended mobile-money services.
- The controlled manual verification procedure to use if a provider does not offer an appropriate official automated integration.

---

## 13. Notifications

The notification channels agreed for order activity are **in-app notifications and SMS**. Events include order confirmation, payment success/failure, order preparation, pickup/delivery, and return/refund updates.

---

## 14. Open-decision register

The following items remain open. They are listed here so they are not mistaken for final decisions.

| Area | Open item |
|---|---|
| Seller onboarding | Consequence when a vendor misses an extra-document deadline |
| Seller onboarding | Exact event that starts the 7-day wait: rejection record or notification |
| Shop lifecycle | Admin-initiated shop closure powers and detailed process |
| Shop lifecycle | Owner dashboard access while in the Rejected state |
| Branches | Plan-based branch limits |
| Branches | Automatic or manual branch code |
| Branches | Whether branch manager assignment is mandatory |
| Branches | Effect of branch deactivation on orders and stock |
| Branches | Branch reactivation process |
| Branches | Whether GPS coordinates are mandatory |
| Products | SKU uniqueness scope |
| Products | Barcode uniqueness scope |
| Products | Admin process for category-specific attributes |
| Inventory | Stock reservation handling for payment failure, timeout, or provider processing |
| Inventory | Backorder rules and their relationship with out-of-stock behavior |
| Inventory | Exact source/destination stock update point for transfers |
| Inventory | Approval and correction process for physical-count discrepancies |
| Inventory | Low-stock alert recipients |
| Inventory | Central warehouse permissions and access |
| Inventory | Reconciliation after failed/cancelled stock operations |
| Orders/delivery | Rules for combining deliveries across shops versus separate deliveries |
| Orders/delivery | Detailed proof-of-delivery and non-confirmation/dispute flow |
| Payments | WaafiPay aggregator versus direct provider integrations |
| Payouts | Exact payout schedule beyond completion and delivery/pickup confirmation |
| Data/recovery | Retention durations by data category |
| Data/recovery | Initial RPO and RTO |
| Payment verification | Controlled manual method if official automated verification is unavailable |

---

## 15. Roadmap from analysis to delivery

The order below reflects the project workflow being used. It is not a claim that any later phase has already been implemented.

| Step | Work | Intended output / exit point | Status |
|---|---|---|---|
| 1 | Planning | `plan.md` | Worked on previously |
| 2 | Requirements analysis | `Analysis.md`; agree/close the remaining open decisions | Current phase |
| 3 | Branding | `brand.md` | Remaining |
| 4 | Technology decisions | `tech-stack.md` | Remaining |
| 5 | System design | Design of the agreed requirements and system boundaries | Remaining |
| 6 | Coding and integration | Implement only after requirements/design and user authorization | Remaining |
| 7 | Testing and security verification | Verify functional flows, permissions, payment handling, inventory, and recovery | Remaining |
| 8 | Deployment | Deploy the tested system | Remaining |
| 9 | Maintenance and improvement | Monitor, maintain, and improve the deployed system | Later phase |

### Requirements areas covered in this analysis

- Seller registration and shop approval
- Shop branches
- Product catalogue, variants, and identifiers
- Inventory
- Transfers, stock counting, and restocking
- Orders and checkout
- Payments, commissions, payouts, and refunds
- Security and permissions
- Data retention, backups, recovery, and payment reconciliation
- Notifications

**Next project activity:** finish reviewing the open-decision register, then proceed to `brand.md` and `tech-stack.md` in the agreed workflow. Coding has not been started as part of this analysis document.
