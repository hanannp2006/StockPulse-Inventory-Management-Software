# StockPulse — MERN Inventory Management System

**StockPulse** is a full-stack SaaS-style Inventory Management System built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It enables businesses and teams to track SKUs, monitor low-stock thresholds, prevent negative stockouts, visualize inventory analytics, and audit every stock movement.

---

## Features

- **JWT Authentication:** Secure user registration, login, and protected API routes using `bcryptjs` and `jsonwebtoken`.
- **Sidebar Dashboard Workspace:** Persistent left-sidebar navigation with 6 dedicated views:
  - **Overview:** 4 interactive KPI cards, **Product Categories** donut chart (click any slice to inspect category product count), **Units by Product** vertical bar chart, **Inventory Value Flow** green area/line chart over time, **Total Price by Product** vertical bar chart, and **Recent Stock Activity** table.
  - **Products (Inventory):** Full CRUD table with search (SKU/name/supplier), category filter, stock-status filter (`In Stock`, `Low Stock`, `Out of Stock`), sorting, and **Export CSV**.
  - **Stock Movements:** Global audit log of every `IN` and `OUT` adjustment across all products with type filters, search, and **Export CSV**.
  - **Low Stock Alerts:** Dedicated view of items at or below minimum threshold (`≤ minStock`) or out of stock (`0`), with one-click **Restock** and live sidebar badge count.
  - **Categories:** Category-wise breakdown of SKUs, total units, total valuation, **Export CSV**, and quick drill-down to filtered products.
  - **Settings:** Account profile view and persistent **Light / Dark Mode** theme toggle.
- **Negative-Stock Guard & Audit Trail:** Dedicated stock adjustment workflow (`POST /api/products/:id/adjust`) that blocks stock-out quantities exceeding available stock and logs `previousQty → newQty` in `StockMovement`.
- **Validation & Centralized Error Handling:** Zod schema validation with field-level details, duplicate SKU/email detection (`409`), invalid ObjectId handling (`400`), and consistent JSON error responses.

---

## Technologies Used & Application Architecture

### Tech Stack
- **Frontend:** React 19, Vite, Custom CSS3 (Light/Dark themes, SVG Donut & Line charts, scrollable Vertical Bar charts)
- **Backend:** Node.js, Express.js, Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB Atlas with Mongoose ODM (`mongodb-memory-server` supported for isolated automated tests)
- **Testing:** Node.js built-in test runner (`node --test`) + Supertest

### Project Structure
```text
├── server/
│   ├── src/
│   │   ├── config/db.js               # MongoDB Atlas & memory-server connection
│   │   ├── controllers/               # Auth, product, stock adjustment, stats & movements logic
│   │   ├── middleware/                # JWT auth guard, Zod validator, centralized error handler
│   │   ├── models/                    # Mongoose schemas (User, Product, StockMovement)
│   │   ├── routes/                    # /api/auth and /api/products routers
│   │   ├── utils/                     # AppError and asyncHandler
│   │   ├── validators/                # Zod schemas for auth, products & stock adjustments
│   │   ├── app.js                     # Express app configuration
│   │   └── server.js                  # HTTP server entry point
│   ├── tests/api.test.js              # Backend API integration tests
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── api/client.js              # Fetch wrapper with JWT header & error parsing
│   │   ├── components/                # Sidebar, OverviewSection, OverviewCharts, StatsCards,
│   │   │                              # ProductTable, MovementsSection, AlertsSection,
│   │   │                              # CategoriesSection, SettingsSection, Modals
│   │   ├── context/AuthContext.jsx    # Auth state & token persistence
│   │   ├── pages/                     # AuthPage & DashboardPage
│   │   └── utils/csv.js               # CSV export helper
│   └── vite.config.js                 # Vite dev server with /api proxy
└── README.md
```

---

## Installation & Execution

### Prerequisites
- Node.js v18+ (tested on v24.11.0)
- npm
- A MongoDB Atlas connection string (or set `USE_MEMORY_DB=true` in `server/.env` for an instant local demo)

### 1. Clone the repository
```bash
git clone <your-public-github-repo-url>
cd <repo-folder>
```

### 2. Setup & Run the Backend
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` and set your `MONGODB_URI` (or `USE_MEMORY_DB=true`) and `JWT_SECRET`, then start the server:
```bash
npm run dev
```
The API runs on `http://localhost:5000`.

### 3. Setup & Run the Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Screenshots / Demonstration

### Overview Dashboard (KPIs, Category Donut, Units & Price Charts, Value Flow)
![Overview Dashboard](docs/screenshots/dashboard.png)

### Products & Inventory Management
![Products Table](docs/screenshots/products.png)

### Stock Movements & Audit Log
![Stock Movements](docs/screenshots/stock-movement.png)

---

## Testing & Known Limitations

