# LIFELINE — System Architecture & Folder Structure

> **Tagline:** *Prepared Before. Protected During. Supported After.*
> **Purpose:** Unified Emergency Preparedness, Resource and Recovery Management Platform (not an SOS-only app).

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (Web / Future Mobile)"]
        UI["HTML5 + CSS3 + Vanilla JS (ES Modules)"]
        I18N["Multilingual Layer (EN / TE / HI)"]
        MAP["Maps Service (Google Maps / Leaflet)"]
    end

    subgraph API["Backend API (Python + FastAPI)"]
        AUTH["Auth & RBAC Middleware (JWT + Argon2)"]
        ROUTERS["REST Routers (5 Modules + Admin + Users)"]
        SVC["Services: Matching, Notifications, Geo, Upload"]
    end

    subgraph Data["Data & External Services"]
        DB["MongoDB Atlas (14 Collections + 2dsphere Indexes)"]
        STORAGE["Object Storage (Damage Report Photos)"]
        MAIL["Email / SMTP Notification Provider"]
    end

    UI --> I18N
    UI --> MAP
    UI -->|"HTTPS JSON (REST /api/v1)"| AUTH
    AUTH --> ROUTERS
    ROUTERS --> SVC
    SVC --> DB
    SVC --> STORAGE
    SVC --> MAIL
```

**Design Principles**
- **Decoupled REST API (`/api/v1`)**: The exact same FastAPI backend powers the web frontend today and a future mobile app (Flutter / React Native) without rewriting business logic.
- **Role-Based Access Control (RBAC)**: Every protected route enforces `role` (`general_user`, `volunteer`, `organisation`, `admin`) and ownership checks server-side.
- **Verification-First Trust Model**: Unverified locations, routes, volunteers, and NGOs are never shown as verified; all advisories and resources expose `source`, `last_updated`, and `is_sample_data`.
- **Privacy by Default**: Vulnerable citizens' exact phone numbers and home addresses are masked from public and unverified users.
- **Low-Bandwidth Resilience**: Semantic HTML, zero heavy JS frameworks, inline SVG icons, system fonts, and a built-in Low-Bandwidth toggle.

---

## 2. Project Folder Structure

```text
lifeline/
├── README.md                          # Project overview & quick-start guide
├── docs/
│   ├── ARCHITECTURE.md                # This file (architecture, RBAC, 20-page map, roadmap)
│   └── DATABASE_DESIGN.md             # MongoDB Atlas schemas, indexes & relationships
│
├── frontend/                          # Responsive HTML/CSS/JS client
│   ├── index.html                     # Page 1: Landing Page (Phase 1 — DONE)
│   ├── pages/                         # Pages 2–20 (built in Phases 2–9)
│   │   ├── about.html                 # Page 2: About LIFELINE
│   │   ├── register.html              # Page 3: User Registration
│   │   ├── login.html                 # Page 4: Login
│   │   ├── user-dashboard.html        # Page 5: User Dashboard
│   │   ├── emergency-intelligence.html# Page 6: Emergency Intelligence
│   │   ├── emergency-details.html     # Page 7: Emergency Details
│   │   ├── safe-zones.html            # Page 8: Safe-Zone Finder
│   │   ├── interactive-map.html       # Page 9: Interactive Map
│   │   ├── resources.html             # Page 10: Resource Management
│   │   ├── resource-request.html      # Page 11: Resource Request Form
│   │   ├── community.html             # Page 12: Community Assistance
│   │   ├── volunteer-register.html    # Page 13: Volunteer Registration
│   │   ├── organisation-dashboard.html# Page 14: Organisation Dashboard
│   │   ├── recovery.html              # Page 15: Recovery Management
│   │   ├── recovery-request.html      # Page 16: Recovery Request Form
│   │   ├── admin-dashboard.html       # Page 17: Admin Dashboard
│   │   ├── profile.html               # Page 18: User Profile
│   │   ├── notifications.html         # Page 19: Notifications
│   │   └── contact.html               # Page 20: Contact and Support
│   └── assets/
│       ├── css/
│       │   ├── variables.css          # Design tokens & low-bandwidth theme
│       │   └── style.css              # Shared layout, components & responsive rules
│       ├── js/
│       │   ├── i18n.js                # English, Telugu & Hindi UI dictionary
│       │   ├── sample-data.js         # Phase 1 tagged sample data
│       │   ├── main.js                # Landing page logic (Phase 1)
│       │   └── api.js                 # Shared FastAPI fetch wrapper (added in Phase 8)
│       └── images/                    # Optimised local assets (if needed)
│
└── backend/                           # Python FastAPI REST API (wired in Phase 8)
    ├── requirements.txt               # Python dependencies
    ├── .env.example                   # Environment variable template
    └── app/
        ├── main.py                    # FastAPI entry point, CORS, router mounting
        ├── core/                      # config.py, security.py (JWT/Argon2), database.py
        ├── models/                    # MongoDB collection helpers & index setup
        ├── schemas/                   # Pydantic request/response validation schemas
        ├── routers/                   # auth, users, intelligence, safezones, resources,
        │                              # community, recovery, notifications, admin
        └── services/                  # matching_service, notification_service,
                                       # geo_service, upload_service
