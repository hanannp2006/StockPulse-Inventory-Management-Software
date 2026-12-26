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

> Add your screenshots to `docs/screenshots/` and update the links below before pushing to GitHub.

- **Overview Dashboard (KPIs, Donut, Bar & Line Charts):** `docs/screenshots/overview.png`
- **Products Table & Filters:** `docs/screenshots/products.png`
- **Stock Adjustment & Audit History:** `docs/screenshots/stock-adjust.png`
- **Dark Mode / Low Stock Alerts:** `docs/screenshots/alerts.png`

---

## Testing & Known Limitations

### Automated Backend Tests
Run the integration test suite (uses `mongodb-memory-server` so no external DB is required):
```bash
cd server
npm test
```
Verified test cases (`5/5` passing):
1. API health check (`GET /api/health`)
2. Duplicate email rejection (`409`), invalid login rejection (`401`), and unauthorized access guard (`401`)
3. Product validation (`400` field details) and duplicate SKU rejection (`409`)
4. Stock-out negative inventory prevention (`400`), valid stock adjustment, movement history logging (`GET /api/products/:id/movements` and `GET /api/products/movements?type=OUT`), and dashboard stats calculation
5. Status filtering (`out_of_stock`) and product deletion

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

### Activity 1: Reviewing Input Validation (`server/src/validators/productValidator.js`)
- **How Code0 helped:** *(e.g., Asked Code0 to review `createProductSchema` and `adjustStockSchema` for missing edge cases like negative prices or decimal quantities.)*
- **What I independently verified:** Tested `POST /api/products` and `POST /api/products/:id/adjust` with invalid payloads (`quantity: -5`, empty `sku`) and confirmed `400` responses returned structured field errors.
- **Final outcome:** *(Describe the result.)*

### Activity 2: Checking Centralized Error Handling (`server/src/middleware/errorHandler.js`)
- **How Code0 helped:** *(e.g., Used Code0 to verify how Mongoose `CastError`, `ValidationError`, and Mongo `11000` duplicate key errors are mapped to HTTP status codes.)*
- **What I independently verified:** Tested duplicate SKU creation and malformed product IDs and confirmed clean `409` and `400` JSON responses without leaking stack traces.
- **Final outcome:** *(Describe the result.)*

### Activity 3: Improving Chart & UI Edge Cases (`client/src/components/OverviewCharts.jsx`)
- **How Code0 helped:** *(e.g., Used Code0 to inspect how `ValueLineChart` and `CategoryDonutChart` handle empty states or zero-quantity products.)*
- **What I independently verified:** Tested the Overview page in the browser with multiple categories and stock-in/stock-out movements, confirming the charts and tooltips update accurately.
- **Final outcome:** *(Describe the result.)*

### Activity 4: Auditing API Test Coverage (`server/tests/api.test.js`)
- **How Code0 helped:** *(e.g., Asked Code0 to suggest additional edge-case assertions for stock-out limits and movement filtering.)*
- **What I independently verified:** Ran `npm test` in `server/` and confirmed all 5 integration tests passed.
- **Final outcome:** *(Describe the result.)*
