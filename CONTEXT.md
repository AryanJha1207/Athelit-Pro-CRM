# AthleitPRO CRM — Complete Frontend Context & Backend Integration Specification

This document describes the entire **AthleitPRO** dual-frontend codebase (`apps/factory` and `apps/customer`), its UI layout, every page, button, modal/drawer, validation rule, state transition, data shape, and business logic so a backend engineer or AI can build the exact matching **Firebase / Cloud Functions / Firestore / Storage** backend without guessing.

---

## 1. Monorepo Architecture & Tech Stack

- **Framework**: React `19.3.1` + Vite `8.4.0` (JavaScript JSX, ES Modules). No TypeScript, no `react-router-dom`.
- **Icons**: `lucide-react` `1.85.0`.
- **Styling**: Custom CSS variables (`tokens.css`), global styles (`global.css`), UI primitives (`ui.css`), and page/view styles (`CrmViews.css`, `LoginPage.css`, `CustomerPortalView.css`).
- **Workspace Layout**:
  - `apps/factory` — Factory Management CRM (**Admin** and **Staff** roles only). Port `5173`.
  - `apps/customer` — Independent Customer Order Tracking Portal (**Customer** role only). Port `5174`.
  - `shared/firebase` — Shared environment-based Firebase config (`VITE_FIREBASE_*`) and `FIRESTORE_COLLECTIONS` constants.
  - `firebase/` — Reserved for `firestore.rules`, `storage.rules`, and `functions/`.
- **Current Persistence**: `localStorage` key `athelitpro_crm_state_v7` via `apps/factory/src/services/crmRepository.js`. `apps/customer` currently reads static `MOCK_CUSTOMER_ORDERS` in `apps/customer/src/data/mockCustomerOrders.js`.

---

## 2. Visual Design System & UI Primitives

- **Theme**: Clean white-oriented content area (`#f5f8fd` page background, `#ffffff` cards, `#0b162c` primary ink, `#0b5ed7` primary blue, `#0b162c` dark navy sidebar with blue active pill).
- **Display Hierarchy Rule (Global)**: **Party/Customer Name (`customerName` / `partyName`) is ALWAYS primary and bold**; **Order Number (`Order No. ORD-xxxx`) is ALWAYS secondary and muted**. Never use party names as unique IDs; always key by `customerId` and `orderId`/`id`.
- **Button Variants (`src/components/ui/Button.jsx` + `ui.css`)**:
  - `primary`: Solid blue (`#0b5ed7`)
  - `dark`: Solid dark navy (`#0b162c`), often pill-rounded (`border-radius: 9999px`) for top-right `+ New order`
  - `secondary`: White with border (`#e2e8f0`)
  - `ghost`: Transparent with blue tint hover
  - `danger`: Soft red (`#fef2f2` bg, `#b91c1c` text)
  - `success`: Solid green (`#16a34a` bg, `#ffffff` text) — used for **Approve & Move to [Next Stage]** and **Mark as Dispatched**
- **Badge Tones (`Badge.jsx`)**: `neutral` (slate), `blue` (primary blue), `dark` (navy), `success` (green), `warning` (amber), `danger` (red).
- **Modal & Slide-Over Drawer (`Modal.jsx`)**:
  - `variant="modal"`: Centered dialog (`AssignCuttingTableModal`, Add Customer, Add Staff).
  - `variant="drawer"`: Full-height right-side slide-over panel (`max-width: 660px`) used for `OrderDetailModal`, `ArchivedOrderDetailDrawer`, and `AuditDetailDrawer`.

---

## 3. Shared Firebase Contract (`shared/firebase/index.js`)

Firestore collection constants:
- `customers`
- `staff`
- `orders`
- `archivedOrders`
- `cuttingTables`
- `workflowStages`
- `auditLogs`
- `factorySettings`

Environment variables (`.env.example` in both apps):
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.

---

## 4. Authentication & Role Matrix

