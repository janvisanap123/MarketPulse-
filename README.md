# MarketPulse – AI-Powered B2B Sales & Marketing Intelligence Platform

> **Tagline:** *Build. Analyze. Prioritize. Convert.*  
> **Project Category:** Full-Stack Web Development (B2B SaaS Application)  
> **Technology Stack:** MERN (`MongoDB`, `Express.js`, `React.js`, `Node.js`)  
> **Inspired By:** Demandbase – Account-Based Marketing (ABM) and Go-to-Market (GTM) Platform  
> **Project Status:** `Implemented & Tested` (Milestones 1–6 completed & verified; Milestone 7 deployment configuration ready — awaiting live MongoDB Atlas URI & cloud deployment accounts)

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

`Status: Tested (Backend Automated Suite Verified; Live Browser/Atlas Integration Pending Credentials)`

Automated verification covers core scoring, authentication, RBAC across all 4 roles, CRUD, duplicate-event prevention, analytics aggregations, overdue tasks, notification privacy, and Socket.IO token parsing:
- **Backend Automated Tests (`backend/tests/`):** 10 test cases run via `npm test` (root) or `cd backend && npm test` (`node --test tests/*.test.js` with `supertest` + isolated in-memory Mongoose model stubs + live HTTP/Socket.IO server handshake checks). All 10 tests pass cleanly without an external database process.
- **Postman Collection:** [postman/MarketPulse_API.postman_collection.json](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/postman/MarketPulse_API.postman_collection.json) and [postman/MarketPulse_Local.postman_environment.json](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/postman/MarketPulse_Local.postman_environment.json).
- **Frontend Production Build:** Verified with `npm run build` (`vite build` + Tailwind CSS compilation).

---

## 20. Security Considerations

- Store passwords solely as `bcrypt` hashes (`select: false` + sanitized `toJSON` output).
- Keep `JWT_SECRET`, `MONGO_URI`, and admin seed credentials in git-ignored `.env` files (documented in [.env.example](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/.env.example)).
- Enforce JWT authentication (supporting HTTP-only `mp_token` cookie + double-submit `mp_csrf` CSRF protection AND `Authorization: Bearer <token>`) and RBAC in backend middleware (`protect` + `authorize(...)`) on every protected endpoint.
- Track `tokenVersion` on `User` so logout and password changes immediately revoke active JWTs.
- Validate request bodies, regex-escape search strings, and check MongoDB `ObjectId` parameters (`validateObjectId`) on the backend.
- Configure Helmet security headers, strict CORS allow-lists (`CLIENT_ORIGIN`), and rate limiting (`apiLimiter`, `authLimiter`, `trackingLimiter`).

---

## 21. Development Milestones

| Milestone | Scope & Expected Submissions (from PDF Section 13) | Status |
| :--- | :--- | :--- |
| **Milestone 1: Requirement Analysis & DB Planning** | Workflow analysis, 9 Mongoose schemas, compound indexes, folder scaffolding, documentation | `Completed` |
| **Milestone 2: Frontend Development** | React Vite app, Luxury Champagne Gold/Espresso Tailwind system, Landing Page, Dashboard, CRM & Demo ERP pages | `Completed` |
| **Milestone 3: Backend Development** | Express server, MongoDB connection, 9 models, thin routes, controllers, services, error middleware, Multer brochure | `Completed` |
| **Milestone 4: Authentication & Authorization** | Register/Login/Logout, bcrypt, JWT + cookie + CSRF, `tokenVersion` revocation, RBAC across all 4 roles | `Completed` |
| **Milestone 5: Core Business Functionality** | Contacts, Leads + stages/notes, AurumERP demo tracking, `+5/+10/+20/+15/+30/+10` scoring, dedup, cap `100`, Campaigns | `Completed` |
| **Milestone 6: Advanced Functionality** | Live MongoDB aggregation KPIs + 6 Recharts charts, Tasks with auto-Overdue detection, persistent Notifications + Socket.IO | `Completed` |
| **Milestone 7: Testing & Deployment** | Automated API tests, Postman collection, API/DB/Architecture docs, production build verified (cloud hosting pending user credentials) | `In Progress` |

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

`Status: Deployment-Ready Configurations Created (Live Hosting Not Yet Executed)`

- **Code Hosting:** GitHub repository containing `frontend/`, `backend/`, `postman/`, [.gitignore](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/.gitignore), [API_DOCUMENTATION.md](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/API_DOCUMENTATION.md), [DATABASE_DESIGN.md](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/DATABASE_DESIGN.md), [PROJECT_ARCHITECTURE.md](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/PROJECT_ARCHITECTURE.md), and `.env.example` templates.
- **Database (MongoDB Atlas):** Provision an M0 free cluster on MongoDB Atlas, create a database user, whitelist backend egress IPs (or `0.0.0.0/0`), and copy the connection string into backend `MONGO_URI`.
- **Backend Hosting (Render / Railway):**
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Required Environment Variables: `PORT=5000`, `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_ORIGIN=https://<your-frontend-domain>`
  - Health Check Path: `/api/health`
