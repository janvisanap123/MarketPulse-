# MarketPulse Database Design (`9` Mongoose Collections)

MarketPulse uses **MongoDB** modeled cleanly across **9 collections** using **Mongoose** in `backend/models/`.

---

## Entity Relationship Overview

```text
Users 1 ───< Companies (assignedTo, createdBy)
Users 1 ───< Leads (assignedTo, createdBy)
Users 1 ───< Tasks (assignedTo, assignedBy)
Users 1 ───< Notifications (user)
Users 1 ───< Campaigns (createdBy)

Companies 1 ───< Contacts (company)
Companies 1 ───< Leads (company)
Companies 1 ───< Activities (company)
Companies 1 ───< CampaignAccounts (company)
Campaigns 1 ───< CampaignAccounts (campaign)
Contacts  1 ───< Leads (contact)
Leads     1 ───< Tasks (lead)
```

---

## Collection Specifications

### 1. `users` ([User.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/User.js))
- **Purpose:** Stores user credentials, RBAC roles, and session revocation state.
- **Key Fields:** `name`, `email` (unique, lowercase), `password` (bcrypt hashed, `select: false`), `role` (`admin`, `sales_manager`, `sales_representative`, `marketing_manager`), `phone`, `isActive`, `tokenVersion`, `lastLoginAt`.
- **Indexes:** `{ email: 1 }` (unique), `{ role: 1, isActive: 1 }`.

### 2. `companies` ([Company.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Company.js))
- **Purpose:** Prospective jewellery manufacturers, wholesalers, and showroom enterprises.
- **Key Fields:** `name`, `domain`, `industry`, `location`, `size` (`1-10`..`500+`), `annualRevenue`, `status` (`active`, `inactive`, `archived`), `intentScore` (`0–100`), `intentLevel` (`Low`, `Medium`, `High`), `lastActivityAt`, `assignedTo -> Users`, `createdBy -> Users`, `notes`.
- **Indexes:** text index on `{ name, domain, industry, location }`; compound indexes on `{ status: 1, intentScore: -1 }`, `{ assignedTo: 1, status: 1 }`, `{ industry: 1, location: 1, size: 1 }`.

### 3. `contacts` ([Contact.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Contact.js))
- **Purpose:** Key decision-makers associated with each jewellery company.
- **Key Fields:** `company -> Companies`, `firstName`, `lastName`, `email`, `phone`, `designation`, `isPrimary`, `createdBy -> Users`.
- **Indexes:** `{ company: 1, email: 1 }` (unique compound constraint), `{ company: 1, isPrimary: -1 }`.

### 4. `leads` ([Lead.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Lead.js))
- **Purpose:** Qualified B2B ERP sales opportunities tracked through pipeline stages.
- **Key Fields:** `title`, `company -> Companies`, `contact -> Contacts`, `assignedTo -> Users`, `stage` (`New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost`), `estimatedValue`, `source`, `followUpDate`, `convertedAt`, embedded `notes` (`text`, `createdBy -> Users`, `createdAt`), `createdBy -> Users`.
- **Indexes:** `{ assignedTo: 1, stage: 1 }`, `{ company: 1, stage: 1 }`, `{ stage: 1, createdAt: -1 }`.

### 5. `activities` ([Activity.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Activity.js))
- **Purpose:** Website visitor behavioural telemetry recorded from the AurumERP demo website.
- **Key Fields:** `company -> Companies`, `sessionId`, `eventType` (`homepage_visit`, `product_page_visit`, `pricing_page_visit`, `brochure_download`, `contact_form_submission`, `repeated_visit`), `pageUrl`, `scoreAwarded`, `metadata`.
- **Indexes:** `{ company: 1, createdAt: -1 }`, unique deduplication index `{ company: 1, sessionId: 1, eventType: 1 }`.

### 6. `campaigns` ([Campaign.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Campaign.js))
- **Purpose:** Account-based marketing campaigns targeting jewellery account segments.
- **Key Fields:** `name`, `description`, `channel`, `status` (`Draft`, `Active`, `Completed`), `targetAudience` (`industry`, `location`, `minIntentScore`, `intentLevel`), `budget`, `startDate`, `endDate`, `createdBy -> Users`.
- **Indexes:** `{ status: 1, createdAt: -1 }`, `{ createdBy: 1 }`.

### 7. `campaignaccounts` ([CampaignAccount.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/CampaignAccount.js))
- **Purpose:** Join table connecting `Campaigns` and `Companies` with per-account engagement state.
- **Key Fields:** `campaign -> Campaigns`, `company -> Companies`, `engagementStatus` (`targeted`, `engaged`, `converted`), `addedBy -> Users`, `engagedAt`.
- **Indexes:** unique `{ campaign: 1, company: 1 }`, `{ company: 1, engagementStatus: 1 }`.

### 8. `tasks` ([Task.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Task.js))
- **Purpose:** Follow-up reminders and overdue SLA tracking assigned to sales team members.
- **Key Fields:** `title`, `description`, `assignedTo -> Users`, `assignedBy -> Users`, `company -> Companies`, `lead -> Leads`, `dueDate`, `priority` (`Low`, `Medium`, `High`), `status` (`Pending`, `In Progress`, `Completed`, `Overdue`), `dueNotifiedAt`, `completedAt`.
- **Indexes:** `{ assignedTo: 1, status: 1, dueDate: 1 }`, `{ dueDate: 1, status: 1 }`.

### 9. `notifications` ([Notification.js](file:///c:/Users/JANVI/OneDrive/Desktop/project%20dem/backend/models/Notification.js))
- **Purpose:** Persistent real-time user alerts delivered via REST and Socket.IO.
- **Key Fields:** `user -> Users`, `type` (`high_intent_company`, `lead_assigned`, `lead_status_updated`, `task_assigned`, `task_due`, `contact_inquiry`), `title`, `message`, `relatedModel`, `relatedId`, `isRead`, `readAt`.
- **Indexes:** `{ user: 1, isRead: 1, createdAt: -1 }`.
