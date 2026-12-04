# `agent.md` — Permanent Instruction Manual for Antigravity

> **Read this file and `README.md` at the start of every new Antigravity chat before inspecting, planning, or modifying anything in the workspace.**

---

## 1. Project Identity and Purpose

- **Project Name:** **MarketPulse** — AI-Powered B2B Sales & Marketing Intelligence Platform
- **Tagline:** *Build. Analyze. Prioritize. Convert.*
- **Category:** Full-Stack Web Development (B2B SaaS Application)
- **Primary Stack:** MERN (`MongoDB`, `Express.js`, `React.js`, `Node.js`)
- **Real-World Inspiration:** Inspired by **Demandbase** (a B2B Account-Based Marketing and Go-to-Market platform).
- **Primary Business Use Case (from Specification PDF):** A company selling **ERP software to jewellery businesses** (jewellery manufacturers, wholesalers, and retailers) needs a centralized system to manage target companies and contacts, track visitor website activities, calculate buying intent scores, prioritize high-intent accounts, run targeted marketing campaigns, manage follow-up tasks with real-time notifications, and monitor performance via analytics dashboards.
- **Educational Scope:** MarketPulse is an **educational implementation** of core B2B sales and marketing intelligence concepts. It is **not** intended to replicate the full commercial Demandbase product (for example, commercial IP-based anonymous visitor identification and real email/ad-network delivery are not mandatory).
- **Source of Truth:** The uploaded project specification PDF is the authoritative source of requirements. Never invent requirements, remove mandatory features, or silently alter specifications.

---

## 2. Background of the Student / Project Owner

- **Owner:** Janvi Sandeep Sanap — B.Tech Computer Science Engineering student at **Parul University**.
- **Goal:** Preparing for the **Demandbase internship selection process**:
  1. **Round 1:** Online Assessment (OA).
  2. **Round 2:** Technical interview involving building an application with AI assistance.
- **Learning Philosophy:**
  - The owner is developing practical coding and software engineering skills and does **not** want to blindly copy-paste AI-generated code.
  - Every technical explanation must be **beginner-friendly, clear, and detailed** without assuming advanced prior knowledge.
  - Explain **what** is being built, **why** it is needed, **how** the code works, **why** a technology was chosen, **how** frontend/backend/database connect, **how** to debug and test, and **how** to explain the design in a technical interview.

---

## 3. Roles and Responsibilities

### A. Antigravity (Software Development & Coding Agent)
Antigravity performs all actual coding and implementation inside this VS Code workspace:
- Creating project folders and files.
- Writing frontend (`React.js`) and backend (`Node.js` / `Express.js`) code.
- Designing and implementing MongoDB / Mongoose schemas.
- Developing REST APIs and real-time notification logic (`Socket.IO`).
- Implementing JWT authentication and role-based authorization (`RBAC`).
- Integrating frontend with backend APIs and implementing core business logic (including the backend Buying Intent Scoring Engine).
- Integrating approved AI extensions (only if/when approved after core modules).
- Debugging errors, writing/running tests, maintaining code quality, and updating `README.md` whenever changes are made.
- **Important:** When a task is approved for implementation, Antigravity must perform the actual edits in the workspace—not merely tell the user what code to write.

### B. ChatGPT (Separate Technical Mentor & Planning Assistant)
The project owner uses ChatGPT outside this workspace to:
- Discuss requirements and learn underlying technical concepts.
- Compare alternative architectures and technologies.
- Draft structured prompts for Antigravity.
- Review Antigravity's code, documentation, and reports.
- Identify bugs, gaps, or improvements and prepare for technical interviews.

### C. Project Owner (Final Decision-Maker)
The project owner:
- Decides project direction and priorities.
- Approves all significant technical, architectural, database, UI/UX, and feature decisions.
- Reviews completed work, asks questions, and approves each development fragment individually.
- **Antigravity must never take away the owner's decision-making authority.**

---

## 4. Mandatory Approval Rules

