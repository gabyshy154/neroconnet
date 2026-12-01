# Paper revision instructions: ERD and sync (for Claude)

**Who this is for:** Claude (or a teammate) editing the capstone paper.
**Target document:** `CAPSTONE 1 PAPER_Gabisay_Manalili_Manango_Paderanga` (the updated version with the API Bridge 24-hour sync, matching `(5).pdf`).
**When to apply:** after the defense. The paper is frozen until then.

## How to use this file

1. Open the paper (.docx or Google Doc) together with this file.
2. Apply the edits in order, from **Edit 1** to **Edit 9**. Each edit says where it is, the exact text to find, and what to replace it with.
3. Find text exactly as quoted. Page numbers are from `(5).pdf` and can shift, so search for the quoted text rather than trusting the page.
4. Change only what an edit says. Keep the paper's existing formatting (APA 7, fonts, captions, table style).
5. If quoted text can't be found, it was probably already reworded. Skip that edit and report it; don't guess.
6. When done, list each edit as **done**, **skipped (already fixed)** or **not found**.

**Wording rules for the whole paper:** never write "POS", "Loyalty" (say "NPC"), or "AI" for the system's own features. The shop is non-VAT. NeroConnect records payments but does not process them.

## Files in this folder

| File | Use |
|---|---|
| `figures/fig11-products-inventory.png` | Replaces Figure 11 (both its page and its "Continuation" page) |
| `figures/fig12-users-access.png` | Replaces Figure 12 (both its page and its "Continuation" page) |
| `figures/fig13-ordering.png` | Replaces Figure 13 |
| `figures/fig14-billing.png` | Replaces Figure 14 |
| `figures/fig15-fulfillment.png` | Replaces Figure 15 |
| `figures/fig16-support.png` | Replaces Figure 16 (unchanged content, redrawn in the same style) |
| `figures/fig17-synchronization.png` | Replaces Figure 17 (unchanged content, redrawn in the same style) |
| `figures/complete-erd-all-tables.png` | Optional: all tables on one page, for an appendix |
| `NeroConnect-ERD-revised.drawio` | Editable source. Open in app.diagrams.net. Page 1 is the complete ERD, pages 2–8 are Figures 11–17. |

---

## Edit 1 · Replace the ERD figures (Figures 11–17)

**Where:** "Entity Relationship Diagram (ERD)" section, about pp. 59–67.

- Replace each figure image with the matching PNG from `figures/`.
- Keep the captions as they are: "Figure 11 Products & Inventory ERD", "Figure 12 Users & Access ERD", "Figure 13 Ordering ERD", "Figure 14 Billing ERD", "Figure 15 Fulfillment ERD", "Figure 16 Support ERD", "Figure 17 Synchronization ERD".
- Figures 11 and 12 currently take two pages each ("Figure 11 Continuation", "Figure 12 Continuation"). The new Figures 11 and 12 fit on one page each, so **delete the two "Continuation" pages**. If an image is too small to read at page width, keep the Continuation page and split the image instead.

What changed in the figures, for reference (do not paste this into the paper):

| Figure | Change |
|---|---|
| 11 | PRODUCTS: `base_cost`/`base_price` → `material_cost`, `labor_cost`, `overhead_cost`, `markup_percent`, `selling_price`, plus `scheduled_price`, `price_effective_at`, `available_sizes` (Formula 2, scheduled price changes). PRODUCT_VARIANTS → **MATERIALS** (LOCAL ONLY; raw materials with `stock_quantity`, `reorder_point`, `unit_cost`). INVENTORY: `variant_id` → `material_id`. PRINTING_METHODS: screen-print rates per color and per sq. in. PRODUCT_DESIGNS: `status` (Under Review / Revision Required / Approved), `review_note`, `reviewed_by`, `reviewed_at`, `order_item_id`, `side`. |
| 12 | USERS: `account_status`, `status_reason`, `customer_type`, `npc_number`, `npc_qr_code`. USER_ROLES: `job_title`, `team`, `tags`, `permissions` (per module), `schedule`. **EMPLOYEE_ROLES removed.** MEMBERSHIP_TIERS: `points_threshold`. USER_MEMBERSHIPS: `issued_by` (NPC-P / NPC-B). LOYALTY_TRANSACTIONS → **NPC_POINTS_TRANSACTIONS** (no `points_redeemed`; adds `reason`, `recorded_by`). |
| 13 | ORDERS: removed `tax_amount`, `payment_method`, `completed_at`; added sales person, channel, current stage, claim method, delivery address, event date, deadline, credit term, tier at order, volume discount, credit charge, cloned-from order, `customer_confirmed_at`, `approved_at`, `released_at`, `ready_at`, `claimed_at`. ORDER_ITEMS: `product_id`, `material`, `color`, `colors_count`, `print_zones`, `size_quantities`. |
| 14 | QUOTATIONS: required downpayment, PDF, email, `approved_by`. INVOICES: `balance_due`, PDF, email. PAYMENTS: gateway fields removed; `reference_code`, `is_downpayment`, `sales_invoice_issued`, `recorded_by`. |
| 15 | TASKS: `team`, `assigned_by`, `completed_by`, `completed_at`, `scan_via` (one task per production stage, recorded by QR scan). COMMISSIONS: `sales_person_id`, `pieces`, `rate_per_piece` (₱20), `posted_at`, `paid_at`. |
| 16–17 | No column changes. |