### Factory App (`apps/factory/src/pages/LoginPage.jsx`)
- Two-column split screen: Left branding/hero illustration, Right login card with **Staff Login** / **Admin Login** pill toggle.
- Inputs: `Email or Username`, `Password` (with show/hide eye toggle), `Remember me` checkbox, `Forgot password?` modal (demo stub), and **Login to Workspace** submit button.
- **Demo Accounts (Hardcoded)**:
  - **Admin**: `admin@athelitpro.com` (or `admin` / `arjun.m`) | Password: `Admin@2026` → `{ role: 'admin', staffId: 'stf-5', name: 'Arjun Menon', title: 'Factory Operations Admin' }`
  - **Staff 1**: `staff@athelitpro.com` (`suresh.p`) | Password: `Staff@2026` → `{ role: 'staff', staffId: 'stf-1', name: 'Suresh Patil', title: 'Production Floor Lead' }`
  - **Staff 2**: `priya@athelitpro.com` (`priya.s`) | Password: `Staff@2026` → `{ role: 'staff', staffId: 'stf-2', name: 'Priya Sharma', title: 'Designer & Print Specialist' }`
  - **Staff 3**: `imran@athelitpro.com` (`imran.k`) | Password: `Staff@2026` → `{ role: 'staff', staffId: 'stf-3', name: 'Imran Shaikh', title: 'Cutting Master' }`
- **Admin vs Staff Permissions**:
  - **Admin** sees: `Overview`, `Orders`, `Collection Line`, `Cutting Tables`, `Production`, `Workflow Stages`, `Order History`, `Customers`, `Staff`, `Reports`, `Audit Trail`, `Settings`, plus `+ New order` button and `Delete Order` / `Assigned Staff` dropdown / Admin Settings cards.
  - **Staff** sees: `Overview`, `Orders`, `Collection Line`, `Cutting Tables`, `Production`, `Order History`, `Settings` (Account Profile only). Staff cannot access `Workflow Stages`, `Customers`, `Staff`, `Reports`, `Audit Trail`, `New Order`, or `Delete Order`.

### Customer App (`apps/customer/src/pages/CustomerLoginPage.jsx`)
- Designed for **Mobile OTP Authentication** (Firebase Phone Auth in backend).
- Flow: Enter 10-digit registered mobile number → **Send OTP (Demo)** → Enter 6-digit OTP (`123456` in demo) → **Verify & View Orders**. Also has one-click Quick Demo Access buttons for sample customers.
- **Strict Data Isolation Rule**: Customers must ONLY read their own `customerId` orders and ONLY see customer-safe fields (`id`, `title`, `dueDate`, `stageId`, `totalQty`, `items: [{ sku, name, qty }]`, `customerNote`). Never expose `internalNotes`, `images`, `documents`, `staffList`, `cuttingTables`, or `auditLogs`.

---

## 5. Factory App Shell & Sidebar (`AppShell.jsx`)

- **Sidebar** (dark navy `#0b162c`, fixed left on desktop, slide-in drawer on mobile):
  - Brand logo (`BrandLogo`)
  - `+ New order` bright blue CTA button (Admin only)
  - Quick `Search` trigger (`Ctrl K`)
  - Grouped Navigation:
    - `WORKSPACE`: `Overview` (badge = `attentionFlag` order count)
    - `PRODUCTION`: `Orders`, `Collection Line` (badge = unassigned Cutting-stage orders), `Cutting Tables`, `Production`, `Workflow Stages` (Admin)
    - `RECORDS`: `Order History`
    - `PEOPLE`: `Customers` (Admin), `Staff` (Admin)
    - `INSIGHTS`: `Reports` (Admin), `Audit Trail` (Admin), `Settings`
  - Footer: User avatar initials, name, role/title, **Sign Out** button.
- **Topbar**: Breadcrumb (`AthleitPRO / <Page Title>`), Global Search input (`placeholder="Search party name, order no., or phone..."`, hidden on `settings`, `reports`, `new-order`, `stages`), and User Profile pill.

---

## 6. Detailed Page-by-Page Breakdown (`apps/factory`)