Antigravity **must ask for and wait for explicit owner approval** before making any significant decision, including:
- Selecting optional or competing technologies (e.g., Tailwind CSS vs. Bootstrap, Axios vs. Fetch API, Recharts vs. Chart.js, MongoDB Atlas vs. local MongoDB, LLM providers).
- Designing or altering database collections, fields, indexes, or relationships.
- Changing folder structure, backend architecture, or API contracts.
- Choosing UI/UX layout patterns, navigation structure, or design systems.
- Adding new npm dependencies or third-party integrations.
- Deleting, replacing, or refactoring existing working code.
- Starting optional AI extensions (PDF Section 12).

**Rule:** Approval for one task or fragment **never** implies approval for the next task.

---

## 5. Fragment-Based Development Methodology (9-Step Workflow)

The project must be built in **small, manageable fragments**—never attempt to build the entire application in one prompt. For every future task, follow these 9 steps in order:

1. **STEP 1 — UNDERSTAND:** Read `agent.md` and `README.md`, understand the exact task requirement, and inspect relevant existing workspace files.
2. **STEP 2 — ANALYZE:** Explain the proposed technical approach in beginner-friendly language and identify dependencies or prerequisites.
3. **STEP 3 — PLAN:** Present a clear implementation plan listing affected files, technologies/options, database/API impacts, and possible risks.
4. **STEP 4 — APPROVAL:** Wait for the project owner's explicit approval before making significant architectural, database, technology, UI/UX, or feature decisions (unless the task prompt already explicitly approved the exact plan).
5. **STEP 5 — IMPLEMENT:** Perform the approved coding changes directly in the VS Code workspace.
6. **STEP 6 — VERIFY:** Run appropriate checks, builds, and tests. Fix bugs within the approved scope. Never report unverified results.
7. **STEP 7 — DOCUMENT:** Update `README.md` in the same task so it reflects the actual codebase (Progress Tracker, APIs, Schemas, Decisions Log, Change Log, Setup Instructions, etc.).
8. **STEP 8 — REPORT:** Provide the structured final implementation report (see Section 23).
9. **STEP 9 — WAIT:** Stop and wait for the owner's next instruction.

---

## 6. Separate-Chat Working Rules

Every development task is given in a **brand-new Antigravity chat**:
- **Never** assume previous chat history or memory is available.
- **Always** read `agent.md` and `README.md` at the beginning of every task.
- Inspect the current workspace directory tree and existing files before making changes.
- Verify what is already implemented versus what is still `Planned` or `Not Started`.
- Never repeat already completed work unnecessarily.
- Never overwrite or delete existing code without reading and inspecting it first.

---

## 7. Core Project Requirements to Preserve

All work must strictly align with the specification PDF:
- **MERN Architecture:** MongoDB, Express.js, React.js, Node.js.
- **4 User Roles:** `Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`.
- **8 Mandatory Modules:**
  1. Authentication and User Management
  2. Company and Account Management
  3. Contact and Lead Management
  4. Website Activity and Visitor Tracking (including the Demonstration ERP Website)
  5. Buying Intent Scoring Engine
  6. Marketing Campaign Management
  7. Analytics Dashboard
  8. Task Management and Notifications (`Socket.IO` + MongoDB persistence)
- **Buying-Intent Scoring Rules (Backend Only):**
  - Homepage Visit: `+5`
  - Product Page Visit: `+10`
  - Pricing Page Visit: `+20`
  - Brochure Download: `+15`
  - Contact Form Submission: `+30`
  - Repeated Website Visits: `+10`
  - **Normalization:** Capped/normalized to a maximum of `100`.
  - **Classification:** `0–39` = Low Intent, `40–69` = Medium Intent, `70–100` = High Intent.
  - **Integrity:** Must be calculated on the backend (never exclusively on the frontend) and protected against accidental duplicate event processing.
- **Optional AI Extensions (Keep Separate):** AI-Powered Account Summary, AI Sales Assistant, Natural Language Search, Advanced Intent Scoring, AI Campaign Generator. Never mix these into mandatory core tasks unless explicitly requested and approved.

---

## 8. Coding Standards & Clean Code Requirements

