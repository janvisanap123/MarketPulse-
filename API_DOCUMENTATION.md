# MarketPulse REST API & Socket.IO Documentation

- **Base URL (Local):** `http://localhost:5000/api`
- **Authentication:**
  - Browser sessions receive an HTTP-only `mp_token` cookie and a double-submit `mp_csrf` cookie upon login/registration. State-changing browser requests include header `x-csrf-token`.
  - API clients and Postman can pass header `Authorization: Bearer <jwt_token>`.
- **Standard Error Payload:**
  ```json
  {
    "status": "fail",
    "message": "Human-readable error description"
  }
  ```

---

## 1. Health Check

### `GET /api/health`
- **Access:** Public
- **Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "service": "MarketPulse API",
    "environment": "development",
    "database": "connected",
    "timestamp": "2026-12-09T09:15:00.000Z"
  }
  ```

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new account (always assigned `sales_representative` role) |
| `POST` | `/api/auth/login` | Public | Authenticate with email & password, issuing JWT + cookies |
| `POST` | `/api/auth/logout` | Public / Auth | Revoke active token (`tokenVersion++`) and clear cookies |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user profile |
| `PATCH` | `/api/auth/profile` | Authenticated | Update own `name` and `phone` |
| `PATCH` | `/api/auth/change-password` | Authenticated | Verify `currentPassword`, set `newPassword`, rotate token |

---

## 3. Users & Role Management (`/api/users`)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | `admin`, `sales_manager` | List workspace users (Sales Managers see `sales_representative` accounts) |
| `POST` | `/api/users` | `admin` | Create a new user with any valid role |
| `PATCH` | `/api/users/:id` | `admin` | Update `role` or `isActive` status |

---

## 4. Companies (`/api/companies`)

| Method | Endpoint | Allowed Roles | Query Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/companies` | All authenticated (`sales_representative` scoped to `assignedTo`) | `page`, `limit`, `search`, `industry`, `location`, `size`, `status`, `intentLevel`, `minIntentScore`, `sortBy`, `sortOrder` |
| `GET` | `/api/companies/:id` | All authenticated (Rep scoped) | Returns company details, contacts, leads & recent 20 activities |
| `POST` | `/api/companies` | `admin`, `sales_manager` | Create a jewellery company record |
| `PATCH` | `/api/companies/:id` | `admin`, `sales_manager` | Update company fields or `assignedTo` |
| `DELETE` | `/api/companies/:id` | `admin`, `sales_manager` | Soft-archives by default; pass `?permanent=true` for cascading delete |

---

## 5. Contacts (`/api/contacts`)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/contacts` | All authenticated (Rep scoped to assigned companies) | Paginated contacts with `?company` and `?search` |
| `GET` | `/api/contacts/:id` | All authenticated (Rep scoped) | Fetch single contact |
| `POST` | `/api/contacts` | `admin`, `sales_manager`, `sales_representative` | Create stakeholder contact linked to a valid company |
| `PATCH` | `/api/contacts/:id` | `admin`, `sales_manager`, `sales_representative` | Update contact details & `isPrimary` flag |
| `DELETE` | `/api/contacts/:id` | `admin`, `sales_manager` | Delete contact |

---

## 6. Leads (`/api/leads`)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/leads` | `admin`, `sales_manager`, `sales_representative` | Paginated leads (`?stage`, `?search`, `?company`, `?assignedTo`) |
| `GET` | `/api/leads/:id` | `admin`, `sales_manager`, `sales_representative` | Detailed lead record with populated notes |
| `POST` | `/api/leads` | `admin`, `sales_manager`, `sales_representative` | Create lead & notify assignee if assigned |
| `PATCH` | `/api/leads/:id` | `admin`, `sales_manager`, `sales_representative` | Update stage, estimatedValue, followUpDate, or assignment |
| `POST` | `/api/leads/:id/notes` | `admin`, `sales_manager`, `sales_representative` | Append `{ text }` note |
| `DELETE` | `/api/leads/:id` | `admin`, `sales_manager` | Delete lead |

---