### A. Overview (`OverviewView.jsx`)
1. **Header**: Time-of-day greeting (`Good morning/afternoon/evening, <FirstName>`), `"What needs you today?"`, active order count + `factorySettings.unitCode`.
2. **Dark Hero Action Banner**: Admin → `"Enter a new order"` (navigates to `new-order`); Staff → `"Open production floor board"` (navigates to `production`).
3. **6-Card KPI Strip**:
   - `Open orders`: count of orders where `stageId !== lastStageId`
   - `New / Queued`: count in `stages[0].id`
   - `In packaging`: count in stage matching `'pack'`
   - `High / Urgent`: count where `priority === 'Urgent' || priority === 'High'`
   - `Due this week`: active orders with `dueDate <= today + 7 days`
   - `Dispatched`: active orders in `lastStageId`
4. **Production Flow Card**: Horizontal step nodes (`1..N` with counts, clicking navigates to `production`) + proportional segmented bar.
5. **2-Column Visual Row**:
   - **Attention**: Orders with `attentionFlag === true`. Shows Party Name (bold), `Order No. <id> · <title>`, Priority badge. Click opens `OrderDetailModal`.
   - **Active Floor Progress**: Top 4 active orders with SVG completion ring (`Math.round(((stageIdx + 1) / stages.length) * 100)%`), Party Name, `Order No. <id> · <title> · <stageName>`, Qty, Due Date.
6. **3-Column Row**:
   - **Orders by Stage**: Vertical bar chart per stage.
   - **Top Customers**: Top 4 customers by order count with progress bars.
   - **Floor Team**: Top 4 staff from `staffList` with assigned order count badges.
7. **Live Activity Feed**: Latest 5 `activityLog` entries with actor, message, timestamp, and `View <PartyName> (<OrderId>)` button.

### B. Orders (`OrdersView.jsx`)
- **Header**: `Orders`, count subtitle, `+ New order` pill button (Admin).
- **Toolbar**: Search input (`matchesOrderSearch`), **Party Filter Pills** (`All Parties (N)` + one pill per unique `customerName`), and **Board / List** view toggle.
- **Board View**: 5-column responsive grid (`ord-board-grid`), one column per stage. Each card (`ord-card`, clickable to open `OrderDetailModal`) displays:
  - Square initials/image thumbnail + **Party Name** (bold) + `Order No. <id>`
  - Product title
  - Segmented stage progress bar
  - `<totalQty> pcs · <productType>`
  - Priority badge + `Due <dueDate>` badge
- **Table/List View**: Columns: `Party & Order No.` (Party bold, Order No. & Bill secondary), `Product`, `Designer / Master`, `Quantity`, `Delivery Date`, `Production Progress` (`StageProgress` bar).

### C. New Order (`NewOrderView.jsx` — Admin only)
- **Header**: `New order`, **Clear form** button, **Back to Orders** button.
- **Card 1 — Order & Party Booking**:
  - Toggle: `Existing Party` | `New Party` (if New Party, `handleCreateOrder` auto-creates a customer record in `customers`).
  - `Order Title` (optional; defaults to `${partyName} ${selectedTypes.join(' + ')}`).
  - `Order Number` (prefilled `ORD-${maxNum + 1}`, uppercase, required, checked for uniqueness against active `orders`).
  - `Bill No` (prefilled `AP-${1080 + orders.length + 1}`, uppercase, required).
  - `Party Name` (dropdown or text input, required).
  - `Order Placed By`, `Designer`, `Cutting Master`.
  - `Party Booking Date`, `Factory Booking Date`, `Delivery Date` (with quick pills: `Today`, `Tomorrow`, `In 3 days`, `In a week`; required).
  - `Auto Priority`: `<= 1 day` = `Urgent`, `<= 3 days` = `High`, else `Normal`, plus `Mark urgent anyway` checkbox.
- **Card 2 — Product & Size Breakdown**:
  - Multi-select `PRODUCT_TYPES` (`T-shirt`, `Tracks`, `Shorts`, `Jacket`; min 1).
  - Renders one **Size Sheet** table per selected product type (`HALF` and `FULL` rows across `garmentSizes`, numeric inputs `min="0"`). Validation requires `grandTotal > 0`.
  - `Design Reference Image (optional)`: single image upload (`accept="image/*"`, `FileReader.readAsDataURL`).
  - `Floor / Stitching Notes (optional)`: textarea.