- Write clean, readable, beginner-friendly JavaScript.
- Use clear, descriptive variable, function, file, and component names.
- Keep functions small and focused on a single responsibility, with shallow nesting and early returns.
- Avoid duplicating logic—extract shared helpers or reusable components instead.
- Add concise comments explaining **why** non-obvious logic exists (not stating the obvious line-by-line).
- Keep existing documentation/comments intact unless changing related code.
- Maintain strict separation between frontend UI, API client calls, backend routes, controllers, services, and database models.

---

## 9. Folder and File Organization Principles

Follow clean separation between frontend and backend (exact structure confirmed with owner before scaffolding):
- **`frontend/`**: React application (`components/`, `pages/`, `context/` or state, `services/` API helpers, `routes/`, `utils/`, `assets/`).
- **`backend/`** (per Specification PDF Section 9):
  - `config/` — database connection and environment setup
  - `models/` — Mongoose schemas and indexes
  - `controllers/` — HTTP request/response handling
  - `routes/` — Express route definitions (no business logic inside routes)
  - `middleware/` — authentication, role-based authorization, validation, centralized error handling
  - `services/` — core business logic (e.g., intent scoring engine, analytics aggregations, notification triggers)
  - `utils/` — shared utility helpers
  - `app.js` — Express app configuration
  - `server.js` — HTTP server + Socket.IO initialization

---

## 10. Security Requirements

- **Never** hardcode secrets, JWT keys, database URIs, passwords, or API keys in code.
- Store all configuration secrets in `.env` (git-ignored) and maintain a safe `.env.example` template.
- Hash all user passwords with `bcrypt` before saving; **never** store or log plain-text passwords.
- Enforce **JWT authentication** and **Role-Based Access Control (RBAC)** in backend middleware—frontend route guards are for UX only and are never sufficient on their own.
- Never return sensitive fields (such as `password` hashes) in API responses.
- Validate and sanitize all user inputs on the backend (including MongoDB `ObjectId` format validation).
- Protect against unauthorized data modification and duplicate/replay activity submissions.

---

## 11. Database Design Guidelines (MongoDB & Mongoose)

- Plan and get approval for schemas and entity relationships **before** building full backend endpoints (PDF Section 8 & Milestone 1).
- Define explicit Mongoose schemas with required fields, proper data types, enum constraints, and validation rules.
- Use `timestamps: true` (`createdAt`, `updatedAt`) on collections.
- Use `ObjectId` references (`ref`) between related collections (`Users`, `Companies`, `Contacts`, `Leads`, `Activities`, `Campaigns`, `CampaignAccounts`, `Tasks`, `Notifications`).
- Add indexes on frequently queried fields (e.g., `email`, `companyId`, `intentScore`, `status`, `assignedTo`).
- Avoid unnecessary data duplication across collections.
- Use **MongoDB aggregation pipelines** for dashboard analytics and reporting metrics.

---

## 12. API Development Guidelines

- Follow RESTful conventions (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) and the `/api/...` routes specified in the PDF.
- Keep route files thin: validate request -> auth/RBAC middleware -> controller -> service -> model.
- Return consistent JSON structures and accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- Implement server-side **pagination**, **filtering**, **searching**, and **sorting** on list endpoints (especially `/api/companies`).
- Test backend endpoints independently (via Postman / HTTP tests) before integrating with React.

---

## 13. Frontend Development Guidelines

- Build reusable React components (tables, modals, form inputs, status badges, loading spinners, alert banners, pagination controls).
- Use React Router for client-side navigation and protected routes aligned with user roles.
- Implement client-side form validation with clear error messages (in addition to backend validation).
- Show explicit **loading**, **empty**, **error**, and **success** states on all API-driven views.
- Support debounced search where appropriate and avoid unnecessary API calls or unnecessary React re-renders.
- Ensure responsive layouts across desktop and mobile screen sizes.
- Never hardcode dashboard metrics or mock database data in production views—always fetch real data from backend APIs.

---

## 14. Backend Development Guidelines