## 7. Activities, Intent Scoring & ERP Brochure (`/api/activities`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/activities/demo-companies` | Public | Safe summary list (`_id, name, domain, industry, location`) for Demo ERP visitor selector |
| `POST` | `/api/activities/track` | Public | Record `{ companyId, sessionId, eventType, pageUrl, metadata }`. Enforces session deduplication, caps intent score at `100`, emits High Intent (`>=70`) and Contact Inquiry notifications |
| `GET` | `/api/activities` | Authenticated | Recent activity feed (Rep scoped) |
| `GET` | `/api/activities/company/:companyId` | Authenticated | Company activity timeline (Rep scoped) |
| `GET` | `/api/activities/brochure` | Public | Downloads uploaded PDF brochure or default Jewellery ERP overview |
| `POST` | `/api/activities/brochure` | `admin`, `marketing_manager` | Multipart upload (`field: brochure`, PDF/TXT/PNG/JPEG max 5MB via Multer) |

### Event Weights
- `homepage_visit`: `+5`
- `product_page_visit`: `+10`
- `pricing_page_visit`: `+20`
- `brochure_download`: `+15`
- `contact_form_submission`: `+30`
- `repeated_visit`: `+10`

---

## 8. Campaigns (`/api/campaigns`)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/campaigns` | All authenticated | Paginated campaigns with `performance` counts (`?status`, `?search`) |
| `GET` | `/api/campaigns/audience/preview` | `admin`, `marketing_manager`, `sales_manager` | Preview active companies matching `?industry`, `?location`, `?intentLevel`, `?minIntentScore` |
| `GET` | `/api/campaigns/:id` | All authenticated | Campaign details, enrolled `CampaignAccount` rows & performance summary |
| `POST` | `/api/campaigns` | `admin`, `marketing_manager` | Create campaign |
| `PATCH` | `/api/campaigns/:id` | `admin`, `marketing_manager` | Update campaign fields |
| `DELETE` | `/api/campaigns/:id` | `admin`, `marketing_manager` | Delete campaign and associated `CampaignAccount` records |
| `POST` | `/api/campaigns/:id/accounts` | `admin`, `marketing_manager` | Associate `{ companyIds: [...] }` |
| `PATCH` | `/api/campaigns/:id/accounts/:accountId` | `admin`, `marketing_manager` | Update `{ engagementStatus }` (`targeted`, `engaged`, `converted`) |
| `DELETE` | `/api/campaigns/:id/accounts/:accountId` | `admin`, `marketing_manager` | Remove company from campaign |

---

## 9. Analytics (`/api/analytics`)

### `GET /api/analytics/dashboard`
- **Access:** Authenticated (data scoped automatically to `assignedTo` for `sales_representative`)
- **Returns:**
  - `metrics`: `totalCompanies`, `totalContacts`, `totalLeads`, `highIntentAccounts`, `activeCampaigns`, `openTasksCount`, `conversionRate`, `revenuePipeline`, `convertedRevenue`
  - `charts`: `intentDistribution`, `leadsByStage`, `activityTrend`, `industryBreakdown`, `campaignPerformance`, `salesRepPerformance`
  - `highlights`: `topIntentCompanies`, `recentActivities`

---

## 10. Tasks (`/api/tasks`)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | `admin`, `sales_manager`, `sales_representative` | Auto-marks past-due tasks `Overdue`, sends `task_due` notification, returns paginated tasks |
| `POST` | `/api/tasks` | `admin`, `sales_manager`, `sales_representative` | Create task & notify assignee |
| `PATCH` | `/api/tasks/:id` | `admin`, `sales_manager`, `sales_representative` | Update task status (`Pending`, `In Progress`, `Completed`, `Overdue`) or details |
| `DELETE` | `/api/tasks/:id` | `admin`, `sales_manager` | Delete task |

---

## 11. Notifications (`/api/notifications`) & Socket.IO

### REST Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Authenticated | Own paginated notifications (`?unreadOnly=true`) + `unreadCount` |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all own unread notifications read |
| `PATCH` | `/api/notifications/:id/read` | Authenticated (owner only) | Mark single notification read (`403` if owned by another user) |

### Socket.IO Protocol
- **Handshake Auth:** Reads `handshake.auth.token`, `Authorization: Bearer ...`, or `mp_token` cookie. Joins `user:<userId>` and `role:<role>`.
- **Emitted Server Events:**
  - `socket:connected` -> `{ userId, role }`
  - `notification:new` -> Saved `Notification` JSON payload (`_id`, `user`, `type`, `title`, `message`, `relatedModel`, `relatedId`, `isRead`, `createdAt`)
