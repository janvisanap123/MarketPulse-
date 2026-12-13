# MarketPulse System & Application Architecture

## 1. High-Level Overview
MarketPulse is a layered **MERN** (`MongoDB`, `Express.js`, `React.js`, `Node.js`) B2B sales and marketing intelligence application built around clean separation of concerns:

```text
React SPA (Tailwind + Recharts + Socket.IO Client)
   │  REST (Axios + Cookies/JWT + CSRF)   &   WebSockets (Socket.IO)
   ▼
Express API Server (backend/app.js + backend/server.js)
   ├── Middleware (Helmet, CORS, Rate Limiter, CSRF, Auth/JWT, RBAC, Multer, Error Handler)
   ├── Routes (Thin URL mapping -> Controllers)
   ├── Controllers (Parse HTTP request -> Call Service -> Return JSON)
   └── Services (Intent Scoring, RBAC Scoping, Aggregations, Notifications, Overdue Tasks)
          │
          ▼
     MongoDB (9 Mongoose Models with compound indexes & ObjectId references)
```

---

## 2. Backend Layer Architecture (`backend/`)
- **`config/`**: Loads `.env` safely via `dotenv`, validates critical secrets (`MONGO_URI`, `JWT_SECRET`), and configures MongoDB connection.
- **`models/`**: 9 focused Mongoose schemas with schema validation, enums, password hashing hooks, and query indexes.
- **`middleware/`**:
  - `authMiddleware.js`: Validates Bearer tokens or HTTP-only `mp_token` cookies and verifies `tokenVersion` against the active database record.
  - `roleMiddleware.js`: Enforces strict endpoint-level RBAC (`admin`, `sales_manager`, `sales_representative`, `marketing_manager`).
  - `csrfMiddleware.js`: Validates double-submit `x-csrf-token` against `mp_csrf` on cookie-authenticated mutations.
  - `validateObjectId.js`: Prevents invalid MongoDB ObjectIds from causing unhandled CastErrors.
  - `uploadMiddleware.js`: Handles Multer uploads (PDF/TXT/PNG/JPEG up to 5 MB) inside `backend/uploads/`.
  - `errorMiddleware.js`: Centralized error normalization without leaking production stack traces.
- **`services/`**: Houses all business rules—never duplicated in routes or controllers.

---

## 3. Frontend Layer Architecture (`frontend/`)
- **Design System:** Tailwind CSS custom palette (`#FAF7F0` canvas, `#F1EBDD` cream, `#C6A15B` antique gold, `#E8D8AE` champagne highlight, `#4A3024` dark brown, `#2D211B` espresso) with `DM Sans`, `Playfair Display`, and `Inter`.
- **`context/` & `hooks/`**:
  - `AuthContext.jsx`: Restores session via `/api/auth/me` and holds memory token + current user state.
  - `SocketContext.jsx`: Connects Socket.IO client when authenticated and streams `notification:new` live toasts and unread badge updates.
- **`services/`**: Clean Axios modules mirroring every backend domain.
- **`pages/demo/`**: Standalone **AurumERP** demonstration website (`/demo/*`) allowing live simulation of jewellery buyer visits, session deduplication, brochure downloads, and demo contact submissions.

---

## 4. Buying Intent Scoring & Notification Flow
1. A visitor selects a tracked jewellery company in the `/demo` session bar (`DemoLayout.jsx`) and browses AurumERP pages.
2. Each page dispatches `POST /api/activities/track` with `{ companyId, sessionId, eventType, pageUrl }`.
3. `activityService.js` checks the unique `{ company, sessionId, eventType }` key to ignore duplicate events in the same browser session.
4. `intentScoringService.js` adds the backend-enforced event weight (`+5/+10/+20/+15/+30/+10`), caps at `100`, and classifies `Low` (`0–39`), `Medium` (`40–69`), or `High` (`70–100`).
5. Crossing into `High` intent—or submitting `/demo/contact`—persists `Notification` documents in MongoDB and pushes `notification:new` over `Socket.IO` rooms (`user:<id>`).