- **Right Summary Sidebar**: Live total pieces, selected product breakdown, and **Save & Create Order** button.

### D. Collection Line (`CollectionLineView.jsx`)
- **Filter**: Shows orders where `order.stageId === cuttingStageId && !order.cuttingTableId`, filtered by global search.
- **Header**: `Collection Line`, available table count badge, **Cutting Tables →** button.
- **Table Columns**:
  - `Party / Order No.` (Party bold, `Order No. <id> · <billNo>`, clickable to open `OrderDetailModal`)
  - `Product` (`title`, `productType`, `dueDate`)
  - `Quantity` (`<totalQty> pcs`)
  - `Added to Collection Line` (`cuttingQueuedAt || updatedAt || createdAt`)
  - `Cutting Status` (`Pending` badge)
  - `Action`: **Assign Cutting Table** primary button → opens `AssignCuttingTableModal`.

### E. Cutting Tables (`CuttingTablesView.jsx`)
- **Header**: `Cutting Tables`, **Collection Line (N) →** button.
- **5-Card Overview Strip**: `Total Tables` (active), `Available`, `Occupied`, `Paused`, `Maintenance`.
- **Filter Pills**: `All`, `Available`, `Occupied`, `Paused`, `Maintenance`.
- **Table Cards Grid** (renders `cuttingTables.filter(t => t.isActive)`):
  - Header: Table name (`Table 01`..`Table 06`) + Table Status badge (`Available` green, `Occupied` blue, `Paused` amber, `Maintenance` red).
  - When **Occupied / Paused**:
    - Clickable order box: **Party Name** (bold) + `Order No. <id>`
    - `<title> · <totalQty> pcs`
    - Cutting Progress badge (`Pending`, `In Progress`, `Paused`) + `Started` or `Assigned` timestamp
    - Contextual buttons:
      - `Pending`: **Start Cutting**, **Reassign Table**
      - `In Progress`: **Pause Cutting**, **Complete Cutting**, **Reassign Table**
      - `Paused`: **Resume Cutting**, **Complete Cutting**, **Reassign Table**
  - When **Available**: `"No active order assigned"` + **Assign from Collection Line** button (if `collectionLineCount > 0`).
  - When **Maintenance**: `"Under Maintenance — Table is temporarily unavailable for order assignment."`
- **Critical Business Rule (1 Order Per Table)**:
  - `AssignCuttingTableModal` disables Occupied, Paused, Maintenance, and Inactive tables. Only `isActive && status === 'Available' && !assignedOrderId` tables can be selected.
  - Reassignment requires a 2-step confirmation inside `AssignCuttingTableModal` (`Continue to Confirm` → `Confirm Reassignment`) and atomically frees the old table while preserving cutting progress/start time on the new table.
  - **Complete Cutting** sets `cuttingStatus: 'Completed'`, frees the table (`Available`, `assignedOrderId: null`), and advances the order to `stages[currentIdx + 1]` (never hardcoding Printing).

### F. Production Board (`ProductionView.jsx`)
- **Header**: `Production Board`, open order count, `+ New order` button (Admin).
- **Toolbar**: Search input, Stage filter pills (`All` + stages with orders), **Board / List** toggle.
- **Board View**: Clean minimalistic cards (`ord-card`, clickable to open `OrderDetailModal` drawer) showing thumbnail/initials, **Party Name**, `Order No. <id>`, product title, segmented stage bar, status line (`Waiting for cutting table` / `Table 02 · In Progress` / `<qty> pcs · <productType>`), Priority & Due badges.

