# MarketPulse – AI-Powered B2B Sales & Marketing Intelligence Platform

> **Tagline:** *Build. Analyze. Prioritize. Convert.*  
> **Project Category:** Full-Stack Web Development (B2B SaaS Application)  
> **Technology Stack:** MERN (`MongoDB`, `Express.js`, `React.js`, `Node.js`)  
> **Inspired By:** Demandbase – Account-Based Marketing (ABM) and Go-to-Market (GTM) Platform  
> **Project Status:** `In Progress` (Task 01: Project Foundation & Documentation `Completed` — Application coding `Not Started`)

---

## Status Legend

Throughout this living document, every module, endpoint, schema, and milestone uses one of the following statuses:

- `Not Started` — No implementation work has begun yet.
- `Planned` — Specified in requirements and scheduled for a future approved fragment.
- `In Progress` — Currently being worked on in an approved task.
- `Implemented` — Code has been written in the workspace, pending full verification.
- `Tested` — Verified with real tests/checks after the latest edit.
- `Completed` — Implemented, verified/tested, and documented.
- `Blocked` — Waiting on a dependency, decision, or environment resolution.

---

## Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [Problem Statement](#2-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [User Roles and Permissions](#6-user-roles-and-permissions)
7. [Complete Module-Wise Breakdown](#7-complete-module-wise-breakdown)
8. [Technology Stack](#8-technology-stack)
9. [System Architecture](#9-system-architecture)
10. [Database Design](#10-database-design)
11. [Collection Descriptions and Relationships](#11-collection-descriptions-and-relationships)
12. [API Documentation](#12-api-documentation)
13. [Frontend Pages and Navigation](#13-frontend-pages-and-navigation)
14. [Backend Architecture](#14-backend-architecture)
15. [Authentication and Authorization](#15-authentication-and-authorization)
16. [Buying-Intent Scoring Logic](#16-buying-intent-scoring-logic)
17. [Analytics Requirements](#17-analytics-requirements)
18. [AI Extension Possibilities (Optional)](#18-ai-extension-possibilities-optional)
19. [Testing Strategy](#19-testing-strategy)
20. [Security Considerations](#20-security-considerations)
21. [Development Milestones](#21-development-milestones)
22. [Evaluation Criteria](#22-evaluation-criteria)
23. [Deployment Plan](#23-deployment-plan)
24. [Setup Instructions](#24-setup-instructions)
25. [Project Progress Tracker](#25-project-progress-tracker)
26. [Technical Decisions Log](#26-technical-decisions-log)
27. [Change Log](#27-change-log)
28. [Known Issues and Pending Work](#28-known-issues-and-pending-work)

---

## 1. Project Introduction

### 1.1 About MarketPulse
**MarketPulse** is a B2B (Business-to-Business) sales and marketing intelligence platform designed to help businesses identify potential customer companies, understand their interests, track their engagement, calculate buying intent, and prioritize sales opportunities.

In traditional B2B sales workflows, teams often reach out to many companies without knowing which ones are genuinely interested in their product—leading to wasted effort, untargeted marketing campaigns, and missed deals. MarketPulse solves this by providing a centralized MERN platform to:
- Maintain information about potential customer companies.
- Manage contacts and sales leads.
- Track customer website activities and interactions.
- Identify companies showing active product interest.
- Calculate normalized buying intent scores on the backend.
- Prioritize high-potential companies.
- Manage targeted marketing campaigns.
- Monitor sales and marketing performance through analytics dashboards.

### 1.2 Real-World Inspiration
MarketPulse is inspired by **Demandbase**, a B2B Account-Based Marketing (ABM) and Go-to-Market (GTM) platform that helps organizations identify target accounts, understand buying signals, and coordinate sales and marketing teams.

> **Educational Scope Note:** This project is an **educational implementation** of the core concepts behind ABM/GTM platforms. It is **not** meant to replicate the complete commercial Demandbase platform (for example, commercial IP-based anonymous visitor deanonymization and live ad/email integrations are out of mandatory scope).

---

## 2. Problem Statement

Consider a company that provides **ERP software to jewellery businesses** and wants to sell its software to jewellery manufacturers, wholesalers, and retailers. It faces six core challenges:
1. It lacks a centralized database of potential customer companies.
2. It cannot easily track which companies are interested in its products.
3. It does not know which companies are most likely to purchase.
4. Sales representatives struggle to prioritize their leads.
5. Marketing teams cannot efficiently identify the right audience for campaigns.
6. Managers lack a centralized dashboard to monitor sales and marketing performance.

MarketPulse addresses all six challenges by tracking company behaviour, computing buying intent scores, enabling targeted campaigns, managing follow-ups, and surfacing real-time insights.

---

## 3. Project Objectives

1. Develop a centralized company and account management system.
2. Implement secure user authentication and role-based authorization (`RBAC`).
3. Build a contact and lead management system.
4. Develop a mechanism to record website visitor activities (via a demonstration ERP website).
5. Implement a backend buying intent scoring engine with duplicate-event protection.
6. Build a marketing campaign management module.
7. Develop analytics dashboards powered by database queries and MongoDB aggregation pipelines.
8. Implement follow-up task management and real-time notifications (`Socket.IO` + MongoDB persistence).
9. Build a responsive, beginner-friendly, and consistent React user interface.
10. *(Optional Advanced Extension)* Integrate AI-powered capabilities after completing the core application.

---

## 4. Functional Requirements

The mandatory application comprises **8 core modules** plus a **Demonstration ERP Website**:
1. **Authentication & User Management** — Registration, login, logout, password hashing, JWT auth, RBAC, profile management, password change.
2. **Company & Account Management** — CRUD, archive/delete, search, multi-filter, sort (by intent score, revenue), and server-side pagination.
3. **Contact & Lead Management** — Multi-contact support per company, lead creation/assignment, 7-stage lead lifecycle, notes, follow-up scheduling, conversion tracking.
4. **Website Activity & Visitor Tracking** — Demonstration ERP software website (Homepage, Product, Pricing, About, Contact, Brochure download) sending activity events to the backend.
5. **Buying Intent Scoring Engine** — Backend score calculation (`0–100`), classification (`Low`, `Medium`, `High`), score breakdown, and duplicate event protection.
6. **Marketing Campaign Management** — Campaign CRUD, audience targeting criteria (industry, location, min intent score, company size), company selection, and simulated campaign analytics.
7. **Analytics Dashboard** — 8 real-time database-backed KPIs and at least 6 charts using MongoDB aggregation pipelines, scoped by user permissions.
8. **Task Management & Notifications** — Follow-up tasks (`Pending`, `In Progress`, `Completed`, `Overdue`), 5 automated notification triggers, real-time `Socket.IO` delivery, and MongoDB notification history.

---

## 5. Non-Functional Requirements

### Performance (`Planned`)
- Avoid unnecessary API requests from the frontend.
- Implement server-side pagination for large datasets.
- Optimize frequently used MongoDB queries with proper indexes.
- Avoid unnecessary React component re-renders.

### Security (`Planned`)
- Hash all user passwords using `bcrypt` (never store plain-text passwords).
- Protect private backend APIs with JWT verification middleware.
- Validate all user inputs on the backend (not just the frontend).
- Enforce Role-Based Access Control (`RBAC`) on the backend.
- Never expose sensitive information (such as password hashes or secrets) in API responses.
- Store all secrets and credentials in environment variables (`.env`), never committed to GitHub.

### Reliability (`Planned`)
- Implement centralized backend error handling.
- Handle invalid requests gracefully with proper HTTP status codes.
- Validate MongoDB `ObjectId` parameters before querying.
- Handle missing records (`404`) cleanly.
- Prevent unauthorized data modification and duplicate activity score inflation.

### Usability (`Planned`)
- Maintain a consistent, responsive UI layout across screen sizes.
- Provide clear navigation aligned with user roles.
- Display loading indicators during async operations.
- Provide meaningful validation, error, and success messages.

---

## 6. User Roles and Permissions

| Role | Responsibilities (from Specification PDF) | Access Scope (`Planned`) |
| :--- | :--- | :--- |
| **Admin** | Manage users; create, update, and delete user accounts; assign user roles; view all companies; view all leads and campaigns; access application-wide analytics; manage system settings. | Full system access |
| **Sales Manager** | View company accounts; manage sales representatives; assign companies and leads to representatives; monitor lead conversion; track sales performance; view sales analytics. | Team & sales pipeline management |
| **Sales Representative** | View assigned companies; view company activities; manage assigned leads; update lead status; add follow-up tasks; record notes and interactions. | Assigned companies, leads, tasks |
| **Marketing Manager** | Create marketing campaigns; define target audiences; select target companies; monitor campaign performance; view marketing analytics. | Campaigns, target audiences, marketing analytics |

> **Enforcement Rule:** The application must restrict users from accessing functionality their roles do not permit **on the backend API**, in addition to hiding/guarding routes in the React frontend.

---

## 7. Complete Module-Wise Breakdown

### Module 1: Authentication and User Management — `Not Started` (`Planned`)
- **Objective:** Securely authenticate users and control access based on assigned roles.
- **Required Features:**
  1. User registration.
  2. User login.
  3. User logout.
  4. Password hashing (`bcrypt`).
  5. JWT-based authentication.
  6. Protected frontend routes.
  7. Protected backend APIs.
  8. Role-based authorization (`Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`).
  9. User profile management.
  10. Password change functionality.
- **Expected Behaviour:** Users must log in before accessing protected pages; invalid credentials show appropriate error messages; passwords are never stored in plain text; authentication and role permissions are validated on the backend.

### Module 2: Company and Account Management — `Not Started` (`Planned`)
- **Objective:** Maintain a centralized database of potential business customer companies.
- **Required Features:** Add company, view all companies, view individual company details, update company info, delete/archive companies, search, filter, sort, and paginate.
- **Company Fields:**
  - `Company Name` — Name of the business
  - `Website` — Company website
  - `Industry` — Business industry
  - `Location` — City or country
  - `Employee Count` — Approximate employee strength
  - `Annual Revenue` — Estimated annual revenue
  - `Company Size` — `Small`, `Medium`, `Large`
  - `Status` — `Prospect`, `Customer`, `Inactive`
  - `Intent Score` — Calculated buying intent score
  - `Created At` — Record creation date
- **Search, Filter & Sort Requirements (Backend-driven):**
  - Search by company name.
  - Filter by industry, location, company size, and account status.
  - Sort by intent score and annual revenue.
  - Server-side pagination.

### Module 3: Contact and Lead Management — `Not Started` (`Planned`)
- **Objective:** Manage individual contacts at target companies (a company can have multiple contacts, e.g., CEO, Marketing Manager, IT Manager) and track sales opportunities (leads).
- **Contact Features:** Add, edit, delete, view contacts associated with a company, search contacts, store designation and contact info.
- **Contact Fields:** `First Name`, `Last Name`, `Email`, `Phone`, `Designation`, `Company ID`, `Created At`.
- **Lead Features:** Create lead, associate with company and contact, assign to sales representatives, update lead status, add notes, schedule follow-ups, track lead conversion.
- **Required Lead Stages:** `New` -> `Contacted` -> `Qualified` -> `Proposal` -> `Negotiation` -> `Converted` / `Lost`.
- **Expected Behaviour:** Sales reps view and update their assigned leads; Sales Managers view leads across their teams.

### Module 4: Website Activity and Visitor Tracking — `Not Started` (`Planned`)
- **Objective:** Record and monitor visitor activities from a **demonstration business website** for a fictional company selling **ERP software**.
- **Demonstration Website Pages & Actions:**
  - Homepage
  - Product page
  - Pricing page
  - About page
  - Contact page
  - Brochure download option
- **Tracked Activities:** `Homepage Visit`, `Product Page Visit`, `Pricing Page Visit`, `Brochure Download`, `Contact Form Submission`, `Repeated Visit`.
- **Activity Record Fields:** Company ID or associated visitor ID, Event type, Visited page, Timestamp, Session identifier, Additional event metadata.
- **Expected Behaviour:** Tracked page views and brochure downloads emit events to the backend; enquiry submissions record an activity and optionally create a lead; activities appear in the company's activity timeline.
- **Educational Scope Note:** Simulated company identities or a demonstration visitor-company selection form may be used; commercial IP-based company enrichment is not required.

### Module 5: Buying Intent Scoring Engine — `Not Started` (`Planned`)
- **Objective:** Automatically calculate how interested a company is based on recorded activities.
- **Required Features:** Auto-recalculate score on new activities, update company's `Intent Score`, classify companies (`Low`, `Medium`, `High`), show score in company listing, show score breakdown in Company Details, and sort companies by intent score.
- **Backend Integrity:** Scoring logic must run on the backend (never exclusively on the frontend), normalize scores to a maximum of `100`, and prevent accidental duplicate event processing. (See [Section 16](#16-buying-intent-scoring-logic) for exact point values.)

### Module 6: Marketing Campaign Management — `Not Started` (`Planned`)
- **Objective:** Allow Marketing Managers to create campaigns and target companies matching criteria (e.g., `Industry: Jewellery`, `Location: India`, `Intent Score >= 60`, `Company Size: Medium or Large`).
- **Required Features:** Create, edit, delete/archive campaigns; define target audience criteria; select/associate companies; track campaign status; view campaign performance.
- **Campaign Fields:** `Campaign Name`, `Description`, `Target Industry`, `Target Location`, `Minimum Intent Score`, `Start Date`, `End Date`, `Status` (`Draft`, `Active`, `Completed`), `Created By` (Marketing Manager).
- **Campaign Analytics:** Total targeted companies, total contacts targeted, number of enquiries, number of converted leads, campaign conversion rate.
- **Educational Scope Note:** Live email delivery and ad-network integrations are not mandatory; engagement can be simulated/recorded via the demonstration website.

### Module 7: Analytics Dashboard — `Not Started` (`Planned`)
- **Objective:** Provide centralized, database-backed business insights using MongoDB aggregation pipelines.
- **Required Metrics & Charts:** See [Section 17](#17-analytics-requirements).
- **Expected Behaviour:** Data fetched from backend APIs, reflects real database records, updates dynamically as records change, and respects role-based authorization.

### Module 8: Task Management and Notifications — `Not Started` (`Planned`)
- **Objective:** Help sales representatives manage follow-ups and receive real-time alerts.
- **Task Features:** Create tasks, assign to users, associate with companies or leads, set due dates, update task status, mark completed, view pending and overdue tasks.
- **Task Statuses:** `Pending`, `In Progress`, `Completed`, `Overdue`.
- **Notification Triggers (5 required):**
  1. A high-intent company is identified.
  2. A new lead is assigned.
  3. A follow-up task is approaching its due date.
  4. A lead changes status.
  5. A campaign reaches its target.
- **Technical Requirement:** Real-time push notifications via `Socket.IO` **plus** persistent notification records in `MongoDB` so users can view historical notifications.

---

## 8. Technology Stack

| Layer | Specification Requirement | Status / Owner Decision |
| :--- | :--- | :--- |
| **Frontend Core** | `React.js`, `JavaScript`, `HTML5`, `CSS3` | `Planned` (Required by PDF) |
| **Frontend Routing** | `React Router` | `Planned` (Required by PDF) |
| **Frontend Styling** | `Tailwind CSS` or `Bootstrap` | `Planned` — **Pending Owner Approval** |
| **HTTP Client** | `Axios` or `Fetch API` | `Planned` — **Pending Owner Approval** |
| **Data Visualization** | `Recharts` or `Chart.js` | `Planned` — **Pending Owner Approval** |
| **Backend Runtime & Framework** | `Node.js`, `Express.js`, REST APIs | `Planned` (Required by PDF) |
| **Auth & Security** | `JWT` (JSON Web Tokens), `bcrypt` | `Planned` (Required by PDF) |
| **ODM & Database** | `Mongoose`, `MongoDB` (`Atlas` or `Local`) | `Planned` — **Atlas vs. Local Pending Approval** |
| **Real-Time** | `Socket.IO` | `Planned` (Required by PDF) |
| **File Uploads** | `Multer` (where applicable) | `Planned` — Usage scope pending clarification |
| **Version Control & Testing** | `Git`, `GitHub`, `Postman` | Git initialized locally; GitHub push blocked by network |

---

## 9. System Architecture

`Status: Planned (Not Started)`

```text
+----------------------------------+         +------------------------------------------+
|     Demonstration ERP Website    |         |       MarketPulse React Frontend         |
|  (Home, Product, Pricing, About, |         |  (Auth, Dashboard, Companies, Contacts,  |
|   Contact Form, Brochure PDF)    |         |   Leads, Campaigns, Tasks, Notifications)|
+----------------+-----------------+         +--------------------+---------------------+
                 |                                                |
                 | HTTP Activity Events                           | REST API (HTTPS/JSON + JWT)
                 | (POST /api/activities)                         | & Socket.IO WebSocket
                 v                                                v
+---------------------------------------------------------------------------------------+
|                        Node.js + Express.js Backend Server                            |
|  +--------------+  +---------------+  +-------------------+  +---------------------+  |
|  | Auth & RBAC  |  |  Controllers  |  |  Intent Scoring   |  | Socket.IO Real-Time |  |
|  |  Middleware  |  |  & Routes     |  |  & Analytics Svc  |  | Notification Engine |  |
|  +--------------+  +-------+-------+  +---------+---------+  +----------+----------+  |
|                            |                    |                       |             |
|                            +--------------------+-----------------------+             |
|                                                 | Mongoose ODM + Aggregation Pipelines|
+-------------------------------------------------|-------------------------------------+
                                                  v
                                  +-------------------------------+
                                  |       MongoDB Database        |
                                  |  Users, Companies, Contacts,  |
                                  |  Leads, Activities, Campaigns,|
                                  |  CampaignAccounts, Tasks,     |
                                  |  Notifications                |
                                  +-------------------------------+
```

---

## 10. Database Design

`Status: Not Started (Planned for Milestone 1)`

Per Section 8 of the specification PDF, the MongoDB database design must be completed and approved (including ER diagram and schema definitions) **before** full backend implementation begins.

### Required Database Standards
1. Define explicit Mongoose schemas for all collections.
2. Use `ObjectId` references (`ref`) between related collections.
3. Define required fields, enums, and validation rules.
4. Use appropriate data types (`String`, `Number`, `Date`, `Boolean`, `ObjectId`).
5. Enable `timestamps: true` (`createdAt`, `updatedAt`).
6. Create indexes on frequently queried fields (e.g., `email`, `companyId`, `intentScore`, `status`, `assignedTo`).
7. Avoid unnecessary duplication of data across collections.
8. Maintain clean referential relationships between collections.

---

## 11. Collection Descriptions and Relationships

`Status: Planned (Not Started)`

| # | Collection | Responsibility (from PDF) | Key Planned Fields & Relationships |
| :- | :--- | :--- | :--- |
| 1 | **`Users`** | Application users and roles | `name`, `email` (unique), `password` (bcrypt hash), `role` (`Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`), timestamps. |
| 2 | **`Companies`** | Target business accounts | `companyName`, `website`, `industry`, `location`, `employeeCount`, `annualRevenue`, `companySize` (`Small`/`Medium`/`Large`), `status` (`Prospect`/`Customer`/`Inactive`), `intentScore` (`0–100`), `assignedTo` -> `Users`, `createdAt`. |
| 3 | **`Contacts`** | People associated with companies | `firstName`, `lastName`, `email`, `phone`, `designation`, `companyId` -> `Companies`, `createdAt`. |
| 4 | **`Leads`** | Potential sales opportunities | `companyId` -> `Companies`, `contactId` -> `Contacts`, `assignedTo` -> `Users`, `status` (`New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost`), notes, follow-up date, estimated value *(to clarify)*, timestamps. |
| 5 | **`Activities`** | Website activity records | `companyId` -> `Companies` (or visitor ID), `eventType`, `visitedPage`, `timestamp`, `sessionId`, `metadata`, duplicate-prevention key. |
| 6 | **`Campaigns`** | Marketing campaigns | `campaignName`, `description`, `targetIndustry`, `targetLocation`, `minimumIntentScore`, `startDate`, `endDate`, `status` (`Draft`, `Active`, `Completed`), `createdBy` -> `Users`, timestamps. |
| 7 | **`CampaignAccounts`** | Companies associated with campaigns | Join/association linking `campaignId` -> `Campaigns` and `companyId` -> `Companies`, engagement/conversion tracking fields, timestamps. |
| 8 | **`Tasks`** | Follow-up tasks | `title`/`description`, `assignedTo` -> `Users`, `companyId` -> `Companies` / `leadId` -> `Leads`, `dueDate`, `status` (`Pending`, `In Progress`, `Completed`, `Overdue`), timestamps. |
| 9 | **`Notifications`** | User notifications | `recipientId` -> `Users`, `type`, `message`, `relatedEntity`, `isRead`, timestamps. |

### Key Relationships
- **One Company -> Many Contacts** (`Contacts.companyId` references `Companies._id`)
- **One Company -> Many Leads** (`Leads.companyId` references `Companies._id`)
- **One Contact -> Many Leads** (`Leads.contactId` references `Contacts._id`)
- **One Company -> Many Activities** (`Activities.companyId` references `Companies._id`)
- **Many Campaigns <-> Many Companies** via **`CampaignAccounts`**
- **One User -> Many Assigned Leads / Tasks / Notifications**

---

## 12. API Documentation

`Status: Planned (Not Started)`

The specification PDF defines the following **21 initial reference endpoints** (additional endpoints such as logout, profile, password change, single-record `GET`/`PUT`/`DELETE` for contacts, campaigns, tasks, users, and mark-notification-read will be planned and approved before backend implementation):

| Method | Endpoint | Functionality | Auth / Role (`Planned`) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register user | Public *(role rules TBD)* | `Not Started` |
| `POST` | `/api/auth/login` | Login user & issue JWT | Public | `Not Started` |
| `GET` | `/api/users` | Get users | Protected (`Admin` / `Sales Manager`) | `Not Started` |
| `GET` | `/api/companies` | Get companies (search, filter, sort, paginate) | Protected | `Not Started` |
| `POST` | `/api/companies` | Create company | Protected | `Not Started` |
| `GET` | `/api/companies/:id` | Get company details & intent breakdown | Protected | `Not Started` |
| `PUT` | `/api/companies/:id` | Update company | Protected | `Not Started` |
| `DELETE` | `/api/companies/:id` | Delete/archive company | Protected | `Not Started` |
| `GET` | `/api/contacts` | Get contacts | Protected | `Not Started` |
| `POST` | `/api/contacts` | Create contact | Protected | `Not Started` |
| `GET` | `/api/leads` | Get leads | Protected | `Not Started` |
| `POST` | `/api/leads` | Create lead | Protected | `Not Started` |
| `PUT` | `/api/leads/:id` | Update lead | Protected | `Not Started` |
| `GET` | `/api/activities` | Get activities | Protected | `Not Started` |
| `POST` | `/api/activities` | Record activity & trigger backend intent scoring | Public/Demo Tracker | `Not Started` |
| `GET` | `/api/campaigns` | Get campaigns | Protected | `Not Started` |
| `POST` | `/api/campaigns` | Create campaign | Protected (`Marketing Manager` / `Admin`) | `Not Started` |
| `GET` | `/api/tasks` | Get tasks | Protected | `Not Started` |
| `POST` | `/api/tasks` | Create task | Protected | `Not Started` |
| `GET` | `/api/notifications` | Get notifications | Protected | `Not Started` |
| `GET` | `/api/analytics/dashboard` | Get dashboard analytics | Protected (role-scoped) | `Not Started` |

---

## 13. Frontend Pages and Navigation

`Status: Not Started (Planned)`

### Core MarketPulse Pages (13 Pages from PDF Section 7)

| # | Page | Purpose | Status |
| :- | :--- | :--- | :--- |
| 1 | `Login` | User authentication | `Not Started` |
| 2 | `Register` | New user registration | `Not Started` |
| 3 | `Dashboard` | Business overview, KPIs, and charts | `Not Started` |
| 4 | `Companies` | Company listing with search, filter, sort, pagination | `Not Started` |
| 5 | `Company Details` | Company information, score breakdown, and activity timeline | `Not Started` |
| 6 | `Contacts` | Contact management | `Not Started` |
| 7 | `Leads` | Lead management and pipeline stages | `Not Started` |
| 8 | `Campaigns` | Marketing campaign management | `Not Started` |
| 9 | `Campaign Details` | Campaign performance and targeted companies | `Not Started` |
| 10 | `Tasks` | Follow-up task management | `Not Started` |
| 11 | `Notifications` | User notification center | `Not Started` |
| 12 | `User Management` | Admin user and role management | `Not Started` |
| 13 | `Profile` | User profile and password change | `Not Started` |

### Demonstration Business Website Pages (PDF Module 4)
- `Homepage`, `Product Page`, `Pricing Page`, `About Page`, `Contact Page`, and `Brochure Download` trigger — `Not Started` (`Planned`).

### Frontend Quality Requirements
- Reusable UI components, React Router navigation, role-aware protected routes, form validation with clear error messages, loading indicators, success/failure feedback, debounced search, paginated tables, and responsive layouts.

---

## 14. Backend Architecture

`Status: Not Started (Planned)`

Per PDF Section 9, the backend will follow a structured layered architecture inside `backend/`:

```text
backend/
├── config/       # MongoDB connection & environment config
├── models/       # Mongoose schemas & indexes
├── controllers/  # Request parsing & HTTP responses
├── routes/       # Express route definitions (no business logic)
├── middleware/   # JWT auth, RBAC guards, validation, error handler
├── services/     # Business logic (intent scoring, analytics, notifications)
├── utils/        # Reusable helper functions
├── app.js        # Express app setup, middleware, routes
└── server.js     # HTTP server & Socket.IO initialization
```

- Business logic must stay separated from route definitions.
- Centralized error handling middleware must return consistent HTTP status codes and error messages.

---

## 15. Authentication and Authorization

`Status: Not Started (Planned)`

- **Authentication Mechanism:** Stateless **JWT** tokens issued on login (`POST /api/auth/login`), verified on every private API request via backend middleware.
- **Password Security:** Passwords hashed with `bcrypt` prior to storage; password change requires verifying current credentials; password hashes are never returned in JSON responses.
- **Authorization (`RBAC`):** Backend middleware validates `req.user.role` against allowed roles for each route (`Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`). Frontend route protection mirrors these rules for UX only.

---

## 16. Buying-Intent Scoring Logic

`Status: Not Started (Planned)`

All intent scoring runs **on the backend** whenever valid visitor activities are recorded.

### Initial Scoring Rules
| Website Activity | Points |
| :--- | :---: |
| Homepage Visit | `+5` |
| Product Page Visit | `+10` |
| Pricing Page Visit | `+20` |
| Brochure Download | `+15` |
| Contact Form Submission | `+30` |
| Repeated Website Visits | `+10` |

### Score Normalization & Classification
- **Maximum Score:** Normalized to a maximum of **`100`**.
- **Intent Bands:**
  - `0 – 39`: **Low Intent**
  - `40 – 69`: **Medium Intent**
  - `70 – 100`: **High Intent**

### Example (from Specification PDF)
If **ABC Jewellery** records:
- Homepage Visit (`+5`) + Product Page Visit (`+10`) + Pricing Page Visit (`+20`) + Brochure Download (`+15`) + Contact Form Submission (`+30`) = **`80` -> High Intent**.

### Duplicate Protection Requirement
- The backend scoring engine must guard against accidental duplicate event processing (e.g., double-clicks, page refresh spam, or duplicate submissions within a session/window). Exact deduplication rules will be finalized with the owner before Module 5 implementation.

---

## 17. Analytics Requirements

`Status: Not Started (Planned)`

### Required Dashboard KPIs (8 Metrics)
1. **Total Companies** — Total registered companies
2. **Total Contacts** — Total contacts
3. **Total Leads** — Total sales leads
4. **High Intent Accounts** — Companies classified as High Intent (`70–100`)
5. **Active Campaigns** — Currently active campaigns
6. **Converted Leads** — Successfully converted leads
7. **Conversion Rate** — Percentage of converted leads
8. **Revenue Pipeline** — Estimated value of open opportunities

### Required Charts (Minimum 6)
1. **Leads by Status**
2. **Companies by Industry**
3. **Monthly Lead Generation**
4. **Campaign Performance**
5. **High-Intent Companies**
6. **Sales Representative Performance**

### Implementation Rules
- All dashboard metrics and charts must come from real MongoDB data via **MongoDB aggregation pipelines**—never hardcoded.
- Metrics must update dynamically when underlying records change and respect role-based visibility.

---

## 18. AI Extension Possibilities (Optional)

`Status: Planned (Optional — Strictly Separate from Core Requirements)`

Per PDF Section 12, these features are **not mandatory** for core submission and will only be designed/implemented after core modules are complete and approved:
1. **AI-Powered Account Summary:** Generate a natural-language summary of a company's website activities and intent using an LLM.
2. **AI Sales Assistant:** Allow sales reps to ask questions like *"Which companies should I contact today?"* and receive prioritized recommendations.
3. **Natural Language Search:** Translate queries like *"Show me jewellery companies in Mumbai with high buying intent"* into structured database filters.
4. **Advanced Intent Scoring:** Enhance scoring using activity frequency, recency, company size, previous interactions, and lead conversion history.
5. **AI Campaign Generator:** Help Marketing Managers draft campaign descriptions and marketing copy.

---

## 19. Testing Strategy

`Status: Not Started (Planned)`

Per PDF Section 14, testing will include **Postman** API tests, backend unit/integration checks, and frontend error-handling checks covering all 12 mandatory test areas:
1. User registration with valid and invalid inputs.
2. User login with correct and incorrect credentials.
3. Rejection of unauthorized API requests (missing/invalid JWT).
4. Role-based permission enforcement across all 4 roles.
5. Company CRUD, search, filter, sort, and pagination.
6. Contact and lead management (including stages & assignments).
7. Website activity recording from the demonstration site.
8. Backend intent score calculation, `100` cap, and duplicate event protection.
9. Campaign creation, audience filtering, and analytics.
10. Dashboard KPIs and charts reflecting live MongoDB aggregations.
11. Task creation, status updates, overdue tracking, and completion.
12. Notification generation (`Socket.IO` real-time + MongoDB history) and frontend graceful handling of failed API requests.

---

## 20. Security Considerations

- Store passwords solely as `bcrypt` hashes.
- Keep `JWT_SECRET`, `MONGO_URI`, and any future AI API keys in `.env` (never committed to GitHub; provide `.env.example`).
- Enforce JWT authentication and RBAC in Express middleware on every private endpoint.
- Validate request bodies, query parameters, and MongoDB `ObjectId`s on the backend.
- Strip sensitive user fields (e.g., `password`) from all API responses and error logs.
- Use CORS and safe HTTP error responses without leaking internal stack traces.

---

## 21. Development Milestones

| Milestone | Scope & Expected Submissions (from PDF Section 13) | Status |
| :--- | :--- | :--- |
| **Task 01 (Foundation)** | Workspace rules (`agent.md`) & living documentation (`README.md`) | `Completed` |
| **Milestone 1: Requirement Analysis & UI Planning** | Problem understanding, application workflow, UI wireframes, database design, ER diagram | `Not Started` |
| **Milestone 2: Frontend Development** | React app setup, navigation & layouts, Dashboard UI, Company pages, forms & reusable components | `Not Started` |
| **Milestone 3: Backend Development** | Express server, MongoDB connection, Mongoose schemas, REST APIs, CRUD functionality | `Not Started` |
| **Milestone 4: Authentication & Authorization** | Registration & login, JWT, bcrypt password hashing, protected routes, RBAC | `Not Started` |
| **Milestone 5: Core Business Functionality** | Contact management, lead management, activity tracking, intent scoring, campaign management | `Not Started` |
| **Milestone 6: Advanced Functionality** | Analytics dashboard (aggregations & charts), task management, notifications, `Socket.IO` | `Not Started` |
| **Milestone 7: Testing & Deployment** | API testing (Postman), frontend testing, bug fixing, GitHub repo, deployed URL, final demo | `Not Started` |

---

## 22. Evaluation Criteria

Per PDF Section 16, evaluation focuses on actual implementation and deep understanding of database design, API architecture, business logic, and technical decisions:

| Evaluation Area | Weightage |
| :--- | :---: |
| Frontend UI and React Implementation | 15% |
| Backend Architecture and API Development | 20% |
| MongoDB Database Design | 15% |
| Authentication and Authorization | 10% |
| Core Business Logic | 15% |
| Analytics and Advanced Functionality | 10% |
| Testing and Error Handling | 5% |
| Code Quality and GitHub Repository | 5% |
| Project Demonstration and Explanation | 5% |
| **Total** | **100%** |

---

## 23. Deployment Plan

`Status: Not Started (Planned for Milestone 7)`

- **Code Hosting:** GitHub repository (`https://github.com/janvisanap123/MarketPulse-.git`) containing `frontend/`, `backend/`, `README.md`, `.env.example`, screenshots, Postman collection, and API documentation.
- **Database:** MongoDB Atlas (or configured cloud MongoDB cluster for deployment).
- **Application Hosting:** Frontend and backend hosting platforms to be selected with owner approval during Milestone 7.

---

## 24. Setup Instructions

`Status: Not Started`

No application code (`frontend/` or `backend/`), `package.json`, or `.env.example` exists yet because **Task 01** strictly covers project foundation and documentation only.

Once Milestone 2/3 scaffolding is approved and implemented, this section will document:
- Prerequisites (`Node.js`, `npm`, `MongoDB` / `MongoDB Atlas`)
- Environment variables (`.env.example` for backend and frontend)
- Dependency installation (`npm install`)
- Running backend, frontend, and tests locally

---

## 25. Project Progress Tracker

| Area / Module | Status | Notes |
| :--- | :--- | :--- |
| Task 01: `agent.md` & Living `README.md` | `Completed` | Verified in workspace root; all 27-page PDF specs documented |
| GitHub Remote Push (`origin/main`) | `Blocked` | Local commit `fa4e02c` exists; push blocked by environment network/DNS (`502` / `403`) |
| Milestone 1: ER Diagram, DB Schema Design & Wireframes | `Not Started` | Awaits owner approval & clarifications |
| Module 1: Authentication & User Management | `Not Started` | `Planned` |
| Module 2: Company & Account Management | `Not Started` | `Planned` |
| Module 3: Contact & Lead Management | `Not Started` | `Planned` |
| Module 4: Website Activity Tracking & Demo Site | `Not Started` | `Planned` |
| Module 5: Buying Intent Scoring Engine | `Not Started` | `Planned` |
| Module 6: Marketing Campaign Management | `Not Started` | `Planned` |
| Module 7: Analytics Dashboard | `Not Started` | `Planned` |
| Module 8: Task Management & Notifications (`Socket.IO`) | `Not Started` | `Planned` |
| Optional Section 12: AI Extensions | `Not Started` | Optional; deferred until core modules complete |
| Milestone 7: Postman Collection, Testing & Deployment | `Not Started` | `Planned` |

---

## 26. Technical Decisions Log

| Date | Decision | Status | Rationale / Owner Approval |
| :--- | :--- | :--- | :--- |
| 2026-12-03 | Initialize Git repository on `main` branch with remote `https://github.com/janvisanap123/MarketPulse-.git` | `Implemented` (Local) | Requested by project owner; push pending network access |
| 2026-12-04 | Adopt 9-step fragment workflow, Antigravity/ChatGPT/Owner role split, and living documentation in `agent.md` + `README.md` | `Implemented` | Requested in Task 01 and aligned with the 27-page PDF specification |
| Pending | Choose CSS framework (`Tailwind CSS` vs `Bootstrap`) | `Planned` | Awaiting owner decision before Milestone 2 |
| Pending | Choose HTTP client (`Axios` vs `Fetch API`) and chart library (`Recharts` vs `Chart.js`) | `Planned` | Awaiting owner decision before Milestone 2 |
| Pending | Choose MongoDB setup (`MongoDB Atlas` vs `Local MongoDB`) | `Planned` | Awaiting owner decision before Milestone 3 |

---

## 27. Change Log

| Date | Summary of Changes | Author / Task |
| :--- | :--- | :--- |
| 2026-12-03 | Initialized Git repository on `main`, created initial placeholder `README.md` (`fa4e02c`), and configured `origin` remote. | Project Setup |
| 2026-12-04 | Read complete 27-page MarketPulse specification PDF; created `agent.md` and replaced placeholder `README.md` with full living project documentation (28 sections). | Antigravity (Task 01) |

---

## 28. Known Issues and Pending Work

### Known Issues
1. **GitHub Push Blocked in Agent Environment:** Running `git push -u origin main` locally from this environment failed due to network/DNS restrictions (`403` inside sandbox; `502 dial tcp: lookup github.com: no such host` outside sandbox). The owner can push from a standard local terminal with internet/DNS access.

### Pending Work & Clarifications Needed Before Milestone 1/2
1. **Technology Choices:** Owner approval needed on `Tailwind CSS` vs `Bootstrap`, `Axios` vs `Fetch API`, `Recharts` vs `Chart.js`, and `MongoDB Atlas` vs `Local MongoDB`.
2. **Lead Estimated Value Field:** Clarify fields for `Leads` (including estimated deal value required by Dashboard's `Revenue Pipeline` KPI).
3. **Registration Role Policy:** Clarify whether public `/register` assigns a default role (e.g., `Sales Representative`) while `Admin` manages role upgrades, or allows role selection during educational demo testing.
4. **Duplicate Event Rule & Score Cap:** Confirm duplicate activity prevention criteria (e.g., cooldown/session uniqueness) and whether raw intent scores cap at `100`.
5. **Brochure & File Uploads (`Multer`):** Clarify whether brochure download uses a static sample PDF or Admin-uploaded files via `Multer`.
6. **Demo Website Placement:** Clarify whether the ERP demo website is hosted as public routes inside the React app (e.g., `/demo/*`) or a separate frontend folder.
7. **All Application Milestones (1–7):** No application code, schemas, packages, or tests have been created yet.