## Edit 2 · Replace the ERD paragraph

**Where:** the paragraph right after Figure 17, about p. 68.

**Find** (first paragraph only; keep the second paragraph that starts "Primary and foreign key relationships…"):

> Figures 11 to 17 show the Entity Relationship Diagram (ERD) of the NeroConnect system. The ERD presents the database structure and the relationships among the entities used throughout the application. It is organized into modules: Products and Inventory, Users and Access, Ordering, Billing, Fulfillment, Support, and Synchronization. The core entities are Users (customers and employees, distinguished by user type and role), Products (with categories, variants, printing methods, quantity price breaks, and customer designs), Orders and Order Items, Quotations, Invoices, Payments, Memberships and Loyalty Transactions, Inventory, Tasks and Commissions for production tracking, and FAQs. Financial and operational reports are generated from the order, billing, and inventory records.

**Replace with these two paragraphs:**

> Figures 11 to 17 show the Entity Relationship Diagram (ERD) of the NeroConnect system. The ERD presents the database structure and the relationships among the entities used throughout the application. It is organized into modules: Products and Inventory, Users and Access, Ordering, Billing, Fulfillment, Support, and Synchronization. The core entities are Users (customers and employees, with per-module access for employees), Products (with categories, printing methods, quantity price breaks, and customer designs), Materials and Inventory movements, Orders and Order Items, Quotations, Invoices, Payments, NPC Memberships and NPC Points Transactions, production Tasks, Commissions, and FAQs. Products store the Formula 2 cost inputs and a scheduled selling price. Each order keeps its price breakdown from the time it was placed, its claim method, and its current production stage. Each production stage completed by a QR scan is recorded as a task with the staff member and time. Payments are recorded with their reference codes only, since NeroConnect does not process payments. Financial and operational reports are generated from the order, billing, and inventory records.
>
> The ERD also shows where each table is stored. The local PostgreSQL database holds all tables, while the cloud database (Supabase) holds only the tables marked "Cloud + Local" that the Customer Portal needs. These tables use universally unique identifiers (UUIDs) as primary keys so records created on either side cannot collide, and they carry the standard synchronization fields (version, update time, deletion flag, and origin). The Synchronization module contains the outbox, checkpoint, and conflict log tables used by the API Bridge.

## Edit 3 · Sync interval in the algorithm (5 minutes → 24 hours)

**Where:** "Database Synchronization Algorithm (API Bridge)", step 1, about p. 46.

**Find:**

> 1. Runs every five minutes, and immediately when connectivity is restored.

**Replace with:**

> 1. Runs once every 24 hours when an internet connection is available, immediately when connectivity is restored, and whenever the admin starts a manual sync.

**Why:** the scope, limitations, Figure 4 text and conceptual framework all say every 24 hours.

## Edit 4 · List of synced tables in the flowchart text

**Where:** "API Bridge Synchronization Flowchart", first paragraph, about p. 47.

**Find:**

> Each database records every change to the synchronized tables (Products, Users, Orders, and FAQs) in a local outbox, which acts as a queue of pending changes.

**Replace with:**

> Each database records every change to the synchronized tables (the tables marked "Cloud + Local" in Figures 11 to 17, such as Products, Users, Orders, and FAQs) in a local outbox, which acts as a queue of pending changes.