### G. Order Detail Drawer (`OrderDetailModal.jsx`, `variant="drawer"`)
- **Hero**: Thumbnail/initials, Stage/Priority/Due badges, **Party Name** (h2), `Order No. <id> · Bill <billNo> · <title>`, `Entered <createdAt>`.
- **Next-Step Banner**:
  - Cutting stage & unassigned → **Assign Table** button.
  - Has `nextStage` → Green **Approve & Move to [Next Stage]** button (if in Cutting with table assigned, calls `onCompleteCutting`; otherwise advances `stageId`).
  - Final stage (`!nextStage`) & not dispatched → Green **Mark as Dispatched** button (calls `onMarkDispatched(order.id, pendingMedia)`, archiving to `Order History`).
- **View-Only Circular Stage Timeline**: `1..N` stage circles (`Done`, `In Progress`, `Waiting`) — strictly non-clickable to prevent misclicks.
- **Cutting Table Allocation Panel** (shown when in Cutting stage or table assigned): Table badge, cutting status, timestamps, and Start/Pause/Resume/Complete/Reassign buttons.
- **3-Column Spec Summary**: `Party Name`, `Order / Bill No`, `Product Type & Qty`, `Designer`, `Cutting Master`, `Delivery Date`.
- **Size Breakdown & Quantity**: Editable `HALF`/`FULL` matrix toggled by **Edit / Add Quantity**.
- **Images & PDF Documents**:
  - Multi-image upload (`accept="image/*"`, `multiple`) with thumbnail list & remove button.
  - Multi-PDF upload (`accept="application/pdf,.pdf"`, `multiple`) with clickable download/open link & remove button.
- **Floor Controls**: `Assigned Staff` dropdown (Admin only), `Attention Flag` checkbox, `Customer-Visible Progress Note` textarea. (Note: `Attention Reason` and `Internal Factory Notes` inputs were intentionally removed from the UI).
- **Footer**: **Delete Order** (Admin only), **Cancel**, **Save Progress**.

### H. Workflow Stages (`WorkflowStagesView.jsx` — Admin only)
- List of `stages` with order count badges and **Reset Defaults** button.
- Per-stage actions: **Move Up**, **Move Down**, **Rename / Edit Description**, **Remove Stage** (min 2 stages required; orders in deleted stage fall back to adjacent stage).
- Bottom form: **Add Stage** (`New Stage Name` + optional `Description`).

### I. Order History (`OrderHistoryView.jsx` + `ArchivedOrderDetailDrawer.jsx`)
- **Lifecycle Rule**: Only orders marked as **Dispatched** (`dispatchedAt` set) enter Order History; grouped strictly by `dispatchedAt` date (not `createdAt`).
- **Header**: `Order History`, **Export CSV** button, **Export PDF** button (opens print-ready report), **Year** selector (`2026`, `2027`, plus any dispatched year).
- **Search & Filter Bar**: Search (party name, order no., mobile), Month dropdown, Specific Date picker, Product Category dropdown, **Clear** button.
- **4 Navigation Modes**:
  1. **Search/Filter Results (Repeat Customer History)**: Grouped by dispatch date (newest first).
  2. **Annual Overview**: 4 KPI cards (`Dispatched`, `Dispatch Days`, `Unique Parties`, `Total Units`) + 12-month grid.
  3. **Monthly Day-Wise Archive**: Only dates with dispatched orders (newest first), showing date/weekday, party names, order numbers, product summaries, and dispatch times.
  4. **Daily Order List**: All orders dispatched on the selected date.
- **ArchivedOrderDetailDrawer**: Read-only right-side drawer showing Basic Info, Products & Specifications, Images (with click-to-open lightbox) & PDF Documents (download/open links), and Production History (`stageHistory`).

### J. Customers (`CustomersView.jsx` — Admin only)
- Searchable table (`Organization`, `Contact`, `Segment`, `Location`, `Orders`, `Total Units`, `Portal` status) + **Add Customer** modal (`name`, `contactPerson`, `email`, `phone`, `city`, `segment`).
- Clicking a row opens Customer Detail Modal with contact info, **Enable/Disable Customer Portal** toggle, **New Order** shortcut, and **Related Orders** table.