- **Frontend Hosting (Vercel / Netlify):**
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Required Environment Variables: `VITE_API_BASE_URL=https://<your-backend-domain>/api`, `VITE_SOCKET_URL=https://<your-backend-domain>`
  - SPA Routing configs included: [frontend/vercel.json](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/frontend/vercel.json) and [frontend/public/_redirects](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/frontend/public/_redirects).

---

## 24. Setup Instructions

`Status: Completed`

### Prerequisites
- Node.js (`v18+` or `v20+`) and `npm`
- MongoDB Atlas URI or local MongoDB Community Server

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with your MONGO_URI, strong JWT_SECRET, and ADMIN_PASSWORD
npm run seed:admin
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### 3. Run Verification Checks
```bash
# Backend automated test suite (runs without requiring live MongoDB)
cd backend
npm test

# Frontend production build check
cd ../frontend
npm run build
```

---

## 25. Project Progress Tracker

| Area / Module | Status | Notes |
| :--- | :--- | :--- |
| Documentation (`README.md`, `API_DOCUMENTATION.md`, `DATABASE_DESIGN.md`, `PROJECT_ARCHITECTURE.md`) | `Completed` | Updated to match all implemented routes, schemas & components |
| Module 1: Authentication & User Management | `Completed` | Register, login, logout (`tokenVersion`), profile, password change, `/users` RBAC |
| Module 2: Company & Account Management | `Completed` | Full CRUD, search, multi-filters, sort, pagination, soft-archive, Rep scoping |
| Module 3: Contact & Lead Management | `Completed` | Stakeholder contacts (`isPrimary`), 7-stage Leads, notes, follow-ups, conversion timestamps |
| Module 4: Website Activity Tracking & Demo Site | `Completed` | Standalone `/demo/*` AurumERP pages, visitor session bar, brochure upload/download via Multer |
| Module 5: Buying Intent Scoring Engine | `Completed` | Backend weights (`+5`..`+30`), session deduplication, `100` cap, `Low`/`Medium`/`High` tiers |
| Module 6: Marketing Campaign Management | `Completed` | Audience matching preview, `CampaignAccount` status pipeline (`targeted` -> `engaged` -> `converted`) |
| Module 7: Analytics Dashboard | `Completed` | MongoDB aggregation KPIs + 6 Recharts visualizations + Highlights feeds |
| Module 8: Task Management & Notifications (`Socket.IO`) | `Completed` | Overdue task detection, persistent notifications, real-time `notification:new` Socket.IO push |
| Optional Section 12: AI Extensions | `Not Started` | Deferred cleanly until core deployment and live user testing are done |
| Milestone 7: Postman Collection, Automated Tests & Cloud Deploy Prep | `Tested` | 9 backend test cases + Vite prod build pass; live cloud deployment requires user accounts |

---

## 26. Technical Decisions Log

| Date | Decision | Status | Rationale / Owner Approval |
| :--- | :--- | :--- | :--- |
| 2026-12-03 | Initialize Git repository on `main` branch | `Implemented` | Version control baseline established |
| 2026-12-09 | Use Tailwind CSS (`#FAF7F0` / `#C6A15B` / `#2D211B` Jewellery Luxury palette), Axios, Recharts, Vite (React JS) | `Completed` | Approved via Master Project Instruction UI/UX guidelines |
| 2026-12-09 | Enforce public registration role as `sales_representative` while Admins manage role assignments in `/users` | `Completed` | Prevents horizontal/vertical privilege escalation during public signup |
| 2026-12-09 | Support HTTP-only cookie (`mp_token`) + `mp_csrf` CSRF header AND `Authorization: Bearer` tokens | `Completed` | Protects browser sessions against XSS/CSRF while keeping Postman & tests seamless |
| 2026-12-09 | Host Demo ERP website under `/demo/*` using explicit visitor company selection + session IDs | `Completed` | Avoids faking IP-based deanonymization while showcasing real session deduplication |

---

## 27. Change Log

| Date | Summary of Changes | Author / Task |
| :--- | :--- | :--- |
| 2026-12-03 | Initialized Git repository on `main`. | Project Setup |
| 2026-12-04 | Established initial architecture and living documentation baseline. | Foundation |
| 2026-12-09 | Implemented full-stack MarketPulse MERN application (9 models, 10 API modules, Socket.IO, Luxury Champagne Gold Tailwind frontend, AurumERP `/demo/*` site, 9 automated tests, Postman collection & complete documentation). | Full Implementation |

---

## 28. Known Issues and Pending Work

### Remaining Steps for Live Cloud Demonstration
1. **MongoDB Atlas Connection String:** Provide a real `MONGO_URI` inside `backend/.env` and run `npm run seed:admin` before demonstrating against live persistent data.
2. **Cloud Hosting Deployment:** Deploy `backend/` (Render/Railway) and `frontend/` (Vercel/Netlify) once hosting credentials/accounts are connected.
3. **Interactive Browser Walkthrough with Live MongoDB:** Once `backend/.env` is connected to MongoDB Atlas, run both dev servers locally (`npm run dev`) to visually verify end-to-end flows in the browser.
4. **Screenshots:** Capture screenshots of Landing Page, Dashboard, Companies, Leads Pipeline, and AurumERP Demo site after live database seeding and add them to `README.md`.
