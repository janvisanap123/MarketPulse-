# MarketPulse – Complete Software Architecture Document

> **Project Name:** MarketPulse – AI-Powered B2B Sales & Marketing Intelligence Platform  
> **Tagline:** *Build. Analyze. Prioritize. Convert.*  
> **Architecture Baseline:** MERN Stack (`MongoDB`, `Express.js`, `React.js`, `Node.js`) + `Socket.IO`  
> **Document Date:** 2026-12-08  

---

## Repository Inspection & Implementation Status Notice

Before reading this architecture, note the exact verified state of the workspace (`c:\Users\JANVI\OneDrive\Desktop\project dem`) at the time this document was written:

- **Files Found in Repository:** `.git/`, `agent.md`, and `README.md`.
- **Implemented Application Code:** **None.** There are currently **no** `frontend/` or `backend/` folders, **no** `package.json` files, **no** Mongoose schemas, **no** Express routes/controllers, and **no** React components in the repository.
- **Documentation Integrity Legend Used Throughout This File:**
  - **`[PDF Required]`** — Explicitly required by the 27-page MarketPulse Project Specification PDF.
  - **`[Implemented]`** — Verified to exist in source code (currently **none** of the application modules are implemented).
  - **`[Planned / Not Implemented]`** — Required by the specification PDF, scheduled for upcoming milestones, not yet built.
  - **`[Suggested Design]`** — Recommended architectural design, schema fields, endpoints, or patterns proposed where the PDF leaves exact implementation details unspecified.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack Architecture](#2-technology-stack-architecture)
3. [Overall System Architecture](#3-overall-system-architecture)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Backend Architecture](#5-backend-architecture)
6. [Backend Folder Structure](#6-backend-folder-structure)
7. [Database Architecture and MongoDB Design](#7-database-architecture-and-mongodb-design)
8. [Authentication and Authorization Architecture](#8-authentication-and-authorization-architecture)
9. [Company and Account Management Module](#9-company-and-account-management-module)
10. [Contact and Lead Management Module](#10-contact-and-lead-management-module)
11. [Website Activity and Visitor Tracking Architecture](#11-website-activity-and-visitor-tracking-architecture)
12. [Buying Intent Scoring Engine](#12-buying-intent-scoring-engine)
13. [Marketing Campaign Management Architecture](#13-marketing-campaign-management-architecture)
14. [Analytics Dashboard Architecture](#14-analytics-dashboard-architecture)
15. [Task Management and Notification Architecture](#15-task-management-and-notification-architecture)
16. [REST API Architecture](#16-rest-api-architecture)
17. [Complete End-to-End Business Workflow](#17-complete-end-to-end-business-workflow)
18. [Security Architecture](#18-security-architecture)
19. [Performance and Reliability Architecture](#19-performance-and-reliability-architecture)
20. [Optional AI Architecture](#20-optional-ai-architecture)
21. [Development, Deployment, and Environment Architecture](#21-development-deployment-and-environment-architecture)
22. [Testing Architecture](#22-testing-architecture)
23. [Development Roadmap](#23-development-roadmap)
24. [Architecture Decisions and Future Improvements](#24-architecture-decisions-and-future-improvements)
25. [Glossary of Technical Terms](#25-glossary-of-technical-terms)

---

## 1. Project Overview

### 1.1 What MarketPulse Is `[PDF Required]`
**MarketPulse** is a Business-to-Business (B2B) sales and marketing intelligence SaaS web application built on the **MERN** stack (`MongoDB`, `Express.js`, `React.js`, `Node.js`). Its purpose is to help a B2B software vendor store target customer accounts, track how prospective companies interact with its product website, quantify each company's purchasing interest via a backend **Buying Intent Scoring Engine**, target high-intent accounts with marketing campaigns, manage follow-up tasks, and monitor conversion performance through real-time analytics dashboards.

### 1.2 The Problem It Solves & Why Businesses Need It `[PDF Required]`
In traditional B2B sales, sales teams often cold-call or email hundreds of companies without knowing which ones are actively researching a solution. That causes wasted sales hours, poorly targeted marketing campaigns, and missed revenue opportunities. Businesses need a unified intelligence platform to:
1. Centralize prospective customer company records instead of scattering them across spreadsheets.
2. Track product interest signals (such as pricing page visits and brochure downloads).
3. Rank and prioritize accounts most likely to purchase.
4. Help sales representatives focus on high-intent leads and timely follow-ups.
5. Help marketing managers target the right audience segments.
6. Give leadership live, database-backed visibility into pipeline and conversion metrics.

### 1.3 Real-World Inspiration (`Demandbase`) `[PDF Required]`
MarketPulse is inspired by **Demandbase**, a commercial B2B **Account-Based Marketing (ABM)** and **Go-to-Market (GTM)** platform that connects account data, intent signals, sales outreach, and marketing campaigns. MarketPulse is strictly an **educational implementation** of these core concepts—students are not expected to build commercial-grade anonymous IP-to-company deanonymization or live ad-network integrations.

### 1.4 Intended Users `[PDF Required]`
- **Admin:** System administrator managing user accounts, roles, settings, and full-platform data.
- **Sales Manager:** Team lead overseeing sales representatives, assigning companies/leads, and monitoring sales analytics.
- **Sales Representative:** Frontline rep managing assigned companies, updating lead stages, recording notes, and completing follow-up tasks.
- **Marketing Manager:** Marketer defining target criteria, creating campaigns, selecting target companies, and tracking campaign conversion performance.

### 1.5 Primary Objectives & Complete Business Workflow `[PDF Required]`
MarketPulse delivers 8 mandatory functional modules (plus a demonstration ERP website and optional AI extensions):
1. Authentication & Role-Based User Management
2. Company & Account Management
3. Contact & Lead Management
4. Website Activity & Visitor Tracking (Demonstration Website)
5. Backend Buying Intent Scoring Engine
6. Marketing Campaign Management
7. Analytics Dashboard (MongoDB Aggregations & Charts)
8. Task Management & Real-Time Notifications (`Socket.IO` + MongoDB)

### 1.6 Core Domain Concepts Compared

| Concept | Definition in MarketPulse | Practical Jewellery ERP Example |
| :--- | :--- | :--- |
| **Company / Account** | A prospective or existing business customer (`Companies` collection). | **ABC Jewellery** (`Industry: Jewellery`, `Location: India`, `Size: Medium`). |
| **Contact** | An individual employee working at a target company (`Contacts` collection). | **Rahul Sharma** (CEO), **Amit Verma** (Marketing Manager), **Priya Patel** (IT Manager) at ABC Jewellery. |
| **Lead** | A tracked sales opportunity tied to a company and contact (`Leads` collection) moving through sales stages. | Opportunity to sell Jewellery ERP licenses to ABC Jewellery, assigned to a Sales Representative, currently in `Qualified` stage. |
| **Website Activity** | A recorded visitor action on the demonstration ERP website (`Activities` collection). | ABC Jewellery visits the Pricing page and downloads the Jewellery ERP brochure. |
| **Buying Intent** | A backend-calculated numerical score (`0–100`) and tier (`Low`, `Medium`, `High`) derived from recorded activities. | ABC Jewellery earns `+5 +10 +20 +15 +30 = 80` points, classified as **High Intent**. |
| **Marketing Campaign** | A targeted outreach initiative aimed at companies matching specific filters (`Campaigns` & `CampaignAccounts`). | *"Q1 Jewellery ERP India Outreach"* targeting `Industry: Jewellery`, `Location: India`, `Intent Score >= 60`, `Size: Medium/Large`. |
| **Sales Task** | An actionable follow-up item assigned to a user for a company or lead (`Tasks` collection). | *"Call Rahul Sharma at ABC Jewellery to schedule ERP demo"* due tomorrow (`Pending`). |

---

## 2. Technology Stack Architecture

> **Implementation Status:** All technologies below are `[PDF Required]` / `[Planned / Not Implemented]`. Choices marked with *"or"* (`Tailwind CSS or Bootstrap`, `Axios or Fetch API`, `Recharts or Chart.js`, `MongoDB Atlas or local MongoDB`) remain **pending owner approval** before Milestone 2/3 scaffolding.

### 2.1 Frontend Technologies

| Technology | What It Is | Why It Is Used & MarketPulse Responsibility | How It Communicates |
| :--- | :--- | :--- | :--- |
| **React.js** `[PDF Required]` | Component-based JavaScript UI library. | Builds the interactive Single-Page Application (SPA) for all 13 MarketPulse pages and the Demonstration ERP Website using reusable UI components. | Renders HTML5/CSS3 views, holds UI state, triggers API client calls, and listens to `Socket.IO` events. |
| **JavaScript (ES6+)** `[PDF Required]` | Core programming language of the web and Node.js. | Powers all client-side logic, form validation, state updates, and backend server code (unified language across MERN). | Runs inside the browser for React and inside Node.js for Express. |
| **HTML5** `[PDF Required]` | Semantic markup standard. | Structures accessible forms, tables, dashboards, and demonstration website pages (rendered via React JSX). | Styled by CSS3 and manipulated by React's Virtual DOM. |
| **CSS3** `[PDF Required]` | Stylesheet language for layout and visual design. | Controls responsive grid/flex layouts, typography, badges, and interactive states across desktop and mobile viewports. | Applied alongside Tailwind CSS or Bootstrap utility/component classes. |
| **Tailwind CSS or Bootstrap** `[PDF Required — Choice Pending]` | Utility-first CSS framework (Tailwind) or component CSS toolkit (Bootstrap). | Speeds up responsive layout creation and keeps UI styling consistent across all 13 pages. | Compiles/loads into React components as class names. |
| **React Router** `[PDF Required]` | Client-side routing library for React. | Maps browser URLs (`/login`, `/dashboard`, `/companies/:id`, `/campaigns`, etc.) to page components and enforces frontend protected-route UX. | Reads/updates browser URL and renders authorized page components. |
| **Axios or Fetch API** `[PDF Required — Choice Pending]` | Promise-based HTTP client (`Axios` library or native browser `Fetch`). | Sends JSON HTTP requests from React to Express REST APIs and attaches JWT `Authorization: Bearer <token>` headers. | Communicates over HTTP/HTTPS with Express routes (`/api/*`). |
| **Recharts or Chart.js** `[PDF Required — Choice Pending]` | React charting library (`Recharts` or `Chart.js` via `react-chartjs-2`). | Renders the 6+ required dashboard charts (Leads by status, Companies by industry, Monthly lead generation, etc.). | Consumes aggregated JSON data returned by `/api/analytics/dashboard`. |

### 2.2 Backend Technologies

| Technology | What It Is | Why It Is Used & MarketPulse Responsibility | How It Communicates |
| :--- | :--- | :--- | :--- |
| **Node.js** `[PDF Required]` | JavaScript runtime built on Chrome's V8 engine. | Executes backend JavaScript outside the browser using non-blocking, event-driven I/O suitable for REST APIs and WebSockets. | Hosts the Express HTTP server and Socket.IO server. |
| **Express.js** `[PDF Required]` | Minimalist web framework for Node.js. | Handles routing, middleware pipelines, JSON parsing, RBAC enforcement, and centralized error handling. | Receives HTTP requests from React/Demo site and delegates to controllers and services. |
| **REST API** `[PDF Required]` | Stateless architectural style over HTTP (`GET`, `POST`, `PUT`, `DELETE`). | Exposes structured `/api/...` endpoints for every MarketPulse resource (`auth`, `users`, `companies`, `contacts`, `leads`, `activities`, `campaigns`, `tasks`, `notifications`, `analytics`). | Exchanges JSON payloads with React and Postman. |
| **JWT (`jsonwebtoken`)** `[PDF Required]` | Signed, self-contained JSON Web Token standard. | Provides stateless authentication—proving user identity and carrying `userId` and `role` across API requests without server-side sessions. | Sent by Express on login; stored/attached by React in `Authorization` header; verified by Express auth middleware. |
| **bcrypt** `[PDF Required]` | Adaptive cryptographic password-hashing library. | Hashes user passwords with salt before storing in MongoDB and safely compares login attempts against stored hashes. | Used by Auth controller/service before `Users` model writes and during login/password-change checks. |
| **Mongoose** `[PDF Required]` | Object Data Modeling (ODM) library for MongoDB and Node.js. | Enforces schemas, data types, validation rules, `ObjectId` references, timestamps, and indexes across the 9 collections. | Translates JavaScript model queries and aggregation pipelines to MongoDB wire commands. |

### 2.3 Database & Additional Technologies

| Technology | What It Is | Why It Is Used & MarketPulse Responsibility | How It Communicates |
| :--- | :--- | :--- | :--- |
| **MongoDB (Atlas or Local)** `[PDF Required — Choice Pending]` | NoSQL document database storing BSON/JSON-like documents. | Stores all 9 MarketPulse collections and runs aggregation pipelines for analytics dashboards. | Connected to Express via Mongoose over `MONGO_URI`. |
| **Socket.IO** `[PDF Required]` | Bidirectional, real-time WebSocket communication library (with HTTP fallback). | Pushes instant notifications to connected users when high-intent accounts, lead assignments, task due dates, status changes, or campaign targets trigger. | Attaches to the Node.js HTTP server (`server.js`) and connects to a Socket.IO client in React. |
| **Multer** `[PDF Required — Where Applicable]` | Express middleware for `multipart/form-data` file uploads. | Handles brochure or document uploads if file upload features are approved (e.g., uploading ERP brochures for Module 4). | Plugs into specific Express upload routes before the controller. |
| **Git & GitHub** `[PDF Required]` | Distributed version control system and remote repository host. | Tracks milestone commits cleanly and hosts the complete deliverable repository (`https://github.com/janvisanap123/MarketPulse-.git`). | Local Git repo initialized; remote push currently blocked by environment DNS (`502`/`403`). |
| **Postman** `[PDF Required]` | API testing and collection tool. | Tests backend REST endpoints independently (auth, RBAC, CRUD, scoring, analytics) before React integration; required final deliverable. | Sends HTTP requests directly to `http://localhost:<PORT>/api/...`. |

### 2.4 Technology Stack Diagram (`[Planned]`)

```mermaid
flowchart LR
    subgraph Client["Client Layer - Browser"]
        R["React.js + JavaScript + HTML5 + CSS3"]
        UI["Tailwind CSS or Bootstrap"]
        RR["React Router"]
        CH["Recharts or Chart.js"]
        AX["Axios or Fetch API"]
        SC["Socket.IO Client"]
    end

    subgraph Server["Backend Layer - Node.js Runtime"]
        EX["Express.js REST API"]
        AUTH["JWT + bcrypt + RBAC Middleware"]
        MUL["Multer (Where Applicable)"]
        SIO["Socket.IO Server"]
        MG["Mongoose ODM"]
    end

    subgraph Data["Database Layer"]
        DB[("MongoDB (Atlas or Local)")]
    end

    subgraph Tooling["Dev & QA Tooling"]
        GIT["Git & GitHub"]
        PM["Postman API Testing"]
    end

    R --> RR
    R --> UI
    R --> CH
    R --> AX
    R --> SC

    AX -->|"HTTPS / JSON + JWT"| EX
    SC <-->|"WebSocket Real-Time Events"| SIO
    EX --> AUTH
    EX --> MUL
    AUTH --> MG
    SIO --> MG
    MG -->|"Mongoose Queries & Aggregations"| DB
    PM -->|"Direct REST API Verification"| EX
    GIT -.->|"Version Control"| Client
    GIT -.->|"Version Control"| Server
```

---

## 3. Overall System Architecture

`[Planned / Not Implemented]`

MarketPulse follows a **three-tier client-server architecture** (Presentation Tier -> Application/Business Logic Tier -> Data Tier), extended with an event-driven real-time notification channel (`Socket.IO`) and a public-facing **Demonstration ERP Website** that acts as an activity signal producer.

### 3.1 How All Layers Connect
1. **User Interaction & React Frontend:** Users access the SPA in their browser. React Router renders public pages (`/login`, `/register`, Demonstration ERP pages) or role-protected workspace pages (`/dashboard`, `/companies`, `/leads`, etc.).
2. **API Communication:** React triggers HTTP calls via the API service layer (`Axios`/`Fetch`), attaching the stored JWT token on protected requests. Separately, the Demonstration ERP Website emits visitor events (`POST /api/activities`).
3. **Express Server & Middleware:** Requests enter `app.js`, pass through CORS/JSON body parsers, JWT authentication middleware, RBAC role guards, and input validation middleware.
4. **Controllers & Business Logic Services:** Thin controllers extract request inputs and call dedicated services (`intentScoringService`, `leadService`, `campaignService`, `analyticsService`, `notificationService`) where business rules run.
5. **Mongoose Models & MongoDB:** Services query/persist documents via Mongoose models backed by MongoDB indexes and aggregation pipelines.
6. **Socket.IO Notifications:** When key domain events happen (such as a company crossing into High Intent or a lead being assigned), `notificationService` saves a `Notifications` document in MongoDB and emits a live Socket.IO event to the target user's socket room.

### 3.2 Overall System Architecture Diagram (`[Planned]`)

```mermaid
flowchart TB
    subgraph Users["Platform Users & Visitors"]
        U1["Admin / Sales Manager / Sales Rep / Marketing Manager"]
        V1["B2B Website Visitor (Demo ERP Site)"]
    end

    subgraph Frontend["Frontend Tier (React.js SPA)"]
        DEMO["Demonstration ERP Website Pages"]
        APP["MarketPulse App Pages & Charts"]
        ROUTER["React Router & Protected Route Guards"]
        APICLIENT["API Service Layer (Axios / Fetch)"]
        SOCKCLIENT["Socket.IO Client Listener"]
    end

    subgraph Backend["Backend Tier (Node.js + Express.js)"]
        GATE["Express App (CORS, JSON Parser, Routes)"]
        MW["Middleware (JWT Auth, RBAC, Validation, Multer)"]
        CTRL["Controllers (HTTP Orchestration)"]
        SVC["Services (Intent Engine, Analytics, Notifications)"]
        ERR["Centralized Error Handler"]
        SOCKSRV["Socket.IO Server (server.js)"]
    end

    subgraph Database["Data Tier (MongoDB)"]
        ODM["Mongoose ODM & Schemas"]
        MDB[("MongoDB Collections (9 Core Collections)")]
    end

    U1 --> APP
    V1 --> DEMO
    APP --> ROUTER
    ROUTER --> APICLIENT
    DEMO -->|"Activity Events"| APICLIENT
    APP <--> SOCKCLIENT

    APICLIENT -->|"REST JSON + JWT"| GATE
    GATE --> MW
    MW --> CTRL
    CTRL --> SVC
    SVC --> ODM
    ODM <--> MDB
    SVC -->|"Emit Real-Time Alert"| SOCKSRV
    SOCKSRV -->|"Push Notification"| SOCKCLIENT
    MW -.->|"Auth / Validation Errors"| ERR
    CTRL -.->|"Runtime / Business Errors"| ERR
    ERR -.->|"Standard JSON Error Response"| APICLIENT
```

### 3.3 Request-Response Lifecycle Example: Sales Representative Creates a New Lead (`[Planned]`)

1. **User Action:** A logged-in Sales Representative opens the `Leads` page in React, fills out the "Create Lead" form (Company: *ABC Jewellery*, Contact: *Rahul Sharma*, Stage: `New`), and clicks **Submit**.
2. **Frontend Validation & API Call:** React validates required fields, sets `isLoading = true`, and calls `leadService.createLead(payload)` which sends `POST /api/leads` with header `Authorization: Bearer <jwt_token>`.
3. **Express Routing & Middleware:** Express routes the request to `leadRoutes.js`. `authMiddleware` verifies the JWT signature and attaches `req.user` (`id`, `role: "Sales Representative"`). `roleMiddleware` confirms the role is permitted to create leads. Validation middleware verifies valid `ObjectId`s for `companyId` and `contactId`.
4. **Controller & Service:** `leadController.createLead` passes the payload and `req.user` to `leadService.createLead`. The service verifies that the referenced Company and Contact exist in MongoDB, creates the `Leads` document, and—if assigned to a representative—calls `notificationService` to persist a notification and emit a `Socket.IO` event.
5. **Mongoose & MongoDB:** `Lead.create(...)` validates the Mongoose schema, writes the document with `createdAt`/`updatedAt`, and returns the saved lead.
6. **HTTP Response & UI Update:** `leadController` sends `201 Created` with the saved lead JSON. React sets `isLoading = false`, displays a success message, updates the leads list, and any targeted user receives the real-time notification.

---

## 4. Frontend Architecture

`[Planned / Not Implemented — No frontend/ directory exists yet]`

### 4.1 Entry Point & Core Layers (`[Suggested Design]`)
- **Entry Point (`src/main.jsx` or `src/index.js` & `src/App.jsx`):** Mounts the React root, wraps the app in `BrowserRouter` (React Router), `AuthProvider` (authentication state), and `SocketProvider` (real-time notifications).
- **Layout Components:** Reusable shell (`MainLayout` with `Sidebar`, `TopNavbar`, `NotificationBell`) for authenticated pages, and a separate clean `PublicLayout` / `DemoSiteLayout` for login/register and the Demonstration ERP Website.
- **Page-Level Components:** The 13 required application pages (Section 13) plus the 5 Demonstration ERP Website pages.
- **Reusable UI Components:** Data tables with pagination, search input with debouncing, filter bars, intent score badges (`Low`/`Medium`/`High`), lead stage pills, modals, form inputs with inline errors, loading spinners, and alert banners.
- **Protected Routes (`ProtectedRoute`):** Checks if the user has a valid authenticated session and an authorized role before rendering a page; redirects unauthenticated users to `/login` and unauthorized roles to an Access Denied view. *(Note: this is UX protection only; real security is enforced on the backend.)*
- **Authentication & Global State:** Managed via React Context API (`AuthContext` holding `user`, `token`, `login()`, `logout()`)—keeping state lightweight without unnecessary libraries like Redux unless later approved.
- **API Service Layer (`src/services/`):** Centralized HTTP client (`api.js` using `Axios` or `Fetch`) that sets the base URL (`VITE_API_URL` or `REACT_APP_API_URL`), injects the JWT `Authorization` header automatically, and normalizes API errors.
- **Form Validation, Loading, Error & Success States:** Every form validates inputs before submission and displays backend field errors; every API call tracks `loading`, `error`, and `success` states so the UI never freezes or fails silently.
- **Pagination & Debounced Search:** List pages (Companies, Contacts, Leads) debounce search input (e.g., `300–500 ms` delay) before calling the backend and pass `page` & `limit` query params for server-side pagination.

### 4.2 Suggested vs. Actual Frontend Folder Structure

> **Actual Workspace Status:** No `frontend/` directory exists yet (`[Not Implemented]`). Below is the **`[Suggested Design]`** folder structure to be reviewed and approved before Milestone 2:

```text
frontend/                          # [Suggested Design - Not Created Yet]
├── public/                        # Static assets (e.g., sample ERP brochure PDF)
├── src/
│   ├── assets/                    # Images, icons, global CSS
│   ├── components/                # Reusable UI components
│   │   ├── common/                # Button, Input, Modal, Loader, Pagination, Alert
│   │   ├── layout/                # Sidebar, Navbar, MainLayout, NotificationBell
│   │   ├── charts/                # 6 Dashboard chart components
│   │   └── domain/                # IntentBadge, ActivityTimeline, LeadStageSelector
│   ├── context/                   # AuthContext, SocketContext
│   ├── hooks/                     # Custom hooks (e.g., useDebounce, useAuth)
│   ├── pages/                     # 13 MarketPulse pages + Demo ERP Website pages
│   ├── routes/                    # AppRoutes, ProtectedRoute, RoleRoute
│   ├── services/                  # api.js, authService, companyService, leadService...
│   ├── utils/                     # Formatters (currency, dates, score tier helpers)
│   ├── App.jsx
│   └── main.jsx
├── .env.example
└── package.json
```

### 4.3 Frontend Component Hierarchy Diagram (`[Planned / Suggested Design]`)

```mermaid
flowchart TD
    APP["App.jsx"] --> AUTHPROV["AuthProvider (JWT & User Role State)"]
    AUTHPROV --> SOCKPROV["SocketProvider (Socket.IO Client)"]
    SOCKPROV --> ROUTER["BrowserRouter (React Router)"]

    ROUTER --> PUB["Public Routes"]
    ROUTER --> PROT["ProtectedRoute (Checks Auth & Role)"]

    PUB --> LOGIN["Login Page"]
    PUB --> REG["Register Page"]
    PUB --> DEMO["Demo ERP Website (Home, Product, Pricing, About, Contact)"]

    PROT --> LAYOUT["MainLayout (Sidebar + TopNavbar + NotificationBell)"]
    LAYOUT --> DASH["Dashboard Page (KPI Cards + 6 Charts)"]
    LAYOUT --> COMP["Companies Page (Debounced Search + Filters + Pagination)"]
    LAYOUT --> COMPDET["Company Details Page (Info + Intent Breakdown + Timeline)"]
    LAYOUT --> CONT["Contacts Page"]
    LAYOUT --> LEADS["Leads Page (Pipeline & Stages)"]
    LAYOUT --> CAMP["Campaigns & Campaign Details Pages"]
    LAYOUT --> TASKS["Tasks Page"]
    LAYOUT --> NOTIF["Notifications Page"]
    LAYOUT --> USERS["User Management Page (Admin Only)"]
    LAYOUT --> PROF["Profile Page"]

    DASH --> REUSE["Reusable UI Components (Table, Modal, Loader, ErrorBanner)"]
    COMP --> REUSE
    LEADS --> REUSE
```

---

## 5. Backend Architecture

`[Planned / Not Implemented — No backend/ directory exists yet]`

### 5.1 Layered Responsibilities (`[PDF Required]`)
The backend follows a clean **separation-of-concerns layered architecture** on Node.js and Express.js:

1. **Runtime & Entry (`server.js`):** Loads environment variables (`dotenv`), connects to MongoDB (`config/db.js`), creates the Node HTTP server wrapping the Express `app`, initializes `Socket.IO`, and starts listening on `PORT`.
2. **Express Application (`app.js`):** Configures global middleware (CORS, `express.json()`, request logging), mounts `/api/*` routers, attaches the 404 handler, and registers the centralized error-handling middleware at the end.
3. **Routes (`routes/`):** Map HTTP methods and URLs (e.g., `POST /api/companies`) to middleware chains and controller functions. **Routes must contain zero business logic.**
4. **Middleware (`middleware/`):** Cross-cutting request guards:
   - `authMiddleware`: Verifies JWT token and loads user identity.
   - `roleMiddleware`: Checks if `req.user.role` is allowed on that endpoint.
   - `validateMiddleware`: Validates request payloads and MongoDB `ObjectId` parameters.
   - `errorMiddleware`: Centralized Express error handler `(err, req, res, next)` returning consistent JSON error structures and HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`).
5. **Controllers (`controllers/`):** Extract validated data from `req.body`, `req.params`, and `req.query`, invoke the appropriate service(s), and send standardized HTTP responses (`200`, `201`, etc.).
6. **Services (`services/`):** Contain core domain logic—buying intent score calculation, duplicate-event prevention, lead stage/conversion workflows, campaign audience matching, MongoDB dashboard aggregations, and notification creation/Socket.IO emission.
7. **Models (`models/`):** Mongoose schemas defining field types, constraints, `ObjectId` references, timestamps, and indexes.
8. **Utilities & Config (`utils/`, `config/`):** Reusable helpers (custom `AppError`, token generator, pagination helper) and database/environment setup.

### 5.2 API Request Lifecycle (`[Planned]`)
`Client (React / Demo Site / Postman) -> Route -> Middleware (JWT + RBAC + Validation) -> Controller -> Service (Business Logic) -> Model (Mongoose) -> MongoDB -> Service -> Controller -> JSON Response`

### 5.3 Backend Layered Architecture Diagram (`[Planned]`)

```mermaid
flowchart LR
    CL["Client (React / Demo Site / Postman)"] -->|"HTTP Request + JWT"| RT["Routes Layer (routes/*.js)"]
    RT --> MW["Middleware (Auth JWT, RBAC, Validation, Multer)"]
    MW -->|"Valid & Authorized"| CT["Controllers Layer (controllers/*.js)"]
    CT --> SV["Services Layer (Business Logic, Intent Engine, Aggregations)"]
    SV --> MD["Models Layer (Mongoose Schemas)"]
    MD <-->|"Queries & Pipelines"| DB[("MongoDB")]
    SV -->|"Real-Time Events"| IO["Socket.IO Emitter"]
    IO -->|"WebSocket Push"| CL
    CT -->|"HTTP Status + JSON"| CL
    MW -.->|"400 / 401 / 403 Error"| ERR["Centralized Error Middleware"]
    CT -.->|"Unhandled / Domain Error"| ERR
    ERR -.->|"Formatted JSON Error"| CL
```

---

## 6. Backend Folder Structure

> **Actual Workspace Status:** None of these folders exist in the repository yet (`[Not Implemented]`). The structure below is the **`[PDF Required]`** suggested structure from Section 9 of the specification PDF.

### 6.1 Folder-by-Folder Breakdown

| Folder / File | Responsibility | Files Inside (`[Suggested Design]`) | Communicates With | Practical MarketPulse Example |
| :--- | :--- | :--- | :--- | :--- |
| **`config/`** | Database connection and external/environment configuration. | `db.js`, `env.js` | `server.js`, `models/`, MongoDB | `db.js` connects Mongoose to `MONGO_URI` at startup and logs connection errors cleanly. |
| **`models/`** | Mongoose schemas, validation rules, `ref` links, and indexes. | `User.js`, `Company.js`, `Contact.js`, `Lead.js`, `Activity.js`, `Campaign.js`, `CampaignAccount.js`, `Task.js`, `Notification.js` | `services/`, `controllers/`, MongoDB | `Company.js` defines `companyName`, `industry`, `companySize`, `status`, `intentScore`, and indexes. |
| **`controllers/`** | Parse HTTP requests, call services, return HTTP status codes & JSON. | `authController.js`, `userController.js`, `companyController.js`, `contactController.js`, `leadController.js`, `activityController.js`, `campaignController.js`, `taskController.js`, `notificationController.js`, `analyticsController.js` | `routes/`, `services/`, `middleware/` | `activityController.recordActivity` calls `activityService` and returns `201` with updated intent score. |
| **`routes/`** | Define Express URL endpoints and attach auth/RBAC/validation middleware. | `authRoutes.js`, `userRoutes.js`, `companyRoutes.js`, `contactRoutes.js`, `leadRoutes.js`, `activityRoutes.js`, `campaignRoutes.js`, `taskRoutes.js`, `notificationRoutes.js`, `analyticsRoutes.js` | `app.js`, `middleware/`, `controllers/` | `companyRoutes.js` maps `GET /api/companies` and `DELETE /api/companies/:id` with role guards. |
| **`middleware/`** | Request interception: JWT verification, RBAC, input validation, Multer, error handling. | `authMiddleware.js`, `roleMiddleware.js`, `validateObjectId.js`, `errorMiddleware.js`, `uploadMiddleware.js` | `routes/`, `app.js`, `utils/` | `roleMiddleware(["Admin", "Marketing Manager"])` blocks a Sales Rep from `POST /api/campaigns` with `403`. |
| **`services/`** | Pure business logic isolated from HTTP transport details. | `intentScoringService.js`, `activityService.js`, `campaignService.js`, `analyticsService.js`, `notificationService.js`, `leadService.js` | `controllers/`, `models/`, `utils/`, Socket.IO | `intentScoringService.recalculateScore(companyId)` sums valid activity weights, normalizes to max 100, and triggers a high-intent notification. |
| **`utils/`** | Shared helper classes and pure utility functions. | `AppError.js`, `generateToken.js`, `paginationHelper.js`, `constants.js` | `controllers/`, `services/`, `middleware/` | `constants.js` holds `ACTIVITY_SCORES` (`+5`, `+10`, `+20`, `+15`, `+30`, `+10`) and `LEAD_STAGES`. |
| **`app.js`** | Builds and exports the configured Express app instance. | `app.js` | `server.js`, `routes/`, `middleware/` | Mounts `app.use("/api/companies", companyRoutes)` and registers `errorMiddleware`. |
| **`server.js`** | Application entry point: starts DB, HTTP server, and Socket.IO. | `server.js` | `app.js`, `config/`, `services/notificationService.js` | Attaches `Socket.IO` to HTTP server and listens on `process.env.PORT`. |

### 6.2 Backend Folder Structure Diagram (`[PDF Suggested Structure]`)

```mermaid
flowchart TD
    ROOT["backend/ (Planned - Not Created Yet)"] --> CFG["config/ (db.js)"]
    ROOT --> MOD["models/ (9 Mongoose Schemas)"]
    ROOT --> CTRL["controllers/ (HTTP Handlers)"]
    ROOT --> RTS["routes/ (Express Routers)"]
    ROOT --> MW["middleware/ (Auth, RBAC, Validation, Error Handler)"]
    ROOT --> SVC["services/ (Intent Engine, Analytics, Notifications)"]
    ROOT --> UTL["utils/ (AppError, Token, Helpers)"]
    ROOT --> APP["app.js (Express Configuration)"]
    ROOT --> SRV["server.js (HTTP + Socket.IO Entry)"]

    SRV --> APP
    SRV --> CFG
    APP --> RTS
    APP --> MW
    RTS --> MW
    RTS --> CTRL
    CTRL --> SVC
    SVC --> MOD
    SVC --> UTL
```

---

## 7. Database Architecture and MongoDB Design

`[Planned / Not Implemented — Database design & ER diagram must be approved in Milestone 1 before backend coding]`

### 7.1 Overview & Design Rules `[PDF Required]`
The specification PDF identifies **9 core MongoDB collections** and mandates:
1. Defining explicit Mongoose schemas with required fields and validation rules.
2. Using `ObjectId` references (`ref`) between collections and avoiding unnecessary data duplication.
3. Enforcing proper data types and timestamps (`createdAt`, `updatedAt`).
4. Creating indexes on frequently queried fields.

> **Important Transparency Note:** For `Companies`, `Contacts`, `Activities`, and `Campaigns`, the PDF explicitly lists key fields. For `Users`, `Leads`, `CampaignAccounts`, `Tasks`, and `Notifications`, the PDF describes their responsibilities, stages/statuses, or behaviors without printing full field tables. In Section 7.2 below, **PDF-specified fields** are explicitly separated from **`[Suggested Design]`** fields, and only the PDF-stated cardinality (**One Company -> Many Contacts**) is treated as confirmed, with other cardinalities marked **`[Proposed]`**.

### 7.2 Detailed Design of the 9 Core Collections

#### 1. `Users` — Application Users and Roles
- **Purpose `[PDF Required]`:** Stores registered application users, hashed credentials, and assigned roles.
- **PDF-Confirmed Concepts:** Name/profile details, email/login identifier, hashed password (`bcrypt`), role (`Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`).
- **`[Suggested Design]` Schema Fields:** `name` (`String`, required), `email` (`String`, required, unique, lowercase), `password` (`String`, required, `select: false`), `role` (`String`, enum of 4 roles, required), `isActive` (`Boolean`, default `true`), `timestamps: true`.
- **Example Document (`[Suggested Design]`):**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000001",
    "name": "Aarav Mehta",
    "email": "aarav.mehta@marketpulse.local",
    "password": "$2b$10$hashedPasswordExample...",
    "role": "Sales Representative",
    "isActive": true,
    "createdAt": "2026-12-08T10:00:00.000Z"
  }
  ```
- **Proposed Indexes:** `{ email: 1 }` (unique), `{ role: 1 }`.
- **Relationships `[Proposed]`:** Referenced by `Companies.assignedTo`, `Leads.assignedTo`, `Campaigns.createdBy`, `Tasks.assignedTo`, and `Notifications.recipientId`.
- **CRUD Operations:** Create (`POST /api/auth/register` or Admin user creation), Read (`GET /api/users`), Update (profile, role assignment, password change), Delete/Deactivate (Admin).

#### 2. `Companies` — Target Business Accounts
- **Purpose `[PDF Required]`:** Centralized database of potential and existing business customers.
- **PDF-Specified Fields (Module 2, p. 7):** `Company Name`, `Website`, `Industry`, `Location`, `Employee Count`, `Annual Revenue`, `Company Size` (`Small`, `Medium`, `Large`), `Status` (`Prospect`, `Customer`, `Inactive`), `Intent Score`, `Created At`.
- **`[Suggested Design]` Additions:** `assignedTo` (`ObjectId` -> `Users`), `intentLevel` (`Low` / `Medium` / `High`), `isArchived` (`Boolean`), `updatedAt`.
- **Example Document:**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000101",
    "companyName": "ABC Jewellery",
    "website": "https://abcjewellery.example.com",
    "industry": "Jewellery",
    "location": "Mumbai, India",
    "employeeCount": 120,
    "annualRevenue": 15000000,
    "companySize": "Medium",
    "status": "Prospect",
    "intentScore": 80,
    "assignedTo": "6650a1b2c3d4e5f600000001",
    "createdAt": "2026-12-08T10:05:00.000Z"
  }
  ```
- **Proposed Indexes:** `{ companyName: "text" }` or `{ companyName: 1 }`, `{ industry: 1, location: 1, companySize: 1, status: 1 }`, `{ intentScore: -1 }`, `{ annualRevenue: -1 }`.
- **Relationships:** `1:N` to `Contacts` **`[PDF Confirmed]`**; `1:N` to `Leads`, `Activities`, `Tasks`, `CampaignAccounts` **`[Proposed]`**.
- **CRUD Operations:** `POST /api/companies`, `GET /api/companies` (search/filter/sort/paginate), `GET /api/companies/:id`, `PUT /api/companies/:id`, `DELETE /api/companies/:id`.

#### 3. `Contacts` — People Associated with Companies
- **Purpose `[PDF Required]`:** Stores individuals working at target companies (a company may have multiple contacts, e.g., CEO, Marketing Manager, IT Manager).
- **PDF-Specified Fields (Module 3, p. 8):** `First Name`, `Last Name`, `Email`, `Phone`, `Designation`, `Company ID` (`ObjectId` -> `Companies`), `Created At`.
- **Example Document:**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000201",
    "firstName": "Rahul",
    "lastName": "Sharma",
    "email": "rahul.sharma@abcjewellery.example.com",
    "phone": "+91-9876543210",
    "designation": "CEO",
    "companyId": "6650a1b2c3d4e5f600000101",
    "createdAt": "2026-12-08T10:10:00.000Z"
  }
  ```
- **Proposed Indexes:** `{ companyId: 1 }`, `{ email: 1 }`.
- **Relationships:** Many `Contacts` belong to one `Company` **`[PDF Confirmed]`**; referenced by `Leads.contactId` **`[Proposed]`**.
- **CRUD Operations:** `GET /api/contacts`, `POST /api/contacts`, plus single-record update/delete **`[Suggested Endpoints]`**.

#### 4. `Leads` — Potential Sales Opportunities
- **Purpose `[PDF Required]`:** Tracks sales opportunities linked to a company and contact, assigned to a sales representative, moving through 7 pipeline stages.
- **PDF-Confirmed Concepts:** Association with Company, Contact, and assigned Sales Rep; Status stages (`New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost`); notes; follow-ups; conversion tracking; and Dashboard's `Revenue Pipeline` (*Estimated value of open opportunities*).
- **`[Suggested Design]` Schema Fields:** `title` (`String`), `companyId` (`ObjectId` -> `Companies`, required), `contactId` (`ObjectId` -> `Contacts`), `assignedTo` (`ObjectId` -> `Users`), `status` (`String`, enum of 7 stages, default `"New"`), `estimatedValue` (`Number`, default `0`), `notes` (`Array` of `{ text, createdBy, createdAt }`), `nextFollowUpDate` (`Date`), `convertedAt` (`Date`), `timestamps: true`.
- **Example Document (`[Suggested Design]`):**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000301",
    "title": "ABC Jewellery ERP Implementation",
    "companyId": "6650a1b2c3d4e5f600000101",
    "contactId": "6650a1b2c3d4e5f600000201",
    "assignedTo": "6650a1b2c3d4e5f600000001",
    "status": "Qualified",
    "estimatedValue": 450000,
    "notes": [{ "text": "Requested pricing breakdown for 3 branches", "createdAt": "2026-12-08T11:00:00.000Z" }],
    "createdAt": "2026-12-08T10:20:00.000Z"
  }
  ```
- **Proposed Indexes:** `{ status: 1 }`, `{ assignedTo: 1 }`, `{ companyId: 1 }`, `{ createdAt: -1 }`.
- **CRUD Operations:** `GET /api/leads`, `POST /api/leads`, `PUT /api/leads/:id`.

#### 5. `Activities` — Website Activity Records
- **Purpose `[PDF Required]`:** Captures visitor events from the demonstration ERP website and feeds the backend Buying Intent Scoring Engine.
- **PDF-Specified Fields (Module 4, p. 10):** `Company ID` (or associated visitor ID), `Event type` (`Homepage Visit`, `Product Page Visit`, `Pricing Page Visit`, `Brochure Download`, `Contact Form Submission`, `Repeated Visit`), `Visited page`, `Timestamp`, `Session identifier`, `Additional event metadata`.
- **`[Suggested Design]` Additions:** `pointsAwarded` (`Number`), `dedupKey` (`String`, indexed/unique-window helper for duplicate event protection).
- **Example Document:**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000401",
    "companyId": "6650a1b2c3d4e5f600000101",
    "visitorId": "vis_abc_01",
    "eventType": "Pricing Page Visit",
    "visitedPage": "/demo/pricing",
    "sessionId": "sess_20261208_991",
    "metadata": { "planViewed": "Enterprise Jewellery ERP" },
    "timestamp": "2026-12-08T11:15:00.000Z"
  }
  ```
- **Proposed Indexes:** `{ companyId: 1, timestamp: -1 }`, `{ sessionId: 1, eventType: 1, companyId: 1 }`.
- **CRUD Operations:** `GET /api/activities`, `POST /api/activities`.

#### 6. `Campaigns` — Marketing Campaigns
- **Purpose `[PDF Required]`:** Stores marketing campaigns created by Marketing Managers and their targeting rules.
- **PDF-Specified Fields (Module 6, pp. 13–14):** `Campaign Name`, `Description`, `Target Industry`, `Target Location`, `Minimum Intent Score`, `Start Date`, `End Date`, `Status` (`Draft`, `Active`, `Completed`), `Created By` (`ObjectId` -> `Users`).
- **`[Suggested Design]` Additions:** `targetCompanySizes` (`[String]`, e.g., `["Medium", "Large"]` from the PDF's Jewellery ERP scenario), `timestamps: true`.
- **Example Document:**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000501",
    "campaignName": "Jewellery ERP India Q1",
    "description": "Outreach to mid/large Indian jewellery businesses showing strong buying intent.",
    "targetIndustry": "Jewellery",
    "targetLocation": "India",
    "minimumIntentScore": 60,
    "targetCompanySizes": ["Medium", "Large"],
    "startDate": "2026-12-10T00:00:00.000Z",
    "endDate": "2027-01-31T00:00:00.000Z",
    "status": "Active",
    "createdBy": "6650a1b2c3d4e5f600000009"
  }
  ```
- **Proposed Indexes:** `{ status: 1 }`, `{ createdBy: 1 }`.
- **CRUD Operations:** `GET /api/campaigns`, `POST /api/campaigns`, plus update/delete/details **`[Suggested Endpoints]`**.

#### 7. `CampaignAccounts` — Companies Associated with Campaigns
- **Purpose `[PDF Required]`:** Join/association collection linking `Campaigns` and `Companies`, enabling many-to-many campaign targeting and per-account campaign outcome tracking.
- **`[Suggested Design]` Schema Fields:** `campaignId` (`ObjectId` -> `Campaigns`, required), `companyId` (`ObjectId` -> `Companies`, required), `engagementStatus` (`String`: `"Targeted"`, `"Engaged"`, `"Enquired"`, `"Converted"`), `enquiriesCount` (`Number`, default `0`), `convertedLeadsCount` (`Number`, default `0`), `addedAt` (`Date`), `timestamps: true`.
- **Example Document (`[Suggested Design]`):**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000601",
    "campaignId": "6650a1b2c3d4e5f600000501",
    "companyId": "6650a1b2c3d4e5f600000101",
    "engagementStatus": "Targeted",
    "enquiriesCount": 1,
    "convertedLeadsCount": 0
  }
  ```
- **Proposed Indexes:** `{ campaignId: 1, companyId: 1 }` (unique compound index to avoid duplicate company enrollment in the same campaign).

#### 8. `Tasks` — Follow-Up Tasks
- **Purpose `[PDF Required]`:** Tracks follow-up tasks assigned to users and linked to companies or leads.
- **PDF-Confirmed Concepts:** Task assignment to users, association with companies or leads, due dates, task statuses (`Pending`, `In Progress`, `Completed`, `Overdue`).
- **`[Suggested Design]` Schema Fields:** `title` (`String`, required), `description` (`String`), `assignedTo` (`ObjectId` -> `Users`, required), `createdBy` (`ObjectId` -> `Users`), `companyId` (`ObjectId` -> `Companies`), `leadId` (`ObjectId` -> `Leads`), `dueDate` (`Date`, required), `status` (`String`, enum of 4 statuses, default `"Pending"`), `completedAt` (`Date`), `timestamps: true`.
- **Example Document (`[Suggested Design]`):**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000701",
    "title": "Follow up with ABC Jewellery on ERP quote",
    "assignedTo": "6650a1b2c3d4e5f600000001",
    "companyId": "6650a1b2c3d4e5f600000101",
    "leadId": "6650a1b2c3d4e5f600000301",
    "dueDate": "2026-12-10T17:00:00.000Z",
    "status": "Pending"
  }
  ```
- **Proposed Indexes:** `{ assignedTo: 1, status: 1, dueDate: 1 }`.
- **CRUD Operations:** `GET /api/tasks`, `POST /api/tasks`, plus update/complete **`[Suggested Endpoints]`**.

#### 9. `Notifications` — Persistent User Notifications
- **Purpose `[PDF Required]`:** Stores historical user alerts in MongoDB alongside real-time `Socket.IO` delivery.
- **PDF-Confirmed Concepts:** Triggered for high-intent companies, new lead assignments, approaching task due dates, lead status changes, and campaign targets reached.
- **`[Suggested Design]` Schema Fields:** `recipientId` (`ObjectId` -> `Users`, required), `type` (`String`, enum of 5 trigger types), `title` (`String`), `message` (`String`, required), `relatedEntityType` (`String`), `relatedEntityId` (`ObjectId`), `isRead` (`Boolean`, default `false`), `timestamps: true`.
- **Example Document (`[Suggested Design]`):**
  ```json
  {
    "_id": "6650a1b2c3d4e5f600000801",
    "recipientId": "6650a1b2c3d4e5f600000001",
    "type": "HIGH_INTENT_COMPANY",
    "message": "ABC Jewellery reached High Intent (Score: 80).",
    "relatedEntityType": "Company",
    "relatedEntityId": "6650a1b2c3d4e5f600000101",
    "isRead": false,
    "createdAt": "2026-12-08T11:15:02.000Z"
  }
  ```
- **Proposed Indexes:** `{ recipientId: 1, isRead: 1, createdAt: -1 }`.
- **CRUD Operations:** `GET /api/notifications`, plus mark-as-read **`[Suggested Endpoint]`**.

### 7.3 MongoDB References & ObjectIds Explained (Beginner-Friendly)
Unlike SQL tables that join rows by integer IDs, MongoDB gives every document a unique 12-byte **`ObjectId`** (stored in `_id`, e.g., `"6650a1b2c3d4e5f600000101"`). Instead of copying all of *ABC Jewellery*'s company fields inside every Contact document (which would create duplicate stale data), a Contact stores only `companyId: ObjectId("6650a1b2c3d4e5f600000101")` with `ref: "Company"` in Mongoose. When the backend wants the company's name alongside the contact, it calls `.populate("companyId")` or `$lookup` in an aggregation pipeline.

### 7.4 Database Architecture & Entity Relationship Diagram (`[Planned / Proposed Cardinalities Marked]`)

```mermaid
erDiagram
    USERS {
        ObjectId _id PK
        string name
        string email
        string password
        string role
    }
    COMPANIES {
        ObjectId _id PK
        string companyName
        string industry
        string location
        string companySize
        string status
        number intentScore
        ObjectId assignedTo FK
    }
    CONTACTS {
        ObjectId _id PK
        string firstName
        string lastName
        string email
        string phone
        string designation
        ObjectId companyId FK
    }
    LEADS {
        ObjectId _id PK
        string title
        ObjectId companyId FK
        ObjectId contactId FK
        ObjectId assignedTo FK
        string status
        number estimatedValue
    }
    ACTIVITIES {
        ObjectId _id PK
        ObjectId companyId FK
        string visitorId
        string eventType
        string visitedPage
        string sessionId
        date timestamp
    }
    CAMPAIGNS {
        ObjectId _id PK
        string campaignName
        string targetIndustry
        string targetLocation
        number minimumIntentScore
        string status
        ObjectId createdBy FK
    }
    CAMPAIGN_ACCOUNTS {
        ObjectId _id PK
        ObjectId campaignId FK
        ObjectId companyId FK
        string engagementStatus
    }
    TASKS {
        ObjectId _id PK
        string title
        ObjectId assignedTo FK
        ObjectId companyId FK
        ObjectId leadId FK
        date dueDate
        string status
    }
    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId recipientId FK
        string type
        string message
        boolean isRead
    }

    COMPANIES ||--o{ CONTACTS : "has contacts (PDF confirmed 1:N)"
    COMPANIES ||--o{ LEADS : "proposed 1:N"
    CONTACTS ||--o{ LEADS : "proposed 1:N"
    COMPANIES ||--o{ ACTIVITIES : "proposed 1:N"
    CAMPAIGNS ||--o{ CAMPAIGN_ACCOUNTS : "proposed 1:N"
    COMPANIES ||--o{ CAMPAIGN_ACCOUNTS : "proposed 1:N"
    USERS ||--o{ COMPANIES : "proposed assigns"
    USERS ||--o{ LEADS : "proposed owns"
    USERS ||--o{ CAMPAIGNS : "proposed creates"
    USERS ||--o{ TASKS : "proposed assigned"
    USERS ||--o{ NOTIFICATIONS : "proposed receives"
    COMPANIES ||--o{ TASKS : "proposed target"
    LEADS ||--o{ TASKS : "proposed follow-up"
```

### 7.5 Example Data Flow Between Collections (`[Planned]`)
1. `Users` (Admin) creates a `Companies` document for **ABC Jewellery** (`_id: C1`).
2. A user adds **Rahul Sharma** to `Contacts` with `companyId: C1`.
3. A Sales Manager creates a `Leads` document linking `companyId: C1`, `contactId`, and `assignedTo` (Sales Rep `U2`).
4. **ABC Jewellery** visits the demo Pricing page -> `Activities` records `{ companyId: C1, eventType: "Pricing Page Visit" }`.
5. Backend recalculates `Companies.intentScore` for `C1`. When `intentScore >= 70`, a `Notifications` document is inserted for `U2` and pushed via `Socket.IO`.
6. A Marketing Manager creates a `Campaigns` record matching `Industry: Jewellery`, `Intent Score >= 60`, and writes a link row in `CampaignAccounts` (`campaignId`, `companyId: C1`).
7. `U2` creates a `Tasks` follow-up linked to `C1` and the Lead.

---

## 8. Authentication and Authorization Architecture

`[Planned / Not Implemented]`

### 8.1 Authentication (Who Are You?) `[PDF Required]`
- **Registration (`POST /api/auth/register`):** Validates name, email, password (and role rules—see Section 24 clarifications), checks for duplicate email, hashes the password with **`bcrypt`** (e.g., 10 salt rounds), and saves the `Users` document. Plain-text passwords are never stored.
- **Login (`POST /api/auth/login`):** Looks up the user by email, compares the submitted password against the stored bcrypt hash via `bcrypt.compare()`, and—if valid—signs a **JWT** containing `{ userId, role }` with `JWT_SECRET` and an expiration time (`JWT_EXPIRES_IN`).
- **Token Validation (`authMiddleware`):** Reads `Authorization: Bearer <token>`, verifies signature and expiry with `jsonwebtoken.verify()`, fetches the active user (excluding `password`), and attaches `req.user`.
- **Protected Frontend Routes & Protected Backend APIs:** Unauthenticated visitors are redirected to `/login` on the frontend and rejected with `401 Unauthorized` on the backend.
- **Logout & Password Change:** Logout clears the client-stored JWT (and optionally calls a logout endpoint/invalidates client Socket connection). Password change verifies the current password via `bcrypt.compare()`, hashes the new password, and updates the database.

### 8.2 Authorization (What Are You Allowed To Do?) `[PDF Required]`

| Role | Permitted Capabilities (from PDF Section 5) |
| :--- | :--- |
| **Admin** | Manage users (create, update, delete); assign user roles; view all companies, leads, and campaigns; access application-wide analytics; manage system settings. |
| **Sales Manager** | View company accounts; manage sales representatives; assign companies and leads to reps; monitor lead conversion; track sales performance; view sales analytics. |
| **Sales Representative** | View assigned companies; view company activities; manage assigned leads; update lead status; add follow-up tasks; record notes and interactions. |
| **Marketing Manager** | Create marketing campaigns; define target audiences; select target companies; monitor campaign performance; view marketing analytics. |

### 8.3 Why Frontend Role Checks Alone Are Not Sufficient `[PDF Required]`
Hiding a "Delete User" button or blocking `/users` in React Router only protects honest users using the browser UI. Anyone can open DevTools, Postman, or `curl` and send `DELETE /api/companies/123` directly to the Express server. Therefore, **every private backend route must enforce `authMiddleware` and `roleMiddleware` (plus ownership checks where required, such as a Sales Rep only editing assigned leads)**.

### 8.4 Authentication Flow Diagram (`[Planned]`)

```mermaid
sequenceDiagram
    participant U as "User (Browser)"
    participant R as "React Frontend"
    participant E as "Express Auth Route"
    participant BC as "bcrypt"
    participant DB as "MongoDB (Users)"
    participant JWT as "JWT Service"

    U->>R: "Enter email & password on Login page"
    R->>E: "POST /api/auth/login"
    E->>DB: "Find user by email (include password hash)"
    DB-->>E: "User document or null"
    E->>BC: "bcrypt.compare(plainPassword, hashedPassword)"
    alt "Invalid email or password"
        BC-->>E: "false"
        E-->>R: "401 Unauthorized (Invalid credentials)"
        R-->>U: "Display error message"
    else "Valid credentials"
        BC-->>E: "true"
        E->>JWT: "Sign token { userId, role } with JWT_SECRET"
        JWT-->>E: "Signed JWT"
        E-->>R: "200 OK { token, user: { id, name, email, role } }"
        R-->>U: "Store token & redirect to Dashboard"
    end
```

### 8.5 Role-Based Access Control (RBAC) Flow Diagram (`[Planned]`)

```mermaid
flowchart TD
    REQ["Incoming Protected API Request"] --> HDR{"Authorization Bearer Token Present?"}
    HDR -- "No" --> E401A["401 Unauthorized - No Token"]
    HDR -- "Yes" --> VER{"jwt.verify(token, JWT_SECRET) Valid?"}
    VER -- "No / Expired" --> E401B["401 Unauthorized - Invalid Token"]
    VER -- "Yes" --> USER["Attach req.user (id, role)"]
    USER --> ROLE{"req.user.role in Allowed Roles?"}
    ROLE -- "No" --> E403["403 Forbidden - Insufficient Role"]
    ROLE -- "Yes" --> SCOPE{"Ownership Scope Check (e.g., Sales Rep Assigned Only)?"}
    SCOPE -- "Not Owner" --> E403B["403 Forbidden - Not Assigned"]
    SCOPE -- "Allowed" --> CTRL["Proceed to Controller & Service"]
```

### 8.6 Example JWT-Protected vs. Unauthorized Request (`[Planned]`)

**Authorized Request Example:**
```http
POST /api/campaigns HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "campaignName": "Jewellery ERP India Q1",
  "targetIndustry": "Jewellery",
  "minimumIntentScore": 60
}
```
Response: `201 Created` (when JWT belongs to `Marketing Manager` or `Admin`).

**Unauthorized Request Example (Wrong Role):**
If the same `POST /api/campaigns` request is sent with a `Sales Representative` JWT, `roleMiddleware` rejects it before reaching the controller:
```json
{
  "success": false,
  "message": "Access denied: role 'Sales Representative' is not authorized to perform this action."
}
```
HTTP Status: `403 Forbidden` (or `401 Unauthorized` if no/invalid JWT was sent).

---

## 9. Company and Account Management Module

`[Planned / Not Implemented]`

### 9.1 Module Capabilities `[PDF Required]`
- **CRUD Operations:** Add new company (`POST /api/companies`), view all companies (`GET /api/companies`), view individual company details (`GET /api/companies/:id`), update company information (`PUT /api/companies/:id`), and delete or archive companies (`DELETE /api/companies/:id`).
- **Query Capabilities (Backend-Driven):**
  - **Search:** By `companyName` (paired with frontend debouncing).
  - **Filter:** By `industry`, `location`, `companySize`, and `status`.
  - **Sort:** By `intentScore` and `annualRevenue`.
  - **Pagination:** Server-side `page` and `limit` using MongoDB `.skip()` and `.limit()`, returning total records and total pages.

### 9.2 Business Purpose of Each Company Field `[PDF Required]`

| Field | Business Purpose |
| :--- | :--- |
| **Company Name** | Uniquely identifies the target B2B organization (e.g., *ABC Jewellery*). |
| **Website** | Reference domain for sales research and matching demo visitor activity. |
| **Industry** | Segments accounts for targeted campaigns (e.g., *Jewellery*). |
| **Location** | Enables geographic territory assignment and regional campaigns (e.g., *Mumbai, India*). |
| **Employee Count** | Measures company scale to estimate ERP seat/license volume. |
| **Annual Revenue** | Helps prioritize high-value enterprise or mid-market deals (sortable). |
| **Company Size** | Standardized tier (`Small`, `Medium`, `Large`) used in campaign filtering. |
| **Status** | Account lifecycle state (`Prospect`, `Customer`, `Inactive`). |
| **Intent Score** | Backend-computed buying interest score (`0–100`) used to rank hot accounts. |
| **Created At** | Audit timestamp showing when the account entered MarketPulse. |

### 9.3 Company Creation & Query Workflow Diagram (`[Planned]`)

```mermaid
flowchart TD
    START["Authorized User Clicks Add Company"] --> FORM["Fill Company Form in React"]
    FORM --> VALC{"Client Validation Passes?"}
    VALC -- "No" --> ERRUI["Show Field Validation Errors"]
    VALC -- "Yes" --> API["POST /api/companies with JWT"]
    API --> AUTH{"JWT & Role Valid?"}
    AUTH -- "No" --> E401["401 / 403 Error Response"]
    AUTH -- "Yes" --> VALS{"Backend Schema Validation Passes?"}
    VALS -- "No" --> E400["400 Bad Request"]
    VALS -- "Yes" --> SAVE["Save Document in MongoDB Companies (intentScore = 0)"]
    SAVE --> RES["201 Created Response"]
    RES --> LIST["Refresh Paginated / Filterable Company Table"]
```

---

## 10. Contact and Lead Management Module

`[Planned / Not Implemented]`

### 10.1 Contacts vs. Leads `[PDF Required]`
- **Contacts** are the *people* at a target company (who you speak to). One company can have multiple contacts (e.g., *ABC Jewellery* has Rahul Sharma – CEO, Amit Verma – Marketing Manager, Priya Patel – IT Manager).
- **Leads** are the *sales opportunities* being worked by a Sales Representative (what deal you are trying to close). A lead connects a `Company`, a `Contact`, and an assigned `Sales Representative`.

### 10.2 Contact Management Features `[PDF Required]`
- Add contacts, edit contact details, delete contacts, view contacts associated with a specific company (e.g., inside `Company Details`), search contacts, and store job `designation` alongside `email` and `phone`.

### 10.3 Lead Management Features & 7 Required Stages `[PDF Required]`
- Create a lead, associate it with a company and contact, assign it to a Sales Representative (by Sales Manager/Admin), update lead status, add interaction notes, schedule follow-ups, and track conversions.
- **Required Lead Stages:**
  `New` -> `Contacted` -> `Qualified` -> `Proposal` -> `Negotiation` -> `Converted` *(or `Lost`)*

### 10.4 Contact–Company Relationship & Lead Lifecycle Diagrams (`[Planned]`)

```mermaid
flowchart LR
    COMP["Company: ABC Jewellery"] -->|"1:N (PDF Confirmed)"| C1["Contact: Rahul Sharma (CEO)"]
    COMP -->|"1:N (PDF Confirmed)"| C2["Contact: Amit Verma (Marketing Manager)"]
    COMP -->|"1:N (PDF Confirmed)"| C3["Contact: Priya Patel (IT Manager)"]
    C1 -->|"Associated With"| L1["Lead: ABC Jewellery ERP Deal"]
    COMP -->|"Target Account"| L1
    REP["Sales Rep (Assigned User)"] -->|"Owns & Works"| L1
```

```mermaid
flowchart LR
    NEW["New"] --> CON["Contacted"]
    CON --> QUAL["Qualified"]
    QUAL --> PROP["Proposal"]
    PROP --> NEG["Negotiation"]
    NEG --> CONV["Converted"]
    NEW -.-> LOST["Lost"]
    CON -.-> LOST
    QUAL -.-> LOST
    PROP -.-> LOST
    NEG -.-> LOST
```

### 10.5 Example: Sales Representative Updating a Lead (`[Planned]`)
1. Sales Representative logs in and opens the `Leads` page (filtered to leads assigned to them).
2. Opens *ABC Jewellery ERP Implementation* (currently `Contacted`), adds a note (*"Demo completed with Rahul Sharma; requested formal quote"*), and changes status to `Proposal`.
3. React sends `PUT /api/leads/:id` with JWT.
4. Backend verifies JWT, confirms the lead is assigned to this Sales Rep (or user is Manager/Admin), updates the `Leads` document in MongoDB, and calls `notificationService` to notify the Sales Manager of the lead status change via MongoDB + `Socket.IO`.

---

## 11. Website Activity and Visitor Tracking Architecture

`[Planned / Not Implemented]`

### 11.1 Demonstration Website Scope `[PDF Required]`
MarketPulse includes a **simple demonstration business website** for a fictional company selling **ERP software** (for jewellery businesses). It must contain:
- **Homepage**
- **Product page**
- **Pricing page**
- **About page**
- **Contact page**
- **Brochure download option**

### 11.2 Six Tracked Activities `[PDF Required]`
1. **Homepage Visit** — Visitor opens the homepage.
2. **Product Page Visit** — Visitor views product details.
3. **Pricing Page Visit** — Visitor views pricing.
4. **Brochure Download** — Visitor downloads an ERP brochure.
5. **Contact Form Submission** — Visitor submits an enquiry (records activity and optionally creates a Lead).
6. **Repeated Visit** — Visitor returns to the website.

### 11.3 Visitor Identification & Repeated Visit Detection `[PDF Important Note]`
- **Educational Scope:** The PDF explicitly states that students are **not** expected to build commercial-grade anonymous visitor identification or IP-based company enrichment. Instead, visitors can be associated with companies using **simulated company identities** or a **demonstration company/visitor selection form** (for example, selecting *"Simulating visitor from: ABC Jewellery"* on the demo site, stored in a browser `sessionId` / `visitorId`).
- **Repeated Visit Detection `[Suggested Design]`:** When a visitor/company returns with a new `sessionId` after an earlier recorded visit (or visits multiple sessions), the backend detects prior `Activities` for that `companyId`/`visitorId` and records a `Repeated Visit` event. Exact cooldown rules need to be finalized in Milestone 5.

### 11.4 Website Activity Tracking Sequence Diagram (`[Planned]`)

```mermaid
sequenceDiagram
    participant V as "Visitor (Browser)"
    participant DW as "Demonstration ERP Website"
    participant TR as "Tracking Helper (JS)"
    participant API as "MarketPulse API (POST /api/activities)"
    participant AC as "Activity Controller"
    participant AS as "Activity & Scoring Services"
    participant DB as "MongoDB (Activities & Companies)"

    V->>DW: "Opens Pricing Page or Downloads Brochure"
    DW->>TR: "Trigger trackEvent(companyId, eventType, page, sessionId)"
    TR->>API: "POST /api/activities (JSON Event Payload)"
    API->>AC: "Validate payload & ObjectId"
    AC->>AS: "Process activity & check duplicate-event guard"
    AS->>DB: "Insert document into Activities collection"
    AS->>DB: "Recalculate & update Company intentScore"
    DB-->>AS: "Saved Activity & Updated Company"
    AS-->>AC: "Return activity + updated score"
    AC-->>API: "201 Created"
    API-->>TR: "Confirmation response"
```

---

## 12. Buying Intent Scoring Engine

`[Planned / Not Implemented]`

### 12.1 Purpose `[PDF Required]`
Buying intent scoring converts raw website clicks and enquiries into a single prioritized metric (`0–100`) so sales teams immediately see which accounts are actively evaluating the ERP product.

### 12.2 Initial Scoring Rules & Score Categories `[PDF Required]`

| Activity | Score |
| :--- | :---: |
| **Homepage Visit** | `+5` |
| **Product Page Visit** | `+10` |
| **Pricing Page Visit** | `+20` |
| **Brochure Download** | `+15` |
| **Contact Form Submission** | `+30` |
| **Repeated Visit** | `+10` |

**Score Classification:**
- **Low Intent:** `0 – 39`
- **Medium Intent:** `40 – 69`
- **High Intent:** `70 – 100`

### 12.3 Practical Numerical Example (`ABC Jewellery`, from PDF p. 12)
If **ABC Jewellery** performs:
- Homepage Visit (`+5`)
- Product Page Visit (`+10`)
- Pricing Page Visit (`+20`)
- Brochure Download (`+15`)
- Contact Form Submission (`+30`)

**Total Score:** `5 + 10 + 20 + 15 + 30 = 80` -> Classified as **High Intent** (`70–100`).

### 12.4 Backend Calculation, Normalization & Design Decisions to Define
- **Mandatory Backend Execution `[PDF Required]`:** Scoring must run on the **backend**, never exclusively on the frontend, and must prevent accidental duplicate event processing.
- **Design Decisions Requiring Definition (Not Specified in Exact Math by PDF):**
  1. **Normalization Formula / Cap:** The PDF states *"The final intent score must be normalized to a maximum of 100"*, but does not prescribe whether scores above 100 are capped (`min(rawScore, 100)`) or scaled mathematically.
  2. **Duplicate Event Protection Rule:** The PDF requires preventing accidental duplicate event processing, without specifying the exact rule (e.g., deduplicating same `companyId + sessionId + eventType` within a time window).
  3. **Score Decay:** Time-based score decay (reducing points for old activities) is **not** required in the initial scoring engine and is listed only as a possible consideration under optional Section 12.4 (*Advanced Intent Scoring*).

### 12.5 Buying Intent Scoring Flowchart (`[Planned]`)

```mermaid
flowchart TD
    EV["Incoming Activity Event (companyId, eventType, sessionId)"] --> VAL{"Valid Company & Event Type?"}
    VAL -- "No" --> REJ["Return 400 Bad Request"]
    VAL -- "Yes" --> DUP{"Accidental Duplicate Event? (Rule TBD)"}
    DUP -- "Yes" --> SKIP["Record/Ignore Without Double-Scoring"]
    DUP -- "No" --> INS["Save Activity in MongoDB"]
    INS --> MAP["Look Up Activity Points (+5/+10/+20/+15/+30/+10)"]
    MAP --> NORM["Compute Updated Score (Normalized to Max 100 - Formula TBD)"]
    NORM --> TIER{"Classify Score"}
    TIER -- "0 to 39" --> LOW["Low Intent"]
    TIER -- "40 to 69" --> MED["Medium Intent"]
    TIER -- "70 to 100" --> HIGH["High Intent"]
    LOW --> UPD["Update Companies.intentScore"]
    MED --> UPD
    HIGH --> NOTIF["Update Companies.intentScore & Trigger High-Intent Notification"]
```

---

## 13. Marketing Campaign Management Architecture

`[Planned / Not Implemented]`

### 13.1 Core Capabilities & Targeting Filters `[PDF Required]`
Marketing Managers create campaigns to reach companies matching specific conditions:
- **Industry** (`targetIndustry`, e.g., `Jewellery`)
- **Location** (`targetLocation`, e.g., `India`)
- **Minimum Intent Score** (`minimumIntentScore`, e.g., `>= 60`)
- **Company Size** (`Small`, `Medium`, `Large`, e.g., `Medium` or `Large`)

Other required features: create/edit/delete/archive campaigns, select target companies, view companies associated with a campaign, track campaign status (`Draft`, `Active`, `Completed`), and view campaign analytics (total targeted companies, total contacts targeted, number of enquiries, number of converted leads, campaign conversion rate). Email delivery and ad-network integrations are **not mandatory**; engagement can be simulated via the demonstration website.

### 13.2 How `Campaigns` and `CampaignAccounts` Work Together
- `Campaigns` stores the campaign metadata and targeting filter criteria (`targetIndustry`, `targetLocation`, `minimumIntentScore`, `startDate`, `endDate`, `status`, `createdBy`).
- `CampaignAccounts` acts as the association/bridge collection linking each selected `companyId` to a `campaignId`, allowing one company to belong to multiple campaigns and enabling per-campaign tracking without bloating the `Campaigns` or `Companies` documents.

### 13.3 Marketing Campaign Workflow Sequence Diagram (`[Planned]`)

```mermaid
sequenceDiagram
    participant MM as "Marketing Manager (React)"
    participant API as "Campaign API (/api/campaigns)"
    participant CS as "Campaign Service"
    participant DB as "MongoDB (Companies, Campaigns, CampaignAccounts)"

    MM->>API: "POST /api/campaigns (Industry: Jewellery, Location: India, MinScore: 60, Size: Medium/Large)"
    API->>CS: "Verify Marketing Manager / Admin role"
    CS->>DB: "Insert new Campaign document"
    CS->>DB: "Query Companies matching targeting filters"
    DB-->>CS: "Matching high-potential companies (e.g., ABC Jewellery)"
    CS->>DB: "Insert associations into CampaignAccounts"
    DB-->>CS: "Saved campaign & linked accounts"
    CS-->>API: "Return created campaign + matched companies count"
    API-->>MM: "201 Created -> Display on Campaigns / Campaign Details"
```

---

## 14. Analytics Dashboard Architecture

`[Planned / Not Implemented]`

### 14.1 Required Metrics & Charts `[PDF Required]`
All dashboard numbers and charts **must come from real MongoDB data** (never hardcoded frontend values) and respect the user's role permissions:

**8 Required Dashboard KPI Metrics (PDF pp. 14–15):**
1. **Total Companies** — Total registered companies
2. **Total Contacts** — Total contacts
3. **Total Leads** — Total sales leads
4. **High Intent Accounts** — Companies with High buying intent (`70–100`)
5. **Active Campaigns** — Currently active campaigns
6. **Converted Leads** — Successfully converted leads
7. **Conversion Rate** — Percentage of converted leads (`Converted / Total Leads`)
8. **Revenue Pipeline** — Estimated value of open opportunities *(requires `estimatedValue` field on `Leads` `[Suggested Design]`)*

**6 Required Charts (PDF p. 15):**
1. **Leads by Status** (e.g., Bar/Donut chart across the 7 lead stages)
2. **Companies by Industry**
3. **Monthly Lead Generation** (Time-series trend)
4. **Campaign Performance**
5. **High-Intent Companies**
6. **Sales Representative Performance**

*(Date-range or multi-dimensional dashboard filters are not mandated in the PDF and can be added as `[Suggested Design]` enhancements if approved.)*

### 14.2 MongoDB Aggregation Pipelines & Data Flow
Instead of fetching thousands of documents to React and counting them in JavaScript, `analyticsService` executes **MongoDB Aggregation Pipelines** (`$match` for role scoping -> `$group` / `$count` / `$sum` -> `$sort` -> `$project`) directly inside MongoDB and returns compact JSON summaries to `GET /api/analytics/dashboard`, which `Recharts` or `Chart.js` renders.

### 14.3 Analytics Data Flow Diagram (`[Planned]`)

```mermaid
flowchart LR
    UI["Dashboard Page (React)"] -->|"GET /api/analytics/dashboard + JWT"| RT["Analytics Route & RBAC Middleware"]
    RT --> CTRL["Analytics Controller"]
    CTRL --> SVC["Analytics Service"]
    SVC -->|"Aggregation Pipeline ($match, $group, $sum, $sort)"| DB[("MongoDB Collections")]
    DB -->|"Aggregated Totals & Series"| SVC
    SVC -->|"Formatted KPI & Chart JSON"| CTRL
    CTRL -->|"200 OK JSON"| UI
    UI --> KPI["KPI Summary Cards (8 Metrics)"]
    UI --> CHT["Chart Components (Recharts / Chart.js - 6 Charts)"]
```

---

## 15. Task Management and Notification Architecture

`[Planned / Not Implemented]`

### 15.1 Task Management `[PDF Required]`
Sales representatives and managers create follow-up tasks (`POST /api/tasks`), assign them to users, link them to a company or lead, set due dates, update statuses, mark tasks completed, and view pending/overdue tasks.

**Documented Task Statuses:** `Pending`, `In Progress`, `Completed`, `Overdue`.

### 15.2 Notification Triggers & Delivery `[PDF Required]`
The backend must generate notifications for 5 specific events:
1. A **high-intent company** is identified.
2. A **new lead** is assigned.
3. A **follow-up task** is approaching its due date.
4. A **lead changes status**.
5. A **campaign reaches its target**.

Every notification uses a **dual delivery + persistence** pattern:
- **MongoDB Persistence (`Notifications` collection):** Saves notifications so users see unread/historical alerts even if they were offline when the event occurred (`GET /api/notifications`).
- **Real-Time Delivery (`Socket.IO`):** Pushes the alert immediately to connected users joined to a user-specific Socket.IO room (`user:<userId>`) so the React navbar bell updates live without page refresh.

### 15.3 Task Lifecycle & Socket.IO Notification Diagrams (`[Planned]`)

```mermaid
flowchart LR
    P["Pending"] --> IP["In Progress"]
    IP --> C["Completed"]
    P --> C
    P -.->|"Past Due Date"| O["Overdue"]
    IP -.->|"Past Due Date"| O
    O -->|"Completed Late"| C
```

```mermaid
sequenceDiagram
    participant EVT as "Domain Event (Intent >= 70 / Lead Assigned / Task Due)"
    participant NS as "Notification Service"
    participant DB as "MongoDB (Notifications)"
    participant SIO as "Socket.IO Server"
    participant RC as "React Socket.IO Client"

    EVT->>NS: "createNotification(recipientId, type, message)"
    NS->>DB: "Insert Notification document (isRead: false)"
    DB-->>NS: "Saved Notification"
    NS->>SIO: "io.to('user:' + recipientId).emit('notification:new', doc)"
    SIO-->>RC: "Push real-time notification event"
    RC-->>RC: "Increment bell badge & show toast alert"
```

---

## 16. REST API Architecture

> **Status Notice:** Zero API routes or controllers are currently implemented (`[Not Implemented]`). Below are all **10 API groups** distinguishing the **21 initial reference endpoints from PDF Section 9** (`[PDF Reference]`) from **`[Suggested Additional Endpoints]`** needed to fulfill all documented module features (e.g., logout, profile, password change, edit/delete contacts, campaigns, tasks, mark-notification-read).

### 16.1 Complete API Reference

#### Group 1: `/api/auth`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | Public *(role policy TBD)* | `[PDF Reference]` |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public | `[PDF Reference]` |
| `POST` | `/api/auth/logout` | Client/session logout confirmation | Protected | `[Suggested]` |
| `GET` | `/api/auth/me` | Get logged-in user's profile | Protected | `[Suggested]` |
| `PUT` | `/api/auth/profile` | Update own profile | Protected | `[Suggested]` |
| `PUT` | `/api/auth/change-password` | Verify old password & hash new password | Protected | `[Suggested]` |

- **Example Request (`POST /api/auth/login`):** `{ "email": "rahul@marketpulse.local", "password": "StrongPassword123" }`
- **Example Response (`200 OK`):** `{ "success": true, "token": "<jwt>", "user": { "_id": "...", "name": "...", "role": "Sales Representative" } }`
- **Error Responses:** `400` validation error, `401` invalid credentials.

#### Group 2: `/api/users`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | List users (reps/staff) | `Admin`, `Sales Manager` | `[PDF Reference]` |
| `POST` | `/api/users` | Admin creates user with role | `Admin` | `[Suggested]` |
| `PUT` | `/api/users/:id` | Update user / assign role | `Admin` | `[Suggested]` |
| `DELETE` | `/api/users/:id` | Delete or deactivate user | `Admin` | `[Suggested]` |

- **Error Responses:** `400` invalid ObjectId/input, `401` unauthenticated, `403` non-Admin/unauthorized role, `404` user not found.

#### Group 3: `/api/companies`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/companies` | List companies (search, filter, sort, pagination) | Protected (role-scoped) | `[PDF Reference]` |
| `POST` | `/api/companies` | Create company | Protected (`Admin`/`Sales Manager`/etc.) | `[PDF Reference]` |
| `GET` | `/api/companies/:id` | Get company details, score breakdown & timeline | Protected | `[PDF Reference]` |
| `PUT` | `/api/companies/:id` | Update company | Protected | `[PDF Reference]` |
| `DELETE` | `/api/companies/:id` | Delete or archive company | Protected (`Admin` / `Sales Manager`) | `[PDF Reference]` |

- **Example Request (`POST /api/companies`):** `{ "companyName": "ABC Jewellery", "industry": "Jewellery", "location": "Mumbai, India", "employeeCount": 120, "annualRevenue": 15000000, "companySize": "Medium", "status": "Prospect" }`
- **Example Response (`201 Created`):** `{ "success": true, "data": { "_id": "...", "companyName": "ABC Jewellery", "intentScore": 0 } }`
- **Error Responses:** `400`, `401`, `403`, `404`.

#### Group 4: `/api/contacts`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/contacts` | Get/search contacts (filterable by `companyId`) | Protected | `[PDF Reference]` |
| `POST` | `/api/contacts` | Create contact linked to a company | Protected | `[PDF Reference]` |
| `PUT` | `/api/contacts/:id` | Edit contact details | Protected | `[Suggested]` |
| `DELETE` | `/api/contacts/:id` | Delete contact | Protected | `[Suggested]` |

#### Group 5: `/api/leads`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/leads` | Get leads (filtered by role/assignment/stage) | Protected | `[PDF Reference]` |
| `POST` | `/api/leads` | Create lead linked to company & contact | Protected | `[PDF Reference]` |
| `PUT` | `/api/leads/:id` | Update lead stage, assignee, notes, follow-up | Protected | `[PDF Reference]` |
| `DELETE` | `/api/leads/:id` | Delete lead | Protected (`Admin`/`Sales Manager`) | `[Suggested]` |

#### Group 6: `/api/activities`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/activities` | Get recorded activities (e.g., by `companyId`) | Protected | `[PDF Reference]` |
| `POST` | `/api/activities` | Record visitor activity & recalculate intent score | Public / Demo Tracker | `[PDF Reference]` |

- **Example Request (`POST /api/activities`):** `{ "companyId": "6650a1b2c3d4e5f600000101", "eventType": "Pricing Page Visit", "visitedPage": "/demo/pricing", "sessionId": "sess_991" }`
- **Example Response (`201 Created`):** `{ "success": true, "activity": { "_id": "..." }, "updatedIntentScore": 35, "intentLevel": "Low Intent" }`

#### Group 7: `/api/campaigns`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/campaigns` | List campaigns | Protected (`Marketing Manager`, `Admin`, etc.) | `[PDF Reference]` |
| `POST` | `/api/campaigns` | Create campaign & match/select accounts | Protected (`Marketing Manager`, `Admin`) | `[PDF Reference]` |
| `GET` | `/api/campaigns/:id` | Get campaign details, accounts & conversion analytics | Protected | `[Suggested]` |
| `PUT` | `/api/campaigns/:id` | Update campaign | Protected (`Marketing Manager`, `Admin`) | `[Suggested]` |
| `DELETE` | `/api/campaigns/:id` | Delete or archive campaign | Protected (`Marketing Manager`, `Admin`) | `[Suggested]` |

#### Group 8: `/api/tasks`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | List tasks (pending, overdue, completed) | Protected | `[PDF Reference]` |
| `POST` | `/api/tasks` | Create follow-up task | Protected | `[PDF Reference]` |
| `PUT` | `/api/tasks/:id` | Update task details or mark completed | Protected | `[Suggested]` |
| `DELETE` | `/api/tasks/:id` | Delete task | Protected | `[Suggested]` |

#### Group 9: `/api/notifications`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Fetch logged-in user's stored notifications | Protected | `[PDF Reference]` |
| `PATCH` | `/api/notifications/:id/read` | Mark notification as read | Protected | `[Suggested]` |

#### Group 10: `/api/analytics/dashboard`
| Method | Endpoint | Purpose | Auth / Role | Origin |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/dashboard` | Fetch aggregated KPIs & 6 chart datasets | Protected (role-scoped) | `[PDF Reference]` |

### 16.2 REST API Communication Diagram (`[Planned]`)

```mermaid
sequenceDiagram
    participant FE as "React API Service (Axios / Fetch)"
    participant EX as "Express Router (/api/*)"
    participant MW as "Auth + RBAC + Validation Middleware"
    participant CT as "Controller & Service"
    participant DB as "MongoDB"

    FE->>EX: "HTTP Request + Authorization: Bearer JWT"
    EX->>MW: "Run middleware chain"
    alt "Validation / Auth / Role Failure"
        MW-->>FE: "400 / 401 / 403 JSON Error"
    else "Authorized & Valid"
        MW->>CT: "Invoke controller -> service"
        CT->>DB: "Execute Mongoose query or aggregation"
        DB-->>CT: "Result data or null"
        alt "Record Not Found"
            CT-->>FE: "404 Not Found JSON Error"
        else "Success"
            CT-->>FE: "200 OK / 201 Created JSON Payload"
        end
    end
```

---

## 17. Complete End-to-End Business Workflow

`[Planned / Not Implemented]`

### 17.1 Step-by-Step Walkthrough (13 Steps from Prompt & PDF Section 17)
1. **Admin Creates Users:** Admin logs in and creates user accounts for Sales Manager, Sales Representatives, and Marketing Manager.
2. **Add Target Companies:** Admin or authorized sales user adds potential customer companies (e.g., *ABC Jewellery*, *Royal Gold Manufacturers*).
3. **Associate Contacts:** Contacts (e.g., *Rahul Sharma – CEO*) are added and linked to *ABC Jewellery*.
4. **Assign Leads:** Sales Manager creates a lead for *ABC Jewellery* and assigns it to a Sales Representative.
5. **Visitor Interacts with Demo ERP Website:** A simulated visitor from *ABC Jewellery* visits the Demonstration ERP Website (Homepage, Product page, Pricing page), downloads the brochure, and submits a Contact enquiry.
6. **Tracking Captures Activities:** The demo website's JavaScript tracking helper captures each interaction with `companyId` and `sessionId`.
7. **Backend Records Activities:** `POST /api/activities` stores each event in MongoDB's `Activities` collection.
8. **Intent Engine Calculates Score:** `intentScoringService` runs on the backend, prevents duplicate inflation, sums scores (`+5 +10 +20 +15 +30 = 80`), and updates `Companies.intentScore`.
9. **High-Intent Companies Identified:** *ABC Jewellery* (`80`) enters the **High Intent (`70–100`)** tier and surfaces at the top when sorting companies by intent score.
10. **Marketing Manager Creates Targeted Campaign:** Marketing Manager filters for `Industry: Jewellery`, `Location: India`, `Intent Score >= 60`, `Size: Medium/Large`, creating a campaign linked to *ABC Jewellery* in `CampaignAccounts`.
11. **Sales Rep Receives Notifications:** `notificationService` persists alerts in `Notifications` and pushes live alerts via `Socket.IO` when high-intent accounts or lead assignments occur.
12. **Sales Rep Manages Follow-Ups:** The rep creates and completes follow-up `Tasks`, logs notes, and moves the Lead across stages (`New -> Contacted -> Qualified -> Proposal -> Negotiation -> Converted`).
13. **Managers Monitor Analytics:** Managers view live KPIs (`Total Companies`, `Conversion Rate`, `Revenue Pipeline`, etc.) and 6 database-backed charts on `/dashboard`.

### 17.2 Complete End-to-End Workflow Diagram (`[Planned]`)

```mermaid
flowchart TD
    S1["1. Admin Creates Users & Roles"] --> S2["2. Add Potential Companies (ABC Jewellery)"]
    S2 --> S3["3. Associate Contacts (Rahul Sharma - CEO)"]
    S3 --> S4["4. Sales Manager Assigns Leads to Reps"]
    S2 --> S5["5. Visitor Browses Demo ERP Website"]
    S5 --> S6["6. Tracking Helper Captures Page/Brochure/Form Events"]
    S6 --> S7["7. Backend Records Events in Activities Collection"]
    S7 --> S8["8. Intent Engine Calculates Score (0-100) on Backend"]
    S8 --> S9["9. High-Intent Accounts Identified (Score 70-100)"]
    S9 --> S10["10. Marketing Manager Targets Accounts via Campaigns"]
    S9 --> S11["11. Socket.IO + MongoDB Notify Sales Rep"]
    S4 --> S11
    S11 --> S12["12. Rep Completes Follow-Up Tasks & Converts Lead"]
    S10 --> S13["13. Managers Monitor Live Analytics Dashboard"]
    S12 --> S13
```

---

## 18. Security Architecture

> **Verification Notice:** Because no backend or frontend code exists yet (`[Not Implemented]`), **none** of these security controls are active in code today. They are mandatory architectural requirements (`[PDF Required]`) to be built and verified in Milestones 3–7.

### 18.1 Planned Security Controls
1. **Password Hashing (`bcrypt`):** Hash passwords before saving to `Users` using salted `bcrypt`; never store or log plain-text passwords.
2. **JWT Authentication:** Sign tokens with `JWT_SECRET` from `.env` and set reasonable expiry (`JWT_EXPIRES_IN`). Verify tokens on every private route.
3. **Protected APIs & RBAC:** Enforce `authMiddleware` and `roleMiddleware` on every protected Express route, plus ownership checks (e.g., Sales Reps only modifying their assigned leads).
4. **Backend Input & `ObjectId` Validation:** Validate request bodies (types, required fields, enums, ranges) and validate `mongoose.Types.ObjectId.isValid(id)` before querying MongoDB to avoid cast errors (`500`) or malformed inputs.
5. **Environment Variables:** Store `MONGO_URI`, `JWT_SECRET`, `PORT`, and any future LLM keys in `.env` (git-ignored). Commit only `.env.example` with placeholders.
6. **Safe API Responses & Error Handling:** Strip `password` hashes via Mongoose `select: false` or response DTOs; use centralized error middleware so stack traces and DB internals are never leaked to clients.
7. **Database Access Protection:** Use least-privilege MongoDB Atlas credentials, restrict network access in production, and avoid raw unvalidated query objects (preventing NoSQL operator injection like `{ $ne: null }`).

### 18.2 Common Security Risks & Planned Mitigations

| Risk | Relevance to MarketPulse | Planned Mitigation |
| :--- | :--- | :--- |
| **Broken Access Control** | A Sales Rep calling `DELETE /api/users/:id` or reading another rep's leads directly via Postman. | Backend `roleMiddleware` + record-level ownership filter in services. |
| **Plain-Text / Weak Credentials** | User database exposure leaking employee passwords. | `bcrypt` hashing + strong password validation + `select: false` on password field. |
| **Frontend-Only Intent Scoring / Tampering** | Client sending forged `intentScore: 100` or spamming activity clicks. | Compute `intentScore` exclusively on the backend; ignore client-supplied scores; implement duplicate-event protection. |
| **Secret Exposure on GitHub** | Committing `.env` with MongoDB Atlas password or `JWT_SECRET`. | Strict `.gitignore` + `.env.example` placeholders only. |
| **NoSQL Injection** | Passing raw `req.body` or `req.query` directly into `.find()`. | Explicitly whitelist allowed filter/update fields and sanitize query inputs. |

---

## 19. Performance and Reliability Architecture

`[Planned / Not Implemented]`

### 19.1 Performance Design
- **Server-Side Pagination:** `GET /api/companies` (and other large lists) uses `page` & `limit` with `.skip()` and `.limit()` instead of loading entire collections into browser memory.
- **Debounced Search:** React search inputs wait ~`300–500 ms` after the user stops typing before firing an API request, preventing redundant network calls on every keystroke.
- **MongoDB Indexing:** Add indexes on `Users.email`, `Companies.industry/location/companySize/status/intentScore/annualRevenue`, `Contacts.companyId`, `Leads.assignedTo/status`, `Activities.companyId/timestamp`, `Tasks.assignedTo/status`, and `Notifications.recipientId`.
- **Query Optimization & Lean Reads:** Use Mongoose `.lean()` for read-only list/analytics queries and MongoDB aggregation pipelines for `/api/analytics/dashboard` instead of N+1 loops.
- **React Optimization:** Keep state scoped appropriately, avoid unnecessary re-renders or duplicate `useEffect` fetches, and clean up `Socket.IO` listeners on unmount.

### 19.2 Reliability Design
- **Centralized Error Handling:** Single Express error middleware catching synchronous/asynchronous errors cleanly.
- **Missing Record & Invalid Request Handling:** Return `400 Bad Request` for invalid inputs/`ObjectId`s and `404 Not Found` when a target company, contact, lead, campaign, or task does not exist.
- **Database Connection Reliability:** Handle Mongoose connection errors gracefully at startup (`config/db.js`) with clear logging and connection-state checks.
- **Accurate HTTP Status Codes:** `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized), `403` (Forbidden), `404` (Not Found), `409` (Conflict/Duplicate), `500` (Internal Server Error).

---

## 20. Optional AI Architecture

> **Strict Separation Notice:** All features in this section come from **Section 12 (Advanced Features – Optional Extensions)** of the specification PDF. They are **not mandatory** for initial project submission, are **`[Not Implemented]`**, and must only be built after the 8 core modules are complete and approved.

### 20.1 Five Optional AI Extensions

1. **AI-Powered Account Summary (PDF 12.1)**
   - **Purpose:** Summarize a company's activities into readable sales insights (e.g., *"ABC Jewellery visited the pricing page four times, downloaded the ERP brochure, and submitted an enquiry. The company appears to have strong purchase intent."*).
   - **Suggested Architecture:** Backend endpoint (e.g., `POST /api/ai/company-summary/:id`) fetches the company profile + recent `Activities` + `Leads` from MongoDB, builds a structured prompt on the backend, calls an approved LLM API, and returns the summary to `Company Details`.
2. **AI Sales Assistant (PDF 12.2)**
   - **Purpose:** Answer natural-language sales questions like *"Which companies should I contact today?"* with prioritized recommendations.
   - **Suggested Architecture:** Backend retrieves high-intent companies, open leads, and overdue/pending tasks scoped to the logged-in rep, passes anonymized/minimized context to the LLM, and returns grounded recommendations citing real database IDs.
3. **Natural Language Search (PDF 12.3)**
   - **Purpose:** Convert queries like *"Show me jewellery companies in Mumbai with high buying intent"* into structured filters (`{ industry: "Jewellery", location: "Mumbai", minIntentScore: 70 }`).
   - **Suggested Architecture:** LLM or structured parser translates the user prompt into a **strictly whitelisted JSON filter schema** validated on the backend before querying MongoDB (never allowing raw generated DB queries).
4. **Advanced Intent Scoring (PDF 12.4)**
   - **Purpose:** Upgrade the basic additive scoring rules to factor in activity frequency, activity recency (time decay), company size, previous interactions, and lead conversion history.
   - **Suggested Architecture:** Modularized inside `services/intentScoringService.js` so the scoring strategy can be swapped or weighted without changing controllers or frontend UI.
5. **AI Campaign Generator (PDF 12.5)**
   - **Purpose:** Generate campaign descriptions and marketing copy for Marketing Managers based on target industry, location, and product value proposition.
   - **Suggested Architecture:** Backend service receives campaign parameters (`targetIndustry`, `targetLocation`, product highlights), calls the LLM API, and returns editable draft copy for the `Campaigns` creation form.

### 20.2 AI Integration & Security Considerations
- **Backend-Only API Keys:** Never call an LLM API directly from React or expose AI API keys in frontend bundles. All LLM calls must pass through Express backend routes protected by JWT & RBAC.
- **Data Minimization & Prompt Safety:** Send only necessary business fields (never send passwords, emails/phones if unneeded, or cross-tenant restricted records) and validate/sanitize AI outputs before executing database queries.

---

## 21. Development, Deployment, and Environment Architecture

`[Planned / Not Implemented]`

### 21.1 Local Development & Tooling Workflow
- **Local Setup:** Separate `frontend/` (React dev server) and `backend/` (Express + Socket.IO server) connected to local MongoDB or MongoDB Atlas.
- **Git & GitHub:** Feature/milestone commits on `main` (or feature branches if approved) pushed to `https://github.com/janvisanap123/MarketPulse-.git`. *(Note: Local Git is initialized with commit `fa4e02c`; remote push is currently blocked from this agent environment due to network/DNS errors.)*
- **Postman Testing:** Every backend API group is verified in Postman and exported as a Postman Collection deliverable before frontend integration.

### 21.2 Production Deployment Architecture (`[Planned]`)
- **Frontend Hosting:** Static React build deployed to a modern frontend host (e.g., Vercel or Netlify, to be approved in Milestone 7), configured with production backend URL env var.
- **Backend Hosting:** Node.js + Express + Socket.IO server deployed to a Node-compatible cloud host supporting WebSockets (e.g., Render or Railway, to be approved in Milestone 7).
- **Database:** **MongoDB Atlas** cloud cluster with IP access controls and TLS connection string.

### 21.3 Sample `.env.example` Structure (`[Suggested Placeholders Only]`)

**Backend (`backend/.env.example`):**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/marketpulse
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
# Optional AI Extension (only if approved later)
# AI_API_KEY=replace_with_ai_provider_key
```

**Frontend (`frontend/.env.example`):**
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 21.4 Deployment Architecture Diagram (`[Planned]`)

```mermaid
flowchart TB
    USR["End Users & Demo Visitors (HTTPS Browser)"] --> FEHOST["Frontend Hosting (React Production Build)"]
    FEHOST -->|"HTTPS REST API + JWT"| BEHOST["Backend Hosting (Node.js + Express + Socket.IO)"]
    FEHOST <-->|"WSS Secure WebSocket"| BEHOST
    BEHOST -->|"TLS Mongoose Connection (MONGO_URI)"| ATLAS[("MongoDB Atlas Cloud Cluster")]
    ENV["Environment Variables (JWT_SECRET, MONGO_URI, CLIENT_URL)"] -.->|"Injected at Runtime"| BEHOST
```

---

## 22. Testing Architecture

`[Planned / Not Implemented]`

Per Specification PDF Section 14, testing must verify both **Postman backend APIs** and **React frontend behavior** (especially failed API request handling) across all 12 mandatory scenarios:

| # | Test Area | Verification Focus |
| :- | :--- | :--- |
| 1 | **Registration** | Valid user registration succeeds (`201`); missing fields, invalid email, or duplicate email fail cleanly (`400`/`409`). |
| 2 | **Login** | Correct credentials return JWT (`200`); wrong password or unknown email fail (`401`) with clear error message. |
| 3 | **Unauthorized API Access** | Calling protected endpoints without JWT or with invalid/expired JWT returns `401`. |
| 4 | **Role Permissions (RBAC)** | Each of the 4 roles is blocked (`403`) from actions outside its permission scope. |
| 5 | **Company CRUD** | Create, read, update, delete/archive, search, filter, sort by intent/revenue, and server-side pagination. |
| 6 | **Contact & Lead Management** | Add multiple contacts to a company; create/assign leads; move leads through all 7 stages. |
| 7 | **Activity Recording** | Demo website actions create `Activities` records with `companyId`, `eventType`, `sessionId`, `timestamp`. |
| 8 | **Intent Scoring** | Backend updates `intentScore` accurately (`+5/+10/+20/+15/+30/+10`), respects max 100 normalization, and blocks duplicate inflation. |
| 9 | **Campaign Filtering** | Campaigns match target industry, location, min intent score, and company size, storing `CampaignAccounts`. |
| 10 | **Dashboard Analytics** | All 8 KPIs and 6 charts reflect real database insertions/updates immediately. |
| 11 | **Task Management** | Create tasks, assign users, update statuses (`Pending` -> `In Progress` -> `Completed`), and detect `Overdue` tasks. |
| 12 | **Notifications & Error Handling** | All 5 triggers persist to `Notifications` and emit over `Socket.IO`; React gracefully handles `4xx`/`5xx`/network failures. |

---

## 23. Development Roadmap

`[All 7 Application Milestones Currently Not Started — Task 01 Documentation Completed]`

| Milestone | Objective | Key Tasks | Expected Output | Dependencies | Completion Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Requirement Analysis & UI Planning** | Design workflows, UI screens, and DB before coding. | Review PDF specs, draw UI wireframes, design Mongoose schemas & ER diagram, finalize pending tech choices. | Approved DB design, ER diagram, wireframes, tech stack sign-off. | Task 01 (`agent.md`, `README.md`, `architecture.md`). | Owner approves DB schemas, ER diagram & tech choices. |
| **2. Frontend Development** | Build React skeleton, layouts, and initial UI. | Initialize React + Router + chosen CSS library, build layouts, Dashboard UI shell, Company pages, reusable forms/tables. | Running React frontend shell with reusable components. | Milestone 1 approval. | Clean build, responsive navigation, reusable components verified. |
| **3. Backend Development** | Build structured Express server and MongoDB CRUD. | Create `backend/` folders, connect MongoDB, implement Mongoose models, Company CRUD, centralized error handler. | Running Express server + MongoDB + initial CRUD APIs. | Milestone 1 DB approval. | Server connects to MongoDB; Company APIs pass Postman checks. |
| **4. Authentication & Authorization** | Secure the platform with JWT, bcrypt, and RBAC. | Implement register/login/logout/profile/password change, `authMiddleware`, `roleMiddleware`, frontend `ProtectedRoute`. | End-to-end authenticated & role-restricted app. | Milestones 2 & 3. | Valid/invalid auth & RBAC tests pass (`401`/`403` verified). |
| **5. Core Business Functionality** | Implement core ABM & CRM domain workflows. | Build Contacts, Leads (7 stages), Demo ERP Website + tracking, Backend Intent Scoring Engine, Campaigns & `CampaignAccounts`. | Complete end-to-end activity-to-intent-to-campaign pipeline. | Milestone 4. | Scoring matches PDF rules; duplicate guard works; Postman & UI verified. |
| **6. Advanced Functionality** | Add live analytics, tasks, and real-time notifications. | Implement MongoDB aggregation analytics + 6 charts, Task management, 5 notification triggers, `Socket.IO` + DB persistence. | Live database-backed dashboard & real-time alerts. | Milestone 5. | Charts match real DB data; Socket.IO & DB notifications work together. |
| **7. Testing & Deployment** | Validate everything, polish docs, and deploy. | Complete Postman collection, full 12-point testing, bug fixes, screenshots, `.env.example`, GitHub push, cloud deployment. | Deployed live MarketPulse URL, GitHub repo, presentation & demo video. | Milestone 6. | All 12 test areas pass; repo matches deliverables checklist. |

---

## 24. Architecture Decisions and Future Improvements

### 24.1 Confirmed Architectural Decisions (`[PDF Required / Confirmed]`)
1. **Why MERN Stack:** Single-language (`JavaScript`) full-stack development speeds up learning and aligns React UI, Express REST APIs, and JSON-like MongoDB documents cleanly.
2. **Why MongoDB:** Flexible document model fits semi-structured activity `metadata`, nested lead notes, and fast aggregation pipelines for analytics.
3. **Why REST APIs:** Clear, industry-standard resource endpoints (`/api/companies`, `/api/leads`) easy to test independently in Postman and explain in interviews.
4. **Why JWT:** Stateless authentication scales cleanly across SPA React clients and REST APIs without server memory session stores.
5. **Why Role-Based Authorization (RBAC):** Distinct B2B personas (`Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`) must only access permitted operations—enforced on the backend.
6. **Why Separate Business Logic (`services/`) from Routes (`routes/`):** Keeps Express route files readable, prevents duplicated scoring/notification code, and makes unit testing and interview explanations straightforward.
7. **Why `Socket.IO` for Notifications:** Enables instant real-time push alerts (high-intent company, lead assignment) without polling the server every few seconds, backed by MongoDB for history.

### 24.2 Recommended Architectural Improvements (`[Suggested Recommendations]`)
1. **Define Exact Intent Normalization & Deduplication Rules Early:** Decide in Milestone 1 whether raw scores cap at `100` (`min(score, 100)`) and define the cooldown window/idempotency key for duplicate activity prevention.
2. **Include `estimatedValue` on `Leads`:** Explicitly add an `estimatedValue` numeric field on `Leads` so the Dashboard's required *Revenue Pipeline* metric calculates accurately from MongoDB.
3. **Lock Down Self-Registration Roles:** Default public `/api/auth/register` to a safe non-privileged role (or restrict Admin creation to seeded/Admin-only endpoints) so an external user cannot self-register as `Admin`.
4. **Automated Overdue Task Sweeper / Computed Status:** Check `dueDate < now && status !== "Completed"` when querying tasks (or via a scheduled check) so tasks accurately transition to `Overdue` and trigger approaching-due-date notifications.
5. **Request Validation Library (`express-validator` or `joi`/`zod`):** If approved by the owner, using a lightweight schema validator keeps controller code even cleaner.

---

## 25. Glossary of Technical Terms

- **Frontend:** The client-side user interface running in the user's web browser (built with React.js, HTML5, CSS3, and JavaScript).
- **Backend:** The server-side application (`Node.js` + `Express.js`) that enforces security, runs business logic, and communicates with the database.
- **API (Application Programming Interface):** A defined contract of URLs and data formats allowing the frontend and backend (or external tools) to communicate.
- **REST API:** An architectural style for APIs using standard HTTP methods (`GET`, `POST`, `PUT`, `DELETE`), stateless requests, and JSON payloads.
- **HTTP Request:** A message sent from a client (browser/Postman) to a server containing a method, URL, headers (like JWT), and optional JSON body.
- **HTTP Response:** The server's reply containing a status code (`200`, `404`, `500`), headers, and JSON body.
- **Middleware:** Functions in Express that run *between* receiving a request and sending a response (e.g., JWT verification, RBAC checks, error handling).
- **Controller:** The backend layer that reads HTTP request parameters, calls service functions, and sends back HTTP responses.
- **Service:** The backend layer holding core business rules (such as buying-intent calculation or campaign matching), independent of HTTP details.
- **Model:** A Mongoose object representing a MongoDB collection that provides methods to create, read, update, and delete documents.
- **Schema:** A blueprint defining field names, data types, defaults, validation rules, and references for documents in a MongoDB collection.
- **Collection:** A group of related documents in MongoDB (similar to a table in relational databases, e.g., `Companies`).
- **Document:** A single JSON-like (BSON) record stored inside a MongoDB collection (similar to a row in SQL).
- **ObjectId:** MongoDB's unique 12-byte identifier automatically generated for every document's `_id` field and used in references between collections.
- **CRUD:** The four fundamental data operations: **Create**, **Read**, **Update**, and **Delete**.
- **JWT (JSON Web Token):** A digitally signed token issued after login that proves a user's identity and role on subsequent API requests.
- **Authentication:** Verifying *who* a user is (e.g., checking email + password with `bcrypt` and issuing a JWT).
- **Authorization:** Verifying *what* an authenticated user is permitted to do (e.g., allowing only an `Admin` to manage users).
- **RBAC (Role-Based Access Control):** Restricting system access and actions based on assigned user roles (`Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`).
- **Socket.IO:** A library enabling real-time, two-way event communication between server and browser (used for instant notifications).
- **Aggregation Pipeline:** MongoDB's multi-stage data processing framework (`$match`, `$group`, `$sort`, `$lookup`) used to compute analytics efficiently inside the database.
- **Pagination:** Splitting large database results into smaller pages (e.g., 10 companies per page) to keep responses and UI rendering fast.
- **Debouncing:** Delaying a function call (like a search API request) until the user stops typing for a short interval (e.g., `400 ms`) to avoid unnecessary requests.
- **Buying Intent:** A measurable signal or score indicating how actively a prospective company is researching and likely to purchase a product.
- **Account-Based Marketing (ABM):** A B2B strategy that focuses sales and marketing efforts on specific high-value target companies rather than broad, untargeted outreach.
- **Lead Conversion:** The milestone when a qualified sales opportunity (`Lead`) successfully becomes a paying customer (`Converted`).