### K. Staff (`StaffView.jsx` — Admin only)
- Searchable table (`Staff Member`, `Role & Department`, `Shift`, `Assigned Orders` badges, clickable `Status` pill cycling `Active` → `On Leave` → `Off Shift`) + **Add Staff Member** modal.

### L. Reports (`ReportsView.jsx` — Admin only)
- 4 KPI cards (`Total Orders`, `In Production`, `Dispatched`, `High / Urgent`), `Orders by Manufacturing Stage` progress bars, `Customer Order Summary` table, `Staff Workload` list.

### M. Audit Trail (`AuditTrailView.jsx` + `AuditDetailDrawer.jsx` — Admin only)
- **4 KPI Cards**: `Total Activities`, `Staff Accounts`, `Recent Activities` (24h), `Categories Logged`.
- **Filters**: Search (staff, party, order no., action, description), `Staff` dropdown, `Category` dropdown (`Orders`, `Production`, `Cutting Tables`, `Customers`, `Staff`, `Workflow`, `Settings`), `Action Type` dropdown, `From Date`, `To Date`, **Clear**.
- **Activity List**: Staff initials, name, role, action label, Party Name (primary) & Order No. (secondary), `Previous → New` diff pill, category badge, timestamp.
- **AuditDetailDrawer**: Right-side drawer with actor info, action, affected record, timestamp, side-by-side **Previous Value** vs **New Value** comparison boxes, and description.
- **Live Logging**: `recordAuditLog` in `App.jsx` automatically appends entries for order creation, quantity/stage/detail updates, cutting table assignment/reassignment/completion, and order dispatch using the signed-in `user` identity.

### N. Settings (`SettingsView.jsx`)
- **Account Profile** (All users): Read-only Name/Email, Role badge, **Reset Workspace Data** button (`crmRepository.resetState()`).
- **Edit Sizes** (Admin): Reorder left/right, rename, delete (min 1), add size, **Reset Defaults**.
- **Cutting Tables Management** (Admin): Table listing `Table 01..N` with **Rename**, **Maintenance / Set Available** toggle (disabled if order assigned), **Activate / Deactivate** toggle (disabled if order assigned), and **Add Table** form.
- **Factory Unit Configuration** (Admin): `Factory Name`, `Unit Code`, `Daily Target Capacity (Units)`, `Default Lead Time (Days)`, **Save Factory Settings**.

---

## 7. Backend Integration Mapping (Recommended Endpoints / Cloud Functions)

When replacing `crmRepository.js` (`localStorage`) with Firebase:
1. **Auth**: Firebase Auth (Email/Password for Admin & Staff with custom claims `{ role: 'admin' | 'staff', staffId }`; Firebase Phone OTP for Customers with custom claims `{ role: 'customer', customerId }`).
2. **Firestore Collections**: `customers`, `staff`, `orders`, `archivedOrders`, `cuttingTables`, `workflowStages`, `auditLogs`, `factorySettings`.
3. **Atomic Transactions (Cloud Functions / Firestore Transactions)**:
   - `assignCuttingTable(orderId, tableId)` & `reassignCuttingTable(orderId, newTableId)`: Enforce 1-order-per-table (`table.isActive && table.status === 'Available' && !table.assignedOrderId`) server-side.
   - `completeCutting(orderId)`: Release table + advance `order.stageId` + append `stageHistory` + write `auditLogs`.
   - `markOrderDispatched(orderId)`: Validate order is at final stage, move document from `orders` to `archivedOrders` with server `dispatchedAt` timestamp, write `auditLogs`.
4. **Cloud Storage**: Upload `orderImages` and `orderDocuments` (PDFs) to Storage paths (e.g. `orders/{orderId}/images/...`, `orders/{orderId}/documents/...`) and store download URLs/metadata in Firestore instead of base64 data URLs.
5. **Security Rules**: Strictly deny `customers` read access to `staff`, `auditLogs`, `cuttingTables`, `archivedOrders` (unless customer-safe subset), and any `orders` where `resource.data.customerId != request.auth.token.customerId`, and strip/separate `internalNotes`, `images`, and `documents` into factory-only subcollections/fields.
