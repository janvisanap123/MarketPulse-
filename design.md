# MarketPulse — Visual Design System & UI/UX Architecture (`design.md`)

> **Product:** MarketPulse — AI-Powered B2B Sales & Marketing Intelligence Platform  
> **Tagline:** *Build. Analyze. Prioritize. Convert.*  
> **Domain Inspiration:** Demandbase (Account-Based Marketing & Go-To-Market Intelligence)  
> **Target Stack Compatibility:** React.js · Vite · JavaScript · React Router · CSS3 / Tailwind CSS · Recharts  
> **Document Status:** Single Source of Truth for Frontend Implementation (Pre-Development Specification)

---

## Table of Contents

1. [Reference Inspection & Visual Direction](#1-reference-inspection--visual-direction)
2. [Brand Identity & Design Tokens](#2-brand-identity--design-tokens)
3. [Application Shell & Navigation Architecture](#3-application-shell--navigation-architecture)
4. [Page Specifications (13 Views)](#4-page-specifications-13-views)
5. [Dashboard Analytics & Chart Specifications](#5-dashboard-analytics--chart-specifications)
6. [Reusable Component Design System](#6-reusable-component-design-system)
7. [Interaction, Feedback & Responsive Design](#7-interaction-feedback--responsive-design)
8. [Accessibility Standards (WCAG 2.1 AA)](#8-accessibility-standards-wcag-21-aa)
9. [Centralized CSS Design Tokens (`tokens.css`)](#9-centralized-css-design-tokens-tokenscss)
10. [Frontend Styling Conventions & Tech Compatibility](#10-frontend-styling-conventions--tech-compatibility)

---

## 1. Reference Inspection & Visual Direction

### 1.1 Pinterest Reference Inspection Status

As instructed, an attempt was made to resolve and visually inspect the two provided Pinterest references before establishing the visual direction:

- **Reference 1:** `https://pin.it/469RBLOnA` — **Inaccessible.** Web search returned only the unresolved HTTP redirect without pin metadata or visual assets, and browser inspection could not connect to Chrome DevTools (`DevToolsActivePort` missing / Chrome remote debugging unavailable in this environment).
- **Reference 2:** `https://pin.it/5qQ52NDIr` — **Inaccessible.** Web search returned only the unresolved HTTP redirect without pin metadata or visual assets, and browser inspection could not connect to Chrome DevTools.

**Transparency Note:** Because neither pin could be opened or viewed, **no visual attributes from those links have been guessed or fabricated**. Instead, the design system below establishes an **original, modern enterprise B2B SaaS visual direction** purpose-built for MarketPulse's Account-Based Marketing (ABM), Buying Intent Scoring, and Jewellery ERP Sales Intelligence workflows.

### 1.2 Chosen Visual Direction: *"Precision Signal Intelligence"*

Enterprise B2B revenue teams spend hours daily scanning account tables, comparing buying intent scores, updating pipeline stages, and reviewing campaign conversions. A heavy, neon-dark dashboard fatigues the eye during long table-heavy workflows, while an overly playful consumer UI undermines analytical credibility.

MarketPulse therefore adopts a **Light-First, High-Clarity Enterprise Workspace** anchored by:

1. **Crisp Neutral Canvas (`#F8FAFC`) + Pure White Surfaces (`#FFFFFF`):** Keeps dense tables, multi-chart dashboards, and long activity timelines calm, legible, and print/demo-friendly.
2. **Anchored Dark-Slate Navigation Rail (`#0F172A`):** Provides strong spatial orientation (inspired by modern B2B GTM platforms like Demandbase) so the left sidebar feels stable and authoritative without darkening the analytical workspace.
3. **Deep Indigo-Cobalt Primary Brand (`#2563EB` / `#4F46E5` blend — `#2563EB` Primary Cobalt, `#4F46E5` Intelligence Indigo):** Distinguishes interactive actions from AI/Intent intelligence highlights.
4. **Signal-Driven Semantic Accents:** Buying intent (`Low`, `Medium`, `High`), lead pipeline stages (`New` through `Converted`/`Lost`), and task urgency (`Overdue`, `Pending`, `Completed`) use strictly calibrated, accessible color pairs (soft tinted background + crisp border + high-contrast text) so users spot high-intent accounts in under 1 second.
5. **Border-First Elevation:** Cards and tables rely on clean `1px` structural borders (`#E2E8F0`) paired with whisper-soft shadows rather than heavy drop shadows.

---

## 2. Brand Identity & Design Tokens

### 2.1 Brand Personality

| Attribute | Meaning in MarketPulse UI |
| :--- | :--- |
| **Analytical & Credible** | Tabular numerals (`tabular-nums`), clear units, unambiguous labels, zero decorative clutter. |
| **Action-Oriented** | High-intent accounts and overdue follow-ups immediately surface next actions (`Create Lead`, `Schedule Follow-up`). |
| **Calm & Breathable** | Generous `20px–24px` card padding, restrained color density, maximum 2–3 accent hues visible in any single viewport. |
| **Consistent & Predictable** | Every list page shares the same header, search/filter bar, table anatomy, and pagination footer. |

### 2.2 Colour Palette (Exact HEX Values)

#### A. Brand & Accent Colours

| Token Name | Role | HEX | Usage Guidelines |
| :--- | :--- | :--- | :--- |
| `--color-primary-600` | **Primary Brand** | `#2563EB` | Primary CTA buttons, active links, active focus borders, primary chart series. |
| `--color-primary-700` | Primary Hover | `#1D4ED8` | Hover state for primary buttons and interactive links. |
| `--color-primary-800` | Primary Active | `#1E40AF` | Pressed/active state for primary controls. |
| `--color-primary-100` | Primary Tint | `#DBEAFE` | Active filter pills, selected row highlight tint, subtle focus halos. |
| `--color-primary-50` | Primary Subtle | `#EFF6FF` | Light info callouts, subtle hover wash on interactive cards. |
| `--color-secondary-600` | **Secondary Brand (Intelligence Indigo)** | `#4F46E5` | Buying Intent Score accents, analytics highlights, secondary series in comparison charts. |
| `--color-secondary-700` | Secondary Hover | `#4338CA` | Hover state for secondary indigo actions/tags. |
| `--color-secondary-100` | Secondary Tint | `#E0E7FF` | Intent breakdown tags, campaign criteria chips. |
| `--color-accent-500` | **Accent (Signal Cyan-Teal)** | `#0891B2` | Real-time Socket.IO live pulse indicator, active campaign metrics, tertiary chart series. |
| `--color-accent-100` | Accent Tint | `#CFFAFE` | Live/syncing status badge background. |

#### B. Background & Surface Colours

| Token Name | Role | HEX | Usage Guidelines |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | App Background | `#F8FAFC` | Main scrollable content canvas behind cards and tables. |
| `--bg-surface` | Primary Card / Surface | `#FFFFFF` | Cards, data tables, modals, dropdown menus, auth form container. |
| `--bg-surface-subtle` | Muted Surface | `#F1F5F9` | Table header rows, input disabled backgrounds, secondary tab bar track, skeleton base. |
| `--bg-surface-hover` | Row / Item Hover | `#F8FAFC` | Subtle hover highlight on white table rows and list items. |
| `--bg-sidebar` | Left Sidebar Rail | `#0F172A` | Deep slate navigation sidebar background. |
| `--bg-sidebar-hover` | Sidebar Item Hover | `#1E293B` | Hover background for sidebar navigation links. |
| `--bg-sidebar-active` | Sidebar Active Item | `#1E3A8A` | Active navigation pill background inside sidebar (paired with `#FFFFFF` text and `#60A5FA` left indicator). |
| `--bg-topbar` | Top Navigation Bar | `#FFFFFF` | Sticky top header bar (`1px` bottom border `#E2E8F0`). |
| `--bg-overlay` | Modal Backdrop | `rgba(15, 23, 42, 0.55)` | Scrim behind modals and mobile navigation drawer (hex equivalent `#0F172A` at 55% opacity). |

#### C. Text & Border Colours

| Token Name | Role | HEX | Contrast / Usage |
| :--- | :--- | :--- | :--- |
| `--text-primary` | Primary Text | `#0F172A` | Page headings, KPI values, table primary cells, form labels (`15.8:1` on `#FFFFFF`). |
| `--text-secondary` | Secondary Text | `#475569` | Subtitles, table secondary cells, metadata, sidebar section labels on light surfaces (`7.5:1` on `#FFFFFF`). |
| `--text-muted` | Muted / Helper Text | `#64748B` | Placeholders, timestamps, helper text, axis labels (`4.75:1` on `#FFFFFF` — passes AA). |
| `--text-disabled` | Disabled Text | `#94A3B8` | Disabled button/input labels and inactive icons only. |
| `--text-inverse` | Inverse Text | `#FFFFFF` | Text on primary buttons and active sidebar items. |
| `--text-sidebar` | Sidebar Default Text | `#CBD5E1` | Inactive sidebar navigation links on `#0F172A`. |
| `--text-sidebar-muted` | Sidebar Group Title | `#94A3B8` | Uppercase group headers inside sidebar on `#0F172A`. |
| `--border-subtle` | Subtle Divider | `#E2E8F0` | Card borders, table row dividers, topbar bottom border. |
| `--border-default` | Input / Control Border | `#CBD5E1` | Form inputs, selects, secondary button outlines. |
| `--border-strong` | Hover / Active Border | `#94A3B8` | Hover state on form inputs and secondary buttons. |
| `--border-focus` | Focus Ring Color | `#2563EB` | `2px` keyboard focus outline across interactive controls. |

#### D. Semantic & Domain Status Colours

| Category | Status | Text HEX | Background HEX | Border HEX | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Success** | Positive / Converted / Completed | `#15803D` | `#DCFCE7` | `#86EFAC` | Toast success, `Converted` lead, `Completed` task/campaign, `Customer` company status. |
| **Warning** | Caution / Medium Intent / Pending | `#B45309` | `#FEF3C7` | `#FCD34D` | Toast warning, `Medium Intent (40–69)`, `Pending` task, `Proposal` / `Negotiation` alert. |
| **Error** | Danger / Overdue / High Alert | `#B91C1C` | `#FEE2E2` | `#FCA5A5` | Form validation errors, `Overdue` task, `Lost` lead, destructive confirm buttons. |
| **Info** | Neutral Notice / Active / Draft | `#1D4ED8` | `#DBEAFE` | `#93C5FD` | Info banners, `In Progress` task, `Contacted` / `Qualified` lead, `Active` campaign. |
| **Intent: High** | High Buying Intent (`70–100`) | `#047857` | `#D1FAE5` | `#6EE7B7` | High-intent company badge, score gauge fill `#10B981`, priority callout. |
| **Intent: Medium** | Medium Buying Intent (`40–69`) | `#B45309` | `#FEF3C7` | `#FCD34D` | Medium-intent company badge, score gauge fill `#F59E0B`. |
| **Intent: Low** | Low Buying Intent (`0–39`) | `#475569` | `#F1F5F9` | `#CBD5E1` | Low-intent company badge, score gauge fill `#94A3B8`. |
| **Neutral** | Inactive / Draft / Archived | `#475569` | `#F1F5F9` | `#CBD5E1` | `Draft` campaign, `Inactive` company/user, `New` lead neutral tag. |

#### E. Chart Series Palette (Ordered 6-Color Data Palette)

Designed for maximum visual distinction in Recharts and color-blind-friendly contrast:

1. **Series 1 (Primary Cobalt):** `#2563EB`
2. **Series 2 (Intelligence Indigo):** `#4F46E5`
3. **Series 3 (Emerald Signal):** `#10B981`
4. **Series 4 (Amber Warmth):** `#F59E0B`
5. **Series 5 (Cyan Pulse):** `#0891B2`
6. **Series 6 (Slate Muted / Lost / Other):** `#64748B`
7. **Alert / Lost Series (Rose Red):** `#EF4444` *(used specifically when plotting `Lost` leads or `Overdue` tasks)*

---

### 2.3 Typography & Font Hierarchy

#### Font Families
- **Primary UI & Display Font:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
  - Clean geometric-humanist sans-serif with exceptional legibility at `12px–14px` in tables and built-in `tabular-nums` support.
- **Monospace / Telemetry Font:** `'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, monospace`
  - Used sparingly for MongoDB IDs (if displayed), API/session identifiers in Activity Timeline metadata, and keyboard shortcut badges (`⌘K`, `/`).

#### Type Scale

| Token | Size | Line Height | Weight | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-3xl` | `30px` (`1.875rem`) | `36px` (`1.20`) | `700` (Bold) | `-0.025em` | Auth hero headline, major KPI hero figure. |
| `--text-2xl` | `24px` (`1.50rem`) | `32px` (`1.33`) | `700` (Bold) | `-0.02em` | Page titles (`Dashboard`, `Companies`, `ABC Jewellery`), KPI primary values (`24px–28px`). |
| `--text-xl` | `20px` (`1.25rem`) | `28px` (`1.40`) | `600` (SemiBold) | `-0.015em` | Modal titles, detail page section headers. |
| `--text-lg` | `18px` (`1.125rem`) | `26px` (`1.44`) | `600` (SemiBold) | `-0.01em` | Card titles, chart headers, drawer headers. |
| `--text-md` | `16px` (`1.00rem`) | `24px` (`1.50`) | `500` / `600` | `0em` | Lead/company subheaders, emphasized form section labels. |
| `--text-base` | `14px` (`0.875rem`) | `20px` (`1.43`) | `400` / `500` | `0em` | **Default body text**, table cell content, inputs, buttons, sidebar nav items. |
| `--text-sm` | `13px` (`0.8125rem`) | `18px` (`1.38`) | `400` / `500` | `0em` | Secondary descriptions, timestamps, breadcrumbs, filter labels. |
| `--text-xs` | `12px` (`0.75rem`) | `16px` (`1.33`) | `500` / `600` | `+0.02em` | Table column headers (uppercase `0.04em`), badges/pills, helper/error text, chart axis ticks. |

#### Numeric Formatting Rule
All KPI values, Intent Scores (`80 / 100`), conversion percentages (`24.5%`), annual revenues (`$15,000,000` or `₹1.50 Cr`), employee counts, and pagination counters **must apply** `font-variant-numeric: tabular-nums;` so columns align vertically and numbers do not jitter during live updates.

---

### 2.4 Spacing Scale (4px / 8px Grid)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-1` | `4px` (`0.25rem`) | Tight inline gap (icon + badge label, input label to asterisk). |
| `--space-2` | `8px` (`0.50rem`) | Small element gap (button icon-to-text, form label to input, badge spacing). |
| `--space-3` | `12px` (`0.75rem`) | Compact card internal spacing, table cell vertical padding, filter chip gap. |
| `--space-4` | `16px` (`1.00rem`) | Standard grid gap on mobile, form field vertical stack gap, table cell horizontal padding. |
| `--space-5` | `20px` (`1.25rem`) | Card padding (default), modal body padding. |
| `--space-6` | `24px` (`1.50rem`) | **Standard desktop grid gap**, main content canvas padding, section separation. |
| `--space-8` | `32px` (`2.00rem`) | Major page section separation (KPI strip to Charts grid). |
| `--space-10` | `40px` (`2.50rem`) | Auth page card padding, empty state vertical breathing room. |
| `--space-12` | `48px` (`3.00rem`) | Empty state hero icon container / vertical section padding. |

---

### 2.5 Border Radius

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--radius-sm` | `6px` | Checkboxes, small tags, compact table action buttons, tooltips. |
| `--radius-md` | `8px` | **Default interactive radius** — inputs, selects, buttons, sidebar nav items, dropdown items. |
| `--radius-lg` | `12px` | **Default container radius** — cards, data table wrapper, chart containers, toast notifications. |
| `--radius-xl` | `16px` | Modals, auth cards, featured detail hero cards. |
| `--radius-full` | `9999px` | Status badges/pills, user avatars, notification count dots, toggle switches. |

---

### 2.6 Shadows & Visual Elevation

MarketPulse uses a **flat, border-anchored hierarchy** (`1px solid #E2E8F0`) at rest, reserving shadows for elevated overlays and interactive lift:

| Token | CSS Value | Elevation Level | Usage |
| :--- | :--- | :--- | :--- |
| `--shadow-none` | `none` | Level 0 | Flat surfaces, nested sub-panels, table rows. |
| `--shadow-xs` | `0 1px 2px 0 rgba(15, 23, 42, 0.05)` | Level 1 (Resting Card) | KPI cards, standard content cards, inputs. |
| `--shadow-sm` | `0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px -1px rgba(15, 23, 42, 0.06)` | Level 2 (Card Hover) | Hover state on clickable cards (e.g., Kanban lead cards, campaign cards). |
| `--shadow-md` | `0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.05)` | Level 3 (Sticky / Popover) | Sticky topbar scroll shadow, Recharts custom tooltip. |
| `--shadow-lg` | `0 10px 15px -3px rgba(15, 23, 42, 0.10), 0 4px 6px -4px rgba(15, 23, 42, 0.05)` | Level 4 (Dropdowns & Toasts) | Select menus, notification popover, toast notifications. |
| `--shadow-xl` | `0 20px 25px -5px rgba(15, 23, 42, 0.14), 0 8px 10px -6px rgba(15, 23, 42, 0.06)` | Level 5 (Modals & Drawers) | Dialog modals, slide-over drawers, mobile sidebar drawer. |
| `--shadow-focus` | `0 0 0 3px rgba(37, 99, 235, 0.22)` | Focus Halo | Input, select, and button keyboard `:focus-visible` halo. |

---

### 2.7 Iconography Guidelines

- **Recommended Library:** `lucide-react` (clean, tree-shakeable, consistent `24×24` viewBox, crisp stroke icons).
- **Stroke Weight:** `1.75px` default for UI controls and navigation; `1.5px` for large (`32px–48px`) empty-state illustrations.
- **Standard Sizes:**
  - `14px` (`0.875rem`): Inline inside badges, breadcrumb chevrons, table sort arrows.
  - `16px` (`1.00rem`): Buttons, form input prefixes/suffixes, dropdown menu items.
  - `18px` (`1.125rem`): Sidebar navigation icons, topbar action icons.
  - `20px` (`1.25rem`): KPI card icon containers, notification bell, modal close button.
  - `32px–40px`: Empty-state icon badges inside a tinted `56px` circular container.
- **Alignment & Accessibility:** Always vertically center icons with adjacent text (`inline-flex items-center gap-2`). Decorative icons adjacent to text labels must carry `aria-hidden="true"`; icon-only buttons must carry explicit `aria-label`.

---

## 3. Application Shell & Navigation Architecture

### 3.1 Enterprise SaaS Shell (`MainLayout`)

Authenticated pages share a persistent, fixed-chrome application shell so the user never loses context when moving between accounts, leads, campaigns, and analytics.

```text
+-----------------------------------------------------------------------------------+
| LEFT SIDEBAR (256px / 72px) | TOP NAVBAR (height: 64px, sticky)                   |
|                             | [≡] Breadcrumbs        [Search /]  [Bell•] [User ▾] |
| [MP] MarketPulse            +-----------------------------------------------------+
|      B2B Intelligence       | MAIN CONTENT AREA (bg: #F8FAFC, max-w: 1440px)      |
|                             |                                                     |
| CORE                        |   Page Title                    [Secondary] [+ CTA] |
|  > Dashboard                |   Subtitle / Role context                           |
|    Companies                |                                                     |
|    Contacts                 |   +-----------------------------------------------+ |
|    Leads                    |   |  KPI Cards / Filter Bar / Data Table / Charts | |
|                             |   +-----------------------------------------------+ |
| ENGAGEMENT                  |                                                     |
|    Campaigns                |                                                     |
|    Tasks                    |                                                     |
|    Notifications        [3] |                                                     |
|                             |                                                     |
| ADMINISTRATION              |                                                     |
|    User Management          |                                                     |
|    Profile                  |                                                     |
|    Settings                 |                                                     |
|                             |                                                     |
| [↗ Demo ERP Website]        |                                                     |
| [◀ Collapse Sidebar]        |                                                     |
+-----------------------------+-----------------------------------------------------+
```

### 3.2 Shell Regions Breakdown

#### 1. Left Sidebar (`256px` Expanded / `72px` Collapsed)
- **Brand Header (`64px` height):** Compact MarketPulse geometric pulse-node mark + `MarketPulse` wordmark + subtle `ABM` pill. Clicking navigates to `/dashboard`.
- **Grouped Navigation (All 10 Future Sidebar Modules):**
  - **Group 1 — Core Intelligence:**
    1. **Dashboard** (`/dashboard`) — `LayoutDashboard` icon
    2. **Companies** (`/companies`) — `Building2` icon
    3. **Contacts** (`/contacts`) — `Users` icon
    4. **Leads** (`/leads`) — `Target` / `TrendingUp` icon
  - **Group 2 — Execution & Alerts:**
    5. **Campaigns** (`/campaigns`) — `Megaphone` icon
    6. **Tasks** (`/tasks`) — `CheckSquare` icon (optional live overdue count pill)
    7. **Notifications** (`/notifications`) — `Bell` icon (live unread badge)
  - **Group 3 — Account & Admin:**
    8. **User Management** (`/users`) — `ShieldCheck` icon *(visible only to `Admin`; optionally read-only team directory for `Sales Manager` if permitted)*
    9. **Profile** (`/profile`) — `UserCircle` icon
    10. **Settings** (`/settings`) — `Settings` icon
- **Sidebar Footer Utility:**
  - Quick external/new-tab link to the **Demonstration ERP Website** (`/demo`) so presenters and evaluators can test live visitor activity tracking seamlessly.
  - **Collapse Toggle:** Icon button to toggle between `256px` full mode and `72px` icon-only rail (persisted in `localStorage`; tooltips shown on hover when collapsed).

#### 2. Top Navigation Bar (`64px` height, sticky `top: 0`, `z-index: 30`)
- **Left Zone:**
  - Mobile/Tablet hamburger toggle (`< 1024px`, opens slide-over sidebar drawer).
  - **Breadcrumbs:** Dynamic path trail (e.g., `Companies / ABC Jewellery / Intent Breakdown`). Current page segment is `#0F172A` (`font-weight: 600`); parent links are `#64748B` clickable links with `/` or `ChevronRight` separators.
- **Right Zone:**
  - **Global Search Bar / Trigger (`240px–300px` on desktop, icon button on mobile):** Searches companies/contacts/leads quickly or routes to filtered `/companies?search=...` with `/` keyboard shortcut badge.
  - **Notifications Bell (`40×40px` icon button):**
    - Shows red/cobalt unread count badge (`#EF4444` when > 0, max `"9+"`).
    - Clicking opens a `360px` **Notification Popover** listing the 5 most recent alerts (with unread dot, message, relative time, `Mark all read`, and `"View all notifications"` link to `/notifications`).
    - Displays a subtle pulsing cyan dot (`#0891B2`) when `Socket.IO` is connected.
  - **User Profile Menu:**
    - Circular initials avatar (`34×34px`, e.g., `JS` on `#DBEAFE` with `#1D4ED8` text), user full name, and compact Role Pill (`Admin`, `Sales Manager`, `Sales Rep`, `Marketing Manager`).
    - Dropdown menu contains: `My Profile` (`/profile`), `Settings` (`/settings`), divider, and `Sign Out` (red `#B91C1C` text).

#### 3. Main Content Area
- Fluid width inside remaining viewport (`width: calc(100% - sidebarWidth)`), centered container up to `max-width: 1440px` (`margin: 0 auto`) so ultra-wide monitors stay readable.
- Padding: `24px` on desktop (`>= 1024px`), `20px` on tablet, `16px` on mobile.
- **Standard Page Header Bar:** Left side holds `Page Title` (`24px` Bold) + `1-line contextual subtitle` (`13px–14px` `#475569`); Right side holds aligned action buttons (maximum 1 Primary CTA button + 1 Secondary button).

### 3.3 Role-Based Sidebar Visibility Matrix

*(Frontend visibility mirrors backend RBAC rules for clean UX; backend middleware remains the security boundary.)*

| Sidebar Module | `Admin` | `Sales Manager` | `Sales Representative` | `Marketing Manager` |
| :--- | :---: | :---: | :---: | :---: |
| 1. Dashboard | Full Org | Team & Sales Scope | Assigned Scope | Marketing Scope |
| 2. Companies | Full CRUD | View & Assign | View Assigned | View & Target |
| 3. Contacts | Full CRUD | View & Manage | View / Create Assigned | View |
| 4. Leads | Full CRUD | View & Assign Team | Manage Assigned | Read-Only / Summary |
| 5. Campaigns | Full CRUD | View | View | Full CRUD |
| 6. Tasks | Full CRUD | View & Assign | Manage Own Tasks | View / Own Tasks |
| 7. Notifications | Own Alerts | Own Alerts | Own Alerts | Own Alerts |
| 8. User Management | Full CRUD | Read-Only Team *(optional)* | Hidden | Hidden |
| 9. Profile | Own Profile | Own Profile | Own Profile | Own Profile |
| 10. Settings | System + Prefs | Personal Prefs | Personal Prefs | Personal Prefs |

---

## 4. Page Specifications (13 Views)

> **Scope Note:** All descriptions below are **design specifications only** for future Milestone 2+ implementation. No React pages are implemented in this task.

### 4.1 Login (`/login`)
- **Layout (`PublicLayout`):** Two-column split on desktop (`45%` Brand Intelligence Panel in `#0F172A` with subtle cobalt radial glow + `55%` clean `#F8FAFC` form canvas); single centered card on tablet/mobile.
- **Left Brand Panel:** MarketPulse logo, tagline *"Build. Analyze. Prioritize. Convert."*, and 3 concise value bullets (Intent Scoring, Account Prioritization, Real-Time Alerts) with a subtle illustrative preview card (static CSS graphic, not fake live metrics).
- **Right Auth Card (`max-width: 440px`, `#FFFFFF`, `1px` `#E2E8F0` border, `--radius-xl`, `32px–40px` padding):**
  - Header: `"Sign in to MarketPulse"` + subtitle.
  - Fields: `Email Address` (text/email input) and `Password` (password input with eye-icon visibility toggle).
  - Top inline Error Alert Banner (`#FEE2E2`) when backend returns `401 Invalid credentials`.
  - Primary full-width submit button (`Sign In`, shows inline spinner + `"Signing in..."` while pending).
  - Footer links: `"Don't have an account? Register"` -> `/register`, and subtle link to `"Visit Demo ERP Website"` -> `/demo`.

### 4.2 Registration (`/register`)
- **Layout:** Shares the same `PublicLayout` split structure as Login for visual continuity.
- **Auth Card (`max-width: 460px`):**
  - Header: `"Create your MarketPulse account"`.
  - Fields: `Full Name`, `Work Email`, `Password` (with live inline requirement checklist: min 8 chars, letter + number), `Confirm Password`, and `Role` selector or informational badge *(depending on owner's final registration policy: either defaulting self-registrations to `Sales Representative` with a clear info note, or enabling educational role selection)*.
  - Client-side validation on blur + submit; duplicate email (`409`) maps directly to the Email field error message.
  - Primary CTA: `Create Account`. Footer link: `"Already have an account? Sign in"`.

### 4.3 Dashboard (`/dashboard`)
- **Purpose:** Executive and operational command center backed exclusively by live MongoDB aggregations (`GET /api/analytics/dashboard`).
- **Layout Structure (Top to Bottom):**
  1. **Page Header:** Title `"Analytics Dashboard"`, subtitle showing active role scope (e.g., `"Organization-wide intelligence"` or `"Your assigned pipeline"`), right action: `"Refresh Data"` secondary button + `"View High-Intent Companies"` primary link.
  2. **KPI Grid (8 Cards):** `4 columns × 2 rows` on desktop (`>= 1280px`), `2 columns × 4 rows` on tablet, `1 column` on mobile. *(See Section 5.1 for exact KPI card design.)*
  3. **Analytics Charts Grid (6 Charts):** 12-column responsive CSS Grid (`gap: 24px`). *(See Section 5.2 for exact chart layout and Recharts types.)*
  4. **Loading / Error States:** Displays matched 8-card + 6-chart skeleton placeholders while loading; displays a clean Retry Error Banner if the API request fails.

### 4.4 Companies (`/companies`)
- **Page Header:** Title `"Companies"`, subtitle `"Manage target B2B accounts and monitor buying intent."`, Primary CTA `"+ Add Company"`.
- **Intent Summary Filter Pills (Optional quick-toggle bar above table):** `All Accounts`, `High Intent (70–100)`, `Medium Intent (40–69)`, `Low Intent (0–39)`.
- **Toolbar Card (`#FFFFFF`, `16px` padding):**
  - Left: Debounced Search Input (`350ms` delay, placeholder `"Search by company name..."`).
  - Right: Filter dropdowns (`Industry`, `Location`, `Company Size`: Small/Medium/Large, `Status`: Prospect/Customer/Inactive) + `Sort By` dropdown (`Intent Score: High to Low`, `Annual Revenue: High to Low`, `Newest First`) + `Clear Filters` ghost button when active.
- **Data Table (Server-Paginated):**
  - Columns:
    1. `Company` (Company Name bold clickable link to `/companies/:id` + muted Website URL)
    2. `Industry & Location` (e.g., `Jewellery` · `Mumbai, India`)
    3. `Size` (`Small` / `Medium` / `Large` neutral chip)
    4. `Annual Revenue` (right-aligned tabular currency)
    5. `Intent Score` (numeric `0–100` + slim `6px` progress bar + semantic `High` / `Medium` / `Low` pill)
    6. `Status` (`Prospect`, `Customer`, `Inactive` badge)
    7. `Assigned To` (Rep name or `"Unassigned"`)
    8. `Actions` (`View`, `Edit`, `Archive/Delete` icon buttons or kebab menu, gated by role)
- **Pagination Footer:** `"Showing 1–10 of 42 companies"`, page size selector (`10 / 25 / 50`), page number buttons.
- **Create / Edit Company Modal:** Clean 2-column form modal with validation for all PDF company fields.

### 4.5 Company Details (`/companies/:id`)
- **Breadcrumb:** `Companies / ABC Jewellery`
- **Hero Account Summary Card (`#FFFFFF`, `24px` padding):**
  - Left: `48×48px` company monogram square (`#EFF6FF` / `#2563EB`), Company Name (`24px` Bold), clickable Website external link, Status pill, Industry · Location · Employee Count · Annual Revenue metadata strip, and Assigned Sales Rep chip.
  - Right: **Intent Score Radial/Progress Callout** (`80 / 100`, `High Intent` badge) + Action Buttons (`Edit Company`, `+ Add Contact`, `+ Create Lead`, `+ Add Task`).
- **Two-Column Detail Layout (`12-column grid`: `4 cols` Left + `8 cols` Right on desktop; stacked on tablet/mobile):**
  - **Left Column — Buying Intent Breakdown Card:**
    - Visual horizontal breakdown of the 6 tracked PDF scoring signals (`Homepage Visit +5`, `Product Page Visit +10`, `Pricing Page Visit +20`, `Brochure Download +15`, `Contact Form Submission +30`, `Repeated Visits +10`), total raw vs. normalized `100`-capped score explanation, and last activity timestamp.
  - **Right Column — Tabbed Workspace (`Contacts`, `Activity Timeline`, `Leads`, `Tasks`, `Campaigns`):**
    - `Activity Timeline` (default or prominent tab): Chronological vertical timeline with event icon badges, visited page (`/demo/pricing`), session ID (`JetBrains Mono`), points awarded (`+20`), and timestamp.
    - `Contacts`: Clean compact table/cards of contacts (`Rahul Sharma — CEO`) with quick `+ Add Contact` button.
    - `Leads`: Associated opportunities with stage pills and values.
    - `Tasks`: Linked follow-up tasks with quick complete checkbox.
    - `Campaigns`: Campaigns currently targeting this company.

### 4.6 Contacts (`/contacts`)
- **Page Header:** Title `"Contacts"`, subtitle `"People and decision-makers across target accounts."`, Primary CTA `"+ Add Contact"`.
- **Filter Toolbar:** Debounced Search (`Name, email, or designation`) + `Filter by Company` searchable dropdown.
- **Contacts Table:**
  - Columns: `Contact Name` (initials avatar + full name), `Designation` (e.g., `CEO`, `IT Manager`), `Company` (clickable link to `/companies/:id`), `Email` (mailto/copyable), `Phone`, `Added On`, `Actions` (`Edit`, `Delete`).
- **Add/Edit Contact Modal:** Fields `First Name`, `Last Name`, `Email`, `Phone`, `Designation`, `Company` (required select).

### 4.7 Leads (`/leads`)
- **Page Header:** Title `"Leads & Sales Pipeline"`, subtitle `"Track opportunities from initial enquiry through conversion."`, Right actions: **View Switcher** (`Table` | `Pipeline Board`) + Primary CTA `"+ Create Lead"`.
- **Filter Toolbar:** Search lead/company + `Stage` filter (`All`, `New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost`) + `Assigned To` filter.
- **View Mode 1 — Table View (Default on mobile/small screens):**
  - Columns: `Lead / Opportunity`, `Company & Contact`, `Stage` (interactive dropdown/pill for authorized users), `Estimated Value` (tabular currency), `Next Follow-up`, `Assigned Rep`, `Actions` (`View Details / Notes`, `Edit`, `Delete`).
- **View Mode 2 — Kanban Pipeline Board (Desktop):**
  - Horizontal scrollable 7-column board (`min-width: 260px` per column) representing `New` -> `Contacted` -> `Qualified` -> `Proposal` -> `Negotiation` -> `Converted` -> `Lost`.
  - Each column header shows Stage Name, Lead Count pill, and Summed Value.
  - Lead Card displays: Lead Title, Company Name + Intent Badge, Contact Name, Estimated Value, Follow-up Date, and Rep initials.
- **Lead Detail Slide-Over Drawer (`480px` width):**
  - Displays linked Company & Contact, Stage updater, Estimated Value, Next Follow-up Date, and **Notes Feed** with an `"Add Note"` textarea and submit button.

### 4.8 Campaigns (`/campaigns` & `/campaigns/:id`)
- **Campaigns List (`/campaigns`):**
  - **Page Header:** Title `"Marketing Campaigns"`, subtitle `"Target high-intent accounts and measure campaign conversions."`, Primary CTA `"+ Create Campaign"` *(visible to `Marketing Manager` & `Admin`)*.
  - **Status Tabs:** `All`, `Active`, `Draft`, `Completed`.
  - **Campaign Grid (`2 columns` on desktop, `1 column` on tablet/mobile) or Table:**
    - Each Campaign Card shows: Campaign Name, Status badge (`Active`/`Draft`/`Completed`), Date range (`Dec 10 – Jan 31`), Targeting Criteria Chips (`Industry: Jewellery`, `Location: India`, `Min Intent >= 60`, `Size: Medium, Large`), Mini 4-metric summary strip (`Targeted Companies`, `Contacts`, `Enquiries`, `Conversion Rate`), and `"View Campaign"` link.
  - **Create/Edit Campaign Modal:** Includes targeting criteria fields + live preview/selector of matching companies.
- **Campaign Details (`/campaigns/:id`):**
  - Header with campaign status, description, and targeting criteria pills.
  - 5-Card Performance Strip matching PDF analytics (`Targeted Companies`, `Contacts Targeted`, `Enquiries`, `Converted Leads`, `Conversion Rate %`).
  - Table of `CampaignAccounts` showing each associated company, its Intent Score, Engagement Status (`Targeted`, `Engaged`, `Enquired`, `Converted`), and conversion counts.

### 4.9 Tasks (`/tasks`)
- **Page Header:** Title `"Follow-Up Tasks"`, subtitle `"Stay on top of account follow-ups and due dates."`, Primary CTA `"+ Create Task"`.
- **Status Filter Tabs:** `All`, `Pending`, `In Progress`, `Overdue` (highlighted with subtle red count pill if > 0), `Completed`.
- **Toolbar:** Search task title + `Assigned To` filter (for Managers/Admin) + `Due Date` sort.
- **Task List / Table:**
  - Each row features: Quick-complete checkbox on left, Task Title (strikethrough muted when `Completed`), Linked Company / Lead clickable pills, Assignee name, Due Date (`Overdue` dates rendered in `#B91C1C` bold with warning icon), Status badge, and `Edit` / `Delete` actions.
- **Create/Edit Task Modal:** Title, Description, Due Date & Time, Status, Assign To user, Link to Company and/or Lead.

### 4.10 Notifications (`/notifications`)
- **Page Header:** Title `"Notifications"`, subtitle `"Real-time alerts from buying intent, leads, tasks, and campaigns."`, Secondary CTA `"Mark All as Read"`.
- **Filter Chips:** `All`, `Unread Only`, plus the 5 trigger categories: `High Intent`, `Lead Assigned`, `Task Due`, `Lead Status`, `Campaign Target`.
- **Notification Feed (`max-width: 900px` centered card stack):**
  - Unread items have `#EFF6FF` subtle tint + `3px` left `#2563EB` accent bar + blue unread dot.
  - Read items sit on `#FFFFFF` with standard `#E2E8F0` border.
  - Each item displays: Category Icon Badge, Bold Trigger Title + Message (e.g., *"ABC Jewellery reached High Intent (Score: 80)"*), Relative Timestamp (`2 mins ago` with exact date tooltip), `"View"` deep-link button, and `"Mark as read"` action.

### 4.11 User Management (`/users`)
- **Access Guard:** Strictly restricted to `Admin` (and optional read-only team directory for `Sales Manager` if approved). Unauthorized users see a clean centered `403 Access Restricted` state card with `"Return to Dashboard"` CTA.
- **Page Header:** Title `"User Management"`, subtitle `"Manage platform team members and role permissions."`, Primary CTA `"+ Create User"`.
- **Toolbar:** Search by name or email + `Role` filter (`All`, `Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`) + `Status` filter (`Active`, `Inactive`).
- **Users Table:**
  - Columns: `User` (Initials avatar + Name + Email), `Role` (distinct role badge), `Account Status` (`Active` green / `Inactive` neutral), `Created Date`, `Actions` (`Edit Role / Details`, `Deactivate / Activate`, `Delete` with safeguard against self-deletion).

### 4.12 Profile (`/profile`) & Settings (`/settings`)
- **Profile (`/profile`, `max-width: 960px`):**
  - **Top Summary Card:** `64×64px` Avatar Initials, Full Name, Email, Role Pill (read-only), Account Status (`Active`), and Member Since date.
  - **Two-Column Forms Below:**
    - **Left Card — Profile Details:** Editable `Full Name` and `Email` (with validation & `Save Changes` button + inline success banner).
    - **Right Card — Change Password:** `Current Password`, `New Password`, `Confirm New Password` (with visibility toggles, strength rules, and `Update Password` button).
- **Settings (`/settings`, `max-width: 960px`):**
  - Clean sectioned preference cards:
    1. **Notification Preferences:** Toggles for real-time toast alerts per notification category (UI preferences stored per session/user when supported).
    2. **Display & Density Preferences:** Sidebar default state (Expanded/Collapsed) and table page size default (`10` / `25` / `50`).
    3. **Platform Info (Admin only):** Environment/role overview and quick link to `User Management` and `Demo ERP Website`.

---

## 5. Dashboard Analytics & Chart Specifications

All 8 KPI cards and 6 charts **must render live MongoDB aggregation data** from `GET /api/analytics/dashboard`—never hardcoded numbers or static sample arrays.

### 5.1 Eight Required KPI Cards (`4 × 2` Responsive Grid)

Each KPI Card (`#FFFFFF`, `1px` `#E2E8F0` border, `--radius-lg`, `20px` padding, `min-height: 124px`) follows a strict 3-row anatomy:
1. **Top Row:** Uppercase/medium Metric Label (`13px`, `#475569`) on left + `36×36px` tinted Icon Container (`--radius-md`) on right.
2. **Middle Row:** Large tabular KPI Value (`28px`, Bold `700`, `#0F172A`, `tabular-nums`).
3. **Bottom Row:** Factual contextual sub-label (`12px`, `#64748B`) — **no fabricated "+12% vs last month" percentages** unless computed by a real backend comparison period.

| # | KPI Name | Icon (`lucide-react`) | Icon Tint | Value Format | Contextual Sub-Label / Click Target |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Total Companies** | `Building2` | `#EFF6FF` / `#2563EB` | Integer (`1,240`) | `"Registered B2B accounts"` -> `/companies` |
| 2 | **Total Contacts** | `Users` | `#E0E7FF` / `#4F46E5` | Integer (`3,480`) | `"Decision-makers & staff"` -> `/contacts` |
| 3 | **Total Leads** | `Target` | `#EFF6FF` / `#2563EB` | Integer (`412`) | `"Across all 7 pipeline stages"` -> `/leads` |
| 4 | **High Intent Accounts** | `Flame` / `Zap` | `#D1FAE5` / `#047857` | Integer (`68`) | `"Intent score 70–100"` -> `/companies?intent=high` |
| 5 | **Active Campaigns** | `Megaphone` | `#CFFAFE` / `#0891B2` | Integer (`6`) | `"Currently running"` -> `/campaigns?status=Active` |
| 6 | **Converted Leads** | `CheckCircle2` | `#DCFCE7` / `#15803D` | Integer (`94`) | `"Closed-won opportunities"` -> `/leads?status=Converted` |
| 7 | **Conversion Rate** | `Percent` | `#FEF3C7` / `#B45309` | Percentage (`22.8%`) | `"Converted / Total Leads"` |
| 8 | **Revenue Pipeline** | `IndianRupee` / `DollarSign` | `#E0E7FF` / `#4F46E5` | Compact Currency (`$2.45M` or `₹2.45 Cr`) | `"Open opportunities total"` *(full exact figure in tooltip)* |

### 5.2 Six Required Charts (Recharts Specifications)

**12-Column Responsive Chart Grid (`gap: 24px`):**

| Row | Left Slot | Right Slot |
| :--- | :--- | :--- |
| **Row 1** | **Chart 3: Monthly Lead Generation** (`7 cols`) | **Chart 1: Leads by Status** (`5 cols`) |
| **Row 2** | **Chart 2: Companies by Industry** (`5 cols`) | **Chart 4: Campaign Performance** (`7 cols`) |
| **Row 3** | **Chart 5: High-Intent Companies** (`6 cols`) | **Chart 6: Sales Representative Performance** (`6 cols`) |

*(On tablets `< 1024px`, all charts stack cleanly `1` or `2` per row; on mobile `< 768px`, all charts occupy full width `100%` with `280px` height.)*

#### Detailed Chart Specifications

1. **Leads by Status**
   - **Chart Type:** Horizontal Bar Chart (`Recharts <BarChart layout="vertical">`).
   - **Why:** 7 discrete stages (`New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost`) are far easier to read and compare as horizontal bars than a 7-slice pie chart.
   - **Styling:** `barSize={20}`, rounded right corners `radius={[0, 6, 6, 0]}`, stage-matched fills (`Converted` `#10B981`, `Lost` `#EF4444`, active pipeline stages `#2563EB` / `#4F46E5`).

2. **Companies by Industry**
   - **Chart Type:** Donut Chart (`Recharts <PieChart>` with `innerRadius={62}`, `outerRadius={92}`, `paddingAngle={3}`) + clean right-side ranked legend showing Industry, Count, and `%`.
   - **Styling:** Uses the ordered 6-color data palette; displays total companies centered inside the donut ring.

3. **Monthly Lead Generation**
   - **Chart Type:** Smooth Area Chart (`Recharts <AreaChart>` with `type="monotone"`).
   - **Styling:** Stroke `#2563EB` (`2.5px`), vertical linear gradient fill (`#2563EB` at `18%` opacity fading to `0%`), active dot (`r={5}` white border `#2563EB`), dashed horizontal gridlines `#E2E8F0`.

4. **Campaign Performance**
   - **Chart Type:** Grouped Vertical Bar Chart (`Recharts <BarChart>`).
   - **Series:** `Targeted Companies` (`#94A3B8` or `#4F46E5`), `Enquiries` (`#2563EB`), `Converted Leads` (`#10B981`) per Campaign Name on X-axis (angled/truncated cleanly with full name in tooltip).

5. **High-Intent Companies**
   - **Chart Type:** Ranked Horizontal Intent Bar Chart (`Recharts <BarChart layout="vertical">` with `domain={[0, 100]}` and reference line at `70`) OR interactive Top-5/Top-10 High-Intent Account Bar List.
   - **Styling:** Bars colored `#10B981` (`>= 70`) and `#F59E0B` (`40–69`), showing exact score label at bar tip and click-through to `/companies/:id`.

6. **Sales Representative Performance**
   - **Chart Type:** Grouped or Stacked Horizontal/Vertical Bar Chart (`Recharts <BarChart>`).
   - **Series:** `Total Assigned Leads` (`#2563EB`) vs. `Converted Leads` (`#10B981`) per Sales Representative, with Conversion Rate and Pipeline Value surfaced inside the shared `<ChartTooltip />`.

#### Shared Chart Rules (`ChartCard` Wrapper)
- Card padding `20px–24px`, height `340px–380px` (`<ResponsiveContainer width="100%" height={270}>`).
- Gridlines: `stroke="#E2E8F0"` `strokeDasharray="3 3"` (horizontal only for vertical bar/area charts).
- Axis ticks: `fill="#64748B"`, `fontSize={12}`, no heavy axis line (`axisLine={false}`, `tickLine={false}`).
- Custom Tooltip: `#0F172A` or `#FFFFFF` (`1px` `#E2E8F0` border, `--shadow-md`, `--radius-md`, `tabular-nums`).
- Empty Chart State: Centered `14px` `#64748B` message `"No data available for this metric yet"` inside the card body without breaking layout height.

---

## 6. Reusable Component Design System

All reusable components live conceptually in `src/components/common/`, `src/components/layout/`, `src/components/charts/`, and `src/components/domain/`.

### 6.1 Buttons (`Button`)
- **Variants:**
  - `primary`: `#2563EB` bg, `#FFFFFF` text, hover `#1D4ED8`, active `#1E40AF`.
  - `secondary`: `#FFFFFF` bg, `#0F172A` text, `1px` `#CBD5E1` border, hover `#F8FAFC` + `#94A3B8` border.
  - `ghost`: transparent bg, `#475569` text, hover `#F1F5F9` + `#0F172A` text.
  - `danger`: `#DC2626` bg (`#B91C1C` hover), `#FFFFFF` text — reserved for irreversible delete/deactivate actions.
  - `danger-outline`: `#FFFFFF` bg, `#B91C1C` text, `1px` `#FCA5A5` border, hover `#FEE2E2`.
- **Sizes:** `sm` (`height: 32px`, `padding: 0 12px`, `13px`), `md` (`height: 38px`, `padding: 0 16px`, `14px` — default), `lg` (`height: 44px`, `padding: 0 20px`, `14px` — auth CTAs).
- **States:** `disabled` (`opacity: 0.55`, `cursor: not-allowed`), `loading` (replaces/prepends `16px` spinner, preserves width, sets `disabled`), `:focus-visible` (`--shadow-focus`).
- **Rule:** Maximum **one** `primary` button per page header or modal footer.

### 6.2 Input Fields (`Input`, `Textarea`, `Select`)
- **Dimensions:** `height: 40px` (`--radius-md`), horizontal padding `12px`, `14px` text (`#0F172A`), placeholder `#64748B`.
- **States:**
  - Default: `1px solid #CBD5E1`, `#FFFFFF` bg.
  - Hover: `1px solid #94A3B8`.
  - Focus: `1px solid #2563EB` + `--shadow-focus`.
  - Error: `1px solid #DC2626` + `0 0 0 3px rgba(220, 38, 38, 0.16)`, accompanied by `12px` `#B91C1C` inline error message below (`aria-invalid="true"`, `aria-describedby`).
  - Disabled / Read-only: `#F1F5F9` bg, `#64748B` text, `cursor: not-allowed`.
- **Password Input:** Includes right-aligned `Eye` / `EyeOff` toggle button (`aria-label="Show password"`).

### 6.3 Forms (`FormField`, `FormSection`)
- **Label:** `13px–14px` Medium (`500`), `#0F172A`, `6px` bottom margin. Required fields show a `#DC2626` `*` with `aria-hidden="true"` and HTML `required`.
- **Layout:** Vertical stack (`16px` gap) in narrow modals/auth cards; 2-column CSS Grid (`gap: 16px`) for wide entity forms (Company, Campaign) collapsing to 1 column below `640px`.
- **Submission Rule:** Disable submit button while request is in-flight (`isSubmitting`), preserve user input if an error occurs, and show a top-of-form Error Alert for non-field server errors (`400`/`500`).

### 6.4 Cards (`Card`, `StatCard`, `ChartCard`)
- **Base Card:** `#FFFFFF` background, `1px solid #E2E8F0`, `--radius-lg` (`12px`), `--shadow-xs`, `20px` padding.
- **Header Slot (optional):** Bottom `1px solid #E2E8F0` divider, Title (`16px–18px` SemiBold) on left, action/filter control on right.
- **Interactive Card (Kanban / Campaign):** Hover transitions border to `#CBD5E1` and elevation to `--shadow-sm`.

### 6.5 Tables (`DataTable`)
- **Wrapper:** `#FFFFFF` surface, `1px solid #E2E8F0`, `--radius-lg`, `overflow-x: auto` for narrow viewports.
- **Header Row:** `#F8FAFC` or `#F1F5F9` fill, `12px` SemiBold uppercase (`letter-spacing: 0.04em`), `#475569` text, `12px 16px` padding. Sortable columns show `ArrowUpDown` (`#94A3B8`) or active directional arrow (`#2563EB`).
- **Body Rows:** `52px–56px` min height, `1px solid #E2E8F0` bottom hairline, `#FFFFFF` resting, `#F8FAFC` hover.
- **Loading & Empty States:** Show 5–8 pulsing skeleton rows (`#F1F5F9`) during initial fetch; show centered Empty State component inside table body if `rows.length === 0`.

### 6.6 Dropdowns & Menus (`Select`, `ActionMenu`, `MultiFilter`)
- **Menu Container:** `#FFFFFF`, `1px solid #E2E8F0`, `--radius-md` (`8px`), `--shadow-lg`, `4px` internal padding, `z-index: 40`.
- **Options:** `36px` height, `8px 12px` padding, `--radius-sm`, `#F1F5F9` hover, `#EFF6FF` + `#1D4ED8` checkmark for selected item.
- **Keyboard Support:** Arrow Up/Down navigation, Enter to select, Escape to close.

### 6.7 Search (`SearchInput`)
- Left `Search` icon (`16px`, `#64748B`), debounced `onChange` (`350ms–400ms`), right-aligned `X` clear button when non-empty, subtle `14px` inline spinner when `isSearching` is true.
- Global navbar search displays `/` shortcut keycap (`JetBrains Mono`, `11px`, `#F1F5F9` pill) when unfocused.

### 6.8 Pagination (`Pagination`)
- Positioned in a `16px 20px` footer bar attached to the bottom of `DataTable` (`border-top: 1px solid #E2E8F0`).
- Left: `"Showing 1–10 of 84 results"` (`13px`, `#475569`, `tabular-nums`) + optional `"Rows per page"` select (`10`, `25`, `50`).
- Right: `Previous` button, max 5 visible numeric page buttons with `...` ellipsis, `Next` button. Active page uses `#2563EB` fill + `#FFFFFF` text.

### 6.9 Status Badges (`StatusBadge`, `IntentBadge`, `LeadStageBadge`)
- **Geometry:** Inline-flex pill (`--radius-full`), `height: 24px`, `padding: 0 10px`, `12px` Medium (`500`–`600`), `1px solid` semantic border, optional `6px` status dot.
- **Domain Mappings:**
  - **Intent Tier:** `High Intent` (`#047857` on `#D1FAE5`), `Medium Intent` (`#B45309` on `#FEF3C7`), `Low Intent` (`#475569` on `#F1F5F9`).
  - **Lead Stages (7):** `New` (Neutral Slate), `Contacted` (Info Blue), `Qualified` (Indigo `#4338CA` on `#E0E7FF`), `Proposal` (Cyan `#0E7490` on `#CFFAFE`), `Negotiation` (Amber `#B45309` on `#FEF3C7`), `Converted` (Success Green `#15803D` on `#DCFCE7`), `Lost` (Error Red `#B91C1C` on `#FEE2E2`).
  - **Task Status (4):** `Pending` (Amber), `In Progress` (Blue), `Completed` (Green), `Overdue` (Red).
  - **Campaign Status (3):** `Draft` (Neutral Slate), `Active` (Green/Cyan), `Completed` (Indigo).
  - **User Roles (4):** `Admin` (`#6D28D9` on `#EDE9FE`), `Sales Manager` (`#1D4ED8` on `#DBEAFE`), `Sales Representative` (`#0E7490` on `#CFFAFE`), `Marketing Manager` (`#047857` on `#D1FAE5`).

### 6.10 Modals & Drawers (`Modal`, `ConfirmDialog`, `Drawer`)
- **Modal Sizes:** `sm` (`420px` — confirm dialogs), `md` (`560px` — standard forms), `lg` (`760px` — campaign targeting / multi-section forms).
- **Anatomy:** Backdrop (`--bg-overlay`), Surface (`#FFFFFF`, `--radius-xl`, `--shadow-xl`), Header (`20px` title + close `X` button), Scrollable Body (`max-height: 70vh`), Sticky Footer (`border-top: 1px solid #E2E8F0`, right-aligned Cancel + Primary/Danger CTA).
- **Behavior:** Traps keyboard focus, closes on `Escape` or backdrop click (unless form is submitting), restores focus to trigger element on close.

### 6.11 Toast Notifications (`ToastContainer`)
- **Position:** Top-right (`top: 20px`, `right: 20px`, `z-index: 60`), max 3–4 stacked toasts (`gap: 10px`), `width: 360px` (`calc(100vw - 32px)` on mobile).
- **Anatomy:** `#FFFFFF` surface, `4px` left colored accent stripe, semantic icon, concise title + 1-line description, close button.
- **Auto-dismiss:** `4500ms` (paused on hover); real-time `Socket.IO` alerts use `Info` or `Intent` styling with an optional `"View"` action link.

### 6.12 Navigation Items (`SidebarItem`, `Breadcrumb`, `Tabs`)
- **Sidebar Item:** `height: 40px`, `padding: 0 12px`, `--radius-md`, `14px` Medium. Inactive `#CBD5E1`; hover `#1E293B` + `#FFFFFF`; active `#1E3A8A` + `#FFFFFF` + `3px` left `#60A5FA` bar (`aria-current="page"`).
- **Underline Tabs (Company Details, Campaigns, Tasks):** `40px` height, `2px` bottom `#2563EB` active bar, `#0F172A` SemiBold active label, `#64748B` inactive label.

---

## 7. Interaction, Feedback & Responsive Design

### 7.1 Interactive States

| State | Rule |
| :--- | :--- |
| **Hover** | Subtle background shift (`150ms ease`), border darkening on inputs/cards, underline on text links. |
| **Focus (`:focus-visible`)** | Consistent `2px solid #2563EB` outline with `2px` offset OR `--shadow-focus` halo. **Never remove** `outline` without a visible replacement. |
| **Active Navigation** | High-contrast `#1E3A8A` pill + left indicator in sidebar + `aria-current="page"`. |
| **Loading States** | **Skeleton loaders** matching exact card/table/chart geometry for initial page fetches; inline button spinners for form submissions; small input spinner for debounced searches. |
| **Empty States** | Differentiate **First-Run Empty** (*"No companies added yet"* + `"+ Add Company"` CTA) from **Filtered Empty** (*"No companies match your filters"* + `"Clear Filters"` CTA). |
| **Error Feedback** | API/network failures render a dismissible or retryable `ErrorBanner` (`#FEE2E2` + `"Retry"` button) so views never fail silently or show blank white screens. |
| **Success Feedback** | Non-blocking Toast notification after Create/Update/Delete/Convert actions; inline green confirmation banner on Profile/Password update. |

### 7.2 Form Validation Rules
1. Validate required fields, email format, URL format, numeric bounds (`intentScore` / `annualRevenue >= 0`), and date order (`endDate >= startDate`) **on blur and on submit** before calling the API.
2. Focus the first invalid field on failed form submission.
3. Map backend `400` / `409` validation errors cleanly to matching field names (or top form alert if general).

### 7.3 Responsive Layout Breakpoints

| Breakpoint | Width Range | Sidebar Behavior | Grid & Table Behavior |
| :--- | :--- | :--- | :--- |
| **Desktop Wide** | `>= 1280px` | Persistent `256px` (or `72px` collapsed) | 4-col KPI grid, 12-col chart grid, full multi-column tables, Kanban board 7 cols. |
| **Laptop / Small Desktop** | `1024px – 1279px` | Persistent `256px` (defaults to `72px` if preferred) | 4-col KPI grid (compact), 2-col charts, horizontal scroll inside `DataTable` wrapper if needed. |
| **Tablet** | `768px – 1023px` | Hidden off-canvas; opened via topbar hamburger as `256px` overlay drawer | 2-col KPI grid, 1-col or 2-col charts, 2-col detail splits stack vertically. |
| **Mobile** | `< 768px` | Overlay drawer (`256px` width) | 1-col KPI stack, 1-col charts, stacked page header + full-width CTA, table horizontal scroll or stacked card rows, Leads defaults to List view. |

---

## 8. Accessibility Standards (WCAG 2.1 AA)

1. **Color Contrast:** All primary/secondary/muted body text meets `>= 4.5:1` contrast against its surface (`#0F172A`, `#475569`, `#64748B` on `#FFFFFF`/`#F8FAFC`). Large text and UI borders/icons meet `>= 3:1`.
2. **Never Color-Only:** Every status, intent level, and validation error pairs color with **explicit text labels and/or icons** (e.g., `High Intent (80)` + badge, `Overdue` + warning icon).
3. **Keyboard Navigation:**
   - Include a visually hidden `"Skip to main content"` link at top of `MainLayout` visible on `:focus`.
   - Full `Tab` / `Shift+Tab` traversal across sidebar, topbar, filters, table actions, and pagination.
   - `Escape` closes open modals, slide-over drawers, notification popovers, and select menus.
   - `/` focuses search when not typing in an input.
4. **ARIA Semantics:**
   - Semantic landmarks: `<aside aria-label="Primary Navigation">`, `<header>`, `<main id="main-content">`, `<nav aria-label="Breadcrumb">`.
   - `aria-live="polite"` on toast container and notification badge updates; `role="alert"` on error banners.
   - Proper `<th scope="col">` and `aria-sort="ascending|descending|none"` on sortable table headers.
5. **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` by disabling skeleton pulse animations and non-essential transitions.

---

## 9. Centralized CSS Design Tokens (`tokens.css`)

Place this file at `frontend/src/styles/tokens.css` (or `src/assets/tokens.css`) and import it once in `src/main.jsx` before component styles or Tailwind utilities.

```css
/* ==========================================================================
   MarketPulse Design System Tokens
   Single Source of Truth for Colors, Typography, Spacing, Elevation & Layout
   ========================================================================== */

:root {
  /* ------------------------------------------------------------------------
     1. Brand & Accent Palette
     ------------------------------------------------------------------------ */
  --color-primary-50: #eff6ff;
  --color-primary-100: #dbeafe;
  --color-primary-200: #bfdbfe;
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;
  --color-primary-800: #1e40af;

  --color-secondary-50: #eef2ff;
  --color-secondary-100: #e0e7ff;
  --color-secondary-600: #4f46e5;
  --color-secondary-700: #4338ca;

  --color-accent-100: #cffafe;
  --color-accent-500: #0891b2;
  --color-accent-700: #0e7490;

  /* ------------------------------------------------------------------------
     2. Background & Surface Palette
     ------------------------------------------------------------------------ */
  --bg-canvas: #f8fafc;
  --bg-surface: #ffffff;
  --bg-surface-subtle: #f1f5f9;
  --bg-surface-hover: #f8fafc;

  --bg-sidebar: #0f172a;
  --bg-sidebar-hover: #1e293b;
  --bg-sidebar-active: #1e3a8a;
  --bg-topbar: #ffffff;
  --bg-overlay: rgba(15, 23, 42, 0.55);

  /* ------------------------------------------------------------------------
     3. Text & Border Palette
     ------------------------------------------------------------------------ */
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #64748b;
  --text-disabled: #94a3b8;
  --text-inverse: #ffffff;
  --text-sidebar: #cbd5e1;
  --text-sidebar-muted: #94a3b8;

  --border-subtle: #e2e8f0;
  --border-default: #cbd5e1;
  --border-strong: #94a3b8;
  --border-focus: #2563eb;

  /* ------------------------------------------------------------------------
     4. Semantic & Domain Status Palette
     ------------------------------------------------------------------------ */
  --status-success-text: #15803d;
  --status-success-bg: #dcfce7;
  --status-success-border: #86efac;

  --status-warning-text: #b45309;
  --status-warning-bg: #fef3c7;
  --status-warning-border: #fcd34d;

  --status-error-text: #b91c1c;
  --status-error-bg: #fee2e2;
  --status-error-border: #fca5a5;
  --color-danger-600: #dc2626;
  --color-danger-700: #b91c1c;

  --status-info-text: #1d4ed8;
  --status-info-bg: #dbeafe;
  --status-info-border: #93c5fd;

  --intent-high-text: #047857;
  --intent-high-bg: #d1fae5;
  --intent-high-border: #6ee7b7;
  --intent-high-bar: #10b981;

  --intent-medium-text: #b45309;
  --intent-medium-bg: #fef3c7;
  --intent-medium-border: #fcd34d;
  --intent-medium-bar: #f59e0b;

  --intent-low-text: #475569;
  --intent-low-bg: #f1f5f9;
  --intent-low-border: #cbd5e1;
  --intent-low-bar: #94a3b8;

  /* ------------------------------------------------------------------------
     5. Chart Series Palette (Recharts)
     ------------------------------------------------------------------------ */
  --chart-series-1: #2563eb;
  --chart-series-2: #4f46e5;
  --chart-series-3: #10b981;
  --chart-series-4: #f59e0b;
  --chart-series-5: #0891b2;
  --chart-series-6: #64748b;
  --chart-series-danger: #ef4444;
  --chart-grid: #e2e8f0;
  --chart-axis: #64748b;

  /* ------------------------------------------------------------------------
     6. Typography
     ------------------------------------------------------------------------ */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, monospace;

  --text-xs: 0.75rem;      /* 12px */
  --text-sm: 0.8125rem;    /* 13px */
  --text-base: 0.875rem;   /* 14px */
  --text-md: 1rem;         /* 16px */
  --text-lg: 1.125rem;     /* 18px */
  --text-xl: 1.25rem;      /* 20px */
  --text-2xl: 1.5rem;      /* 24px */
  --text-3xl: 1.875rem;    /* 30px */

  --leading-tight: 1.2;
  --leading-snug: 1.35;
  --leading-normal: 1.5;

  /* ------------------------------------------------------------------------
     7. Spacing Scale (4px / 8px Grid)
     ------------------------------------------------------------------------ */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */

  /* ------------------------------------------------------------------------
     8. Border Radius
     ------------------------------------------------------------------------ */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  /* ------------------------------------------------------------------------
     9. Elevation & Shadows
     ------------------------------------------------------------------------ */
  --shadow-xs: 0 1px 2px 0 rgba(15, 23, 42, 0.05);
  --shadow-sm: 0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px -1px rgba(15, 23, 42, 0.06);
  --shadow-md: 0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.05);
  --shadow-lg: 0 10px 15px -3px rgba(15, 23, 42, 0.1), 0 4px 6px -4px rgba(15, 23, 42, 0.05);
  --shadow-xl: 0 20px 25px -5px rgba(15, 23, 42, 0.14), 0 8px 10px -6px rgba(15, 23, 42, 0.06);
  --shadow-focus: 0 0 0 3px rgba(37, 99, 235, 0.22);

  /* ------------------------------------------------------------------------
     10. Layout Dimensions, Z-Index & Transitions
     ------------------------------------------------------------------------ */
  --sidebar-width: 256px;
  --sidebar-collapsed-width: 72px;
  --topbar-height: 64px;
  --content-max-width: 1440px;

  --z-sticky: 20;
  --z-topbar: 30;
  --z-dropdown: 40;
  --z-modal: 50;
  --z-toast: 60;

  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## 10. Frontend Styling Conventions & Tech Compatibility

### 10.1 Stack Alignment (`React.js + Vite + JavaScript + React Router + CSS3 / Tailwind CSS + Recharts`)

1. **Zero Hardcoded Colors in Components:** Every component must consume CSS variables (`var(--color-primary-600)`) or Tailwind classes mapped to those tokens—never raw hex literals scattered across JSX files.
2. **Tailwind CSS Compatibility (if Tailwind is selected at Milestone 2):**
   - Map `tokens.css` variables inside `tailwind.config.js` (`theme.extend.colors`, `fontFamily`, `borderRadius`, `boxShadow`) or Tailwind v4 `@theme` so developers can write clean utilities like `bg-[var(--bg-surface)]` or mapped aliases `bg-surface text-ink-primary border-subtle`.
3. **Pure CSS3 / CSS Modules Compatibility (if CSS3 without framework is preferred):**
   - Each reusable component pairs `ComponentName.jsx` with `ComponentName.css` (or `ComponentName.module.css`) consuming `tokens.css` directly, plus a global `index.css` setting `box-sizing: border-box`, `font-family: var(--font-sans)`, `background: var(--bg-canvas)`, and `.tabular-nums` helper.
4. **Recharts Token Bridge (`src/utils/chartTheme.js`):**
   - Export a lightweight JS constant object matching `tokens.css` (`CHART_COLORS`, `CHART_AXIS_STYLE`, `CHART_GRID_STYLE`) so Recharts SVG props (`stroke`, `fill`, `tick`) stay 100% synchronized with the CSS design tokens.
5. **Domain Helper Centralization (`src/utils/badgeMaps.js`):**
   - Centralize mappings from backend enum values (`"High"`, `"Negotiation"`, `"Overdue"`, `"Marketing Manager"`) to badge variant tokens in one utility file rather than repeating `if/else` or `switch` blocks across pages.
6. **React Router Active State Pattern:**
   - Sidebar navigation items use `<NavLink>` from `react-router-dom` with `isActive` driving the `.nav-item--active` class and `aria-current="page"`.
7. **Layout & Naming Conventions:**
   - **Components:** `PascalCase.jsx` (e.g., `StatusBadge.jsx`, `DataTable.jsx`, `NotificationBell.jsx`).
   - **CSS Classes (if BEM / CSS3):** `.mp-<block>__<element>--<modifier>` (e.g., `.mp-btn--primary`, `.mp-card__header`).
   - **Page Wrapper:** Every authenticated page renders inside `<MainLayout>` with a consistent `<PageHeader title="..." subtitle="..." actions={...} />` at the top.

---

*End of MarketPulse Design System (`design.md`). No application code, packages, or additional documentation files were created or modified during this specification step.*