### Automated Backend Tests
Run the integration test suite (uses `mongodb-memory-server` so no external DB is required):
```bash
cd server
npm test
```
Verified test cases (`6/6` passing):
1. API health check (`GET /api/health`)
2. Duplicate email rejection (`409`), invalid login rejection (`401`), and unauthorized access guard (`401`)
3. Product validation (`400` field details) and duplicate SKU rejection (`409`)
4. Stock-out negative inventory prevention (`400`), valid stock adjustment, movement history logging (`GET /api/products/:id/movements` and `GET /api/products/movements?type=OUT`), and dashboard stats calculation
5. Status filtering (`out_of_stock`) and product deletion
6. Partial product update (`PUT /api/products/:id`) and empty-payload rejection (`400`)

### Frontend Production Build Check
```bash
cd client
npm run build
```

### Known Limitations
- Each authenticated user manages an isolated inventory workspace (multi-user team roles/permissions are not included).
- Product image uploads and bulk CSV import are not included in this version (CSV export is supported).
- When running with `USE_MEMORY_DB=true`, data resets on server restart (MongoDB Atlas is used for persistent storage).

---

## Code0 Usage Experience

*(Install `frigga.code0` in VS Code, run Code0 on the 4 activities below, and update each entry with what you observed and verified.)*

### Activity 1: Reviewing Input Validation & Stock Concurrency (`server/src/validators/productValidator.js`, `server/src/controllers/productController.js`)
- **How Code0 helped:** Asked Code0 to review `productValidator.js` and `productController.js` for input validation or stock-out bypasses. Code0 confirmed negative numbers and overstock-outs are rejected, and flagged two deeper edge cases: `z.coerce.number()` accepting coercible values (like `true → 1` or `null → 0`) and `adjustStock` using a non-atomic read-then-save pattern that could race under concurrent `OUT` requests.
- **What I independently verified:** Inspected lines 4–20 of `productValidator.js` and lines 138–156 of `productController.js`, and ran `npm test` to confirm standard negative-quantity and insufficient-stock cases return `400` with field-level details.
- **Final outcome:** Verified that standard validation and negative-stock guards work as expected, and documented the `z.coerce.number()` and concurrency edge cases as concrete hardening items.

### Activity 2: Checking Centralized Error Handling & Auth Middleware (`server/src/middleware/errorHandler.js`, `server/src/middleware/auth.js`)
- **How Code0 helped:** Used Code0 to audit how Mongoose `CastError`, MongoDB duplicate key (`11000`), and JWT errors are handled, and whether any sensitive details leak. Code0 confirmed stack traces and raw DB internals are not exposed, while flagging that `auth.js` uses a dev fallback `JWT_SECRET` if unset and `CastError` reflects the invalid value.
- **What I independently verified:** Inspected `errorHandler.js` and `auth.js`, and verified via API tests and the UI that duplicate SKU/email requests return `409` (`Duplicate sku already exists`) and invalid tokens return `401` without stack traces.
- **Final outcome:** Confirmed safe JSON error responses across all routes and noted removing the `JWT_SECRET` fallback in production as a security best practice.

### Activity 3: Reviewing Chart Edge Cases & Data Reconstruction (`client/src/components/OverviewCharts.jsx`)
- **How Code0 helped:** Asked Code0 to review `CategoryDonutChart`, `ValueLineChart`, and `ScrollableBarChart` for empty states, zero quantities, and single-movement timelines. Code0 verified that empty products and zero-quantity bars are handled cleanly, and identified 3 subtle edge cases: duplicate rounded Y-axis ticks when `maxVal < 4`, stale `selectedName` if a category is removed, and `ValueLineChart` reconstructing history from current `unitPrice` within the 100-movement window.
- **What I independently verified:** Tested the Overview page in the browser (`http://localhost:5173/`) across multiple categories, zero-quantity items, and stock-in/stock-out adjustments to confirm donut slice selection, bar hover tooltips, and the green value-flow curve render accurately.
- **Final outcome:** Confirmed all Overview charts behave reliably in normal and empty states, and noted the small-integer Y-axis tick and historical price snapshot improvements.

### Activity 4: Auditing API Test Coverage (`server/tests/api.test.js`, `server/src/routes/productRoutes.js`)
- **How Code0 helped:** Asked Code0 to compare `api.test.js` against `productRoutes.js` to identify untested workflows. Code0 confirmed health, auth, creation, stock adjustment, movement history, stats, filtering, and deletion were covered, and flagged that `PUT /api/products/:id` had no test coverage for partial updates or empty-payload rejection.
- **What I independently verified:** Added the `PUT /api/products/:id` test case (testing both a `400` on `{}` and a `200` partial update) to `server/tests/api.test.js` and ran `npm test` in `server/`.
- **Final outcome:** All `6/6` integration tests now pass against an isolated in-memory MongoDB instance, closing the `PUT` route coverage gap.