```

---

## 3. Complete 20-Page Roadmap

| # | Page | File | Phase |
|---|---|---|---|
| 1 | Landing Page | `frontend/index.html` | **Phase 1 (Done)** |
| 2 | About LIFELINE | `frontend/pages/about.html` | Phase 2 |
| 3 | User Registration | `frontend/pages/register.html` | Phase 2 |
| 4 | Login | `frontend/pages/login.html` | Phase 2 |
| 5 | User Dashboard | `frontend/pages/user-dashboard.html` | Phase 2 |
| 6 | Emergency Intelligence | `frontend/pages/emergency-intelligence.html` | Phase 3 |
| 7 | Emergency Details | `frontend/pages/emergency-details.html` | Phase 3 |
| 8 | Safe-Zone Finder | `frontend/pages/safe-zones.html` | Phase 4 |
| 9 | Interactive Map | `frontend/pages/interactive-map.html` | Phase 4 |
| 10 | Resource Management | `frontend/pages/resources.html` | Phase 5 |
| 11 | Resource Request Form | `frontend/pages/resource-request.html` | Phase 5 |
| 12 | Community Assistance | `frontend/pages/community.html` | Phase 6 |
| 13 | Volunteer Registration | `frontend/pages/volunteer-register.html` | Phase 6 |
| 14 | Organisation Dashboard | `frontend/pages/organisation-dashboard.html` | Phase 6 |
| 15 | Recovery Management | `frontend/pages/recovery.html` | Phase 7 |
| 16 | Recovery Request Form | `frontend/pages/recovery-request.html` | Phase 7 |
| 17 | Admin Dashboard | `frontend/pages/admin-dashboard.html` | Phase 9 |
| 18 | User Profile | `frontend/pages/profile.html` | Phase 2 |
| 19 | Notifications | `frontend/pages/notifications.html` | Phase 8 / 9 |
| 20 | Contact and Support | `frontend/pages/contact.html` | Phase 2 |

---

## 4. Role-Based Access Control (RBAC) Matrix

| Capability | General User | Volunteer | Organisation | Admin |
|---|:---:|:---:|:---:|:---:|
| Browse Emergency Guides & Alerts | Yes | Yes | Yes | Yes |
| Search Verified Safe Zones & Resources | Yes | Yes | Yes | Yes |
| Submit Resource / Assistance / Recovery Requests | Yes | Yes | Yes | Yes |
| View Exact Address of Vulnerable Requests | Own only | Assigned only | Authorised only | Yes |
| Register Skills & Update Assignment Progress | Apply to become | Yes | — | Yes |
| Publish & Update Resource Inventory | — | — | Verified Org | Yes |
| Coordinate & Assign Volunteers | — | — | Verified Org | Yes |
| Verify Volunteers, NGOs, Safe Zones & Guides | — | — | — | Yes |
| Manage Users & Platform Audit Logs | — | — | — | Yes |

---

## 5. Planned FastAPI Endpoint Groups (`/api/v1`)

- **Auth & Profile**: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /users/me`
- **Emergency Intelligence**: `GET /emergencies/categories`, `GET /emergencies/guides`, `GET /emergencies/guides/{slug}?lang=en|te|hi`, `GET /emergencies/alerts`
- **Safe-Zone Finder**: `GET /safe-locations?lat=&lng=&radius_km=&type=`, `GET /safe-locations/{id}`, `GET /hazards/active`
- **Resource Management**: `GET /resources`, `POST /resources` (org), `PATCH /resources/{id}` (org), `POST /resource-requests`, `GET /resource-requests/my`, `POST /resource-requests/{id}/match`
- **Community Assistance**: `POST /volunteers/register`, `GET /volunteers/assignments`, `PATCH /assignments/{id}`, `POST /organisations/register`, `POST /assistance-requests`, `POST /donations`
- **Recovery Management**: `GET /recovery/programs`, `POST /recovery/reports` (photo upload), `POST /recovery/requests`, `GET /recovery/requests/my`
- **Notifications**: `GET /notifications`, `PATCH /notifications/{id}/read`
- **Admin**: `GET /admin/overview`, `PATCH /admin/verifications/{entity}/{id}`, `POST /admin/alerts`, `POST /admin/guides`

---

## 6. 10-Phase Build Plan

1. **Phase 1 (Current):** Architecture, folder structure, MongoDB schema & Landing Page.
2. **Phase 2:** About, Registration, Login, User Dashboard, Profile & Contact pages.
3. **Phase 3:** Emergency Intelligence Hub, Details (EN/TE/HI), checklists & preparedness quiz.
4. **Phase 4:** Smart Safe-Zone Finder & Interactive Map with source/verification tags.
5. **Phase 5:** Emergency Resource Management, Inventory & Request Matching UI.
6. **Phase 6:** Community Assistance Network, Volunteer Registration & Organisation Dashboard.
7. **Phase 7:** Recovery Management, Relief Schemes, Checklists & Damage Report Form.
8. **Phase 8:** Connect all modules to FastAPI + MongoDB Atlas + Notifications.
9. **Phase 9:** Admin Dashboard, verification workflows, rate limiting & security hardening.
10. **Phase 10:** End-to-end testing, accessibility audit & Render deployment.