**Why:** the ERD also marks PRODUCT_CATEGORIES, PRODUCT_PRICE_BREAKS, PRINTING_METHODS, ORDER_ITEMS and PRODUCT_DESIGNS as Cloud + Local.

## Edit 5 · Table 3 (Data Ownership Rules), product catalog row

**Where:** Table 3 "Data Ownership Rules for Synchronization Conflicts", about p. 49.

In the first column of the **Product catalog** row, change the list:

- **Find:** `(PRODUCT_CATEGORIES, PRODUCTS, PRODUCT_PRICE_BREAKS, PRODUCT_VARIANTS, PRINTING_METHODS)`
- **Replace with:** `(PRODUCT_CATEGORIES, PRODUCTS, PRODUCT_PRICE_BREAKS, PRINTING_METHODS)`

Keep that row's other cells: Local (admin) · Always · "The admin sets products, prices, and price breaks".

**Note:** the extracted text of this table is misaligned, so check the reason column in the .docx. Each row should read like this when done:

| Data | Authoritative side | Condition | Reason |
|---|---|---|---|
| Product catalog (PRODUCT_CATEGORIES, PRODUCTS, PRODUCT_PRICE_BREAKS, PRINTING_METHODS) | Local (admin) | Always | The admin sets products, prices, and price breaks |
| USERS: profile fields (name, email, phone, address) | Cloud | Always | Customers edit their own details in the portal |
| USERS: tier_name, points_balance, npc_number, npc_qr_code | Local (admin) | Always | Staff record purchases and membership; the master record is local |
| ORDERS, ORDER_ITEMS | Cloud | Before admin approval (approved_at is empty) | The customer is still editing the order |
| ORDERS, ORDER_ITEMS | Local (admin) | After admin approval (approved_at is set) | Staff handle quotation, payment, and production |
| PRODUCT_DESIGNS | Cloud | Before admin approval of the design | The customer uploads and replaces files |
| PRODUCT_DESIGNS | Local (admin) | After approval | Staff approve and use the file for production |
| Any other synced data not listed | Later updated_at wins | Always | Fallback rule |

## Edit 6 · Table 3, delete the stock count row

**Find** the row **"Stock count (stock_quantity) · Local (admin) · Always · Staff manage inventory; the cloud only shows a copy"** and **delete the whole row**.

**Why:** stock is now in MATERIALS, which is LOCAL ONLY, so it never syncs and can't conflict.

## Edit 7 · Table 3, USERS tier and points row

- **Find:** `USERS: tier_name, points_balance`
- **Replace with:** `USERS: tier_name, points_balance, npc_number, npc_qr_code`

**Why:** the NPC number and QR code are stored on USERS so the Customer Portal can show the NPC card, and the shop is the master for them.

## Edit 8 · Table 3, define "admin approval" for orders

In the two **ORDERS** rows (and the ORDER_ITEMS row that follows its order), add the column that marks approval:

- **Find:** `Before admin approval` (ORDERS row) → **Replace with:** `Before admin approval (approved_at is empty)`
- **Find:** `After admin approval` (ORDERS row) → **Replace with:** `After admin approval (approved_at is set)`

Do not change the PRODUCT_DESIGNS rows ("Before admin approval of the design" / "After approval").

## Edit 9 · Wrong table reference under Table 3

**Where:** "How the rule is applied", step 3, right after Table 3.

**Find:**

> The authoritative side in Table 2B wins

**Replace with:**

> The authoritative side in Table 3 wins

---

## Also check (report, don't change without asking)

These were found in `(5).pdf` but are outside the ERD/sync edits. List them for the team instead of fixing them:

1. **Two tables are numbered "Table 3".** Data Ownership Rules is Table 3 (p. 49), and so is Software Development Tools (p. 81, "Table 3 Continuation"). The tables after Data Ownership Rules probably need renumbering (Software Development Tools → Table 4, and so on), along with their in-text references.
2. **The List of Figures and List of Tables are out of date.** The List of Figures still shows the old ERD numbering (Figure 9 Products & Inventory ERD … Figure 14 Support ERD) and has no Synchronization ERD or API Bridge flowchart. After all edits, update both lists (in Word: right-click → Update Field → Update entire table).
3. **Remaining "Loyalty" wording in the system's own descriptions**, such as "awarding loyalty points" (Formulas section) and "Table 2 Loyalty Membership - Nero Privilege Card (NPC)". Uses of "loyalty" in the Review of Related Literature (cited studies) are fine and should stay.