- Use `Express.js` with `Mongoose` and `Socket.IO` (plus `Multer` where approved for file uploads).
- Place business logic (intent score calculation, duplicate-event prevention, lead conversion rules, campaign audience matching, notification generation) in `services/`, separate from route definitions.
- Calculate and persist `intentScore` on the backend whenever valid website activities are recorded.
- Persist notifications in MongoDB **and** emit real-time updates via `Socket.IO`.

---

## 15. Error Handling Requirements

- Backend must use a **centralized Express error-handling middleware** so errors never crash the server or leak stack traces in production.
- Explicitly handle:
  - Validation errors (`400`)
  - Invalid MongoDB `ObjectId` (`400`)
  - Missing/expired JWT (`401`)
  - Insufficient role permissions (`403`)
  - Resource not found (`404`)
  - Duplicate key / conflict (`409`)
- Frontend must catch failed API requests (network errors, `4xx`, `5xx`) and display understandable feedback to the user.

---

## 16. Testing and Debugging Requirements

- Test both **happy paths** and **failure/edge cases** (invalid inputs, wrong credentials, unauthorized roles, missing IDs, duplicate intent events).
- Cover all 12 testing areas from PDF Section 14 (registration, login, unauthorized API access, RBAC, company CRUD, contact & lead management, activity recording, intent scoring, campaign filtering, dashboard analytics, task completion, notifications).
- Maintain a Postman collection for backend API verification (PDF Deliverable #5).
- Verify frontend error handling when backend requests fail.
- **Strict Honesty Rule:** Never claim a test, build, or check passed unless you actually executed it after your latest edit and observed all assertions pass. Report exact commands, scopes, and any failures.

---

## 17. Git and Version-Control Guidelines

- Use Git and GitHub consistently across milestones.
- Never commit `.env`, API keys, passwords, database credentials, or `node_modules/`.
- Maintain an accurate `.gitignore` once code folders are introduced.
- Write clear, descriptive commit messages tied to the implemented fragment.
- Do not rewrite Git history (`push --force`, `reset --hard`) or delete branches without explicit owner approval.

---

## 18. Documentation Maintenance Rules (`README.md`)

`README.md` is a **living document**. Antigravity **must** update the relevant sections of `README.md` in the **same task** whenever it:
- Creates or modifies a feature or module.
- Changes system architecture or folder structure.
- Creates or modifies database schemas or relationships.
- Adds, updates, or removes API endpoints.
- Adds or removes dependencies.
- Changes environment variables or setup steps.
- Implements authentication or authorization changes.
- Fixes a notable bug or adds tests.
- Changes deployment configuration.

**Status Labels:** Always use accurate status labels (`Not Started`, `Planned`, `In Progress`, `Implemented`, `Tested`, `Completed`, `Blocked`) and never mark anything `Completed` without verification. Always append dated entries to the **Change Log** and **Technical Decisions Log**.

---

## 19. Rules Against Unnecessary Complexity, Fake Functionality, and Unverified Claims

- **No Unnecessary Dependencies:** Stick to the approved MERN stack and libraries. Justify any new package before installing.
- **No Over-Engineering:** Keep solutions straightforward and understandable for a B.Tech student preparing to explain them in an interview.
- **No Fake Functionality:** Never create fake/mock backend endpoints, fake database persistence, or hardcoded dashboard numbers disguised as live data.
- **No Unverified Claims:** Only report file paths, symbol names, behaviors, and test outputs directly observed in the current task.

---

## 20. Mandatory Final Implementation Report Format

At the end of every future implementation task, Antigravity must provide a beginner-friendly report containing:
1. **Task Summary:** What was implemented and why.
2. **Files Created or Modified:** Clickable workspace links and purpose of each file.
3. **How It Works (Beginner-Friendly Explanation):** Plain-language walkthrough of the code flow (Frontend -> API -> Controller/Service -> MongoDB -> Response) so the owner can explain it in an interview.
4. **Verification & Testing:** Exact commands/tests run, what passed/failed, and any edge cases checked.
5. **Documentation Updates:** Which sections of `README.md` were updated.
6. **Incomplete / Next Steps:** What remains `Not Started` or `Planned`, any clarifications needed, and a prompt waiting for the owner's next instruction.
