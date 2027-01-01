# LIFELINE

**Unified Emergency Preparedness, Resource and Recovery Management Platform**

> *"Prepared Before. Protected During. Supported After."*

LIFELINE is **not** an SOS-only app. It supports communities across all three phases of an emergency through five core modules:

1. **Emergency Intelligence** — Multilingual hazard guides (English, Telugu, Hindi), checklists & quizzes.
2. **Smart Safe-Zone Finder** — Verified hospitals, shelters, relief centres, fire stations, blood banks & hazard advisories.
3. **Emergency Resource Management** — Resource directory, stock tracking, requests & priority matching.
4. **Community Assistance Network** — Verified volunteers, NGOs, supply pledges & privacy-first coordination.
5. **Recovery Management** — Rehabilitation directories, government relief schemes, checklists & damage reporting.

## Current Status: All 10 Phases Complete (20 / 20 Pages + FastAPI Backend)

- [x] **Phase 1–9:** Architecture, 14-collection MongoDB schema, all **20 responsive pages**, multilingual EN / తెలుగు / हिन्दी support, low-bandwidth mode, all 5 core modules, FastAPI REST API (`41` routes), RBAC, security headers & auth rate limiting
- [x] **Phase 10 (Testing & Deployment):**
  - `backend/tests/test_api_smoke.py` — automated `unittest` suite testing security headers, `/health`, `401` RBAC guards, salted password hashing, JWT, Haversine matching & `429` rate limiting
  - `render.yaml` & `backend/Procfile` — ready-to-deploy Render Blueprint for both API & static frontend
  - `.gitignore` — blocks `.env`, `__pycache__/`, and `uploads/`
  - `docs/DEPLOYMENT_AND_DEMO.md` — Atlas setup, Render deployment steps & 5-minute hackathon/project demo script
- [x] **Women Safety & Offline Location Assistance Extension (Module 6):**
  - `docs/WOMEN_SAFETY_ARCHITECTURE.md` — Kotlin vs. Flutter evaluation, 6 new MongoDB collections, privacy rules & honest technical limitations
  - `frontend/pages/women-safety.html` + `assets/css/women-safety.css` + `assets/js/women-safety-store.js` — Safe Journey Monitoring, High-Risk Area Map, Smart Battery Thresholds (20%/10%/5%), Offline Cellular SMS Fallback & Retry Queue, Trusted Contacts & Safe Arrival Check-in
  - `backend/app/routers/women_safety.py` — `/api/v1/women-safety/*` REST endpoints with explicit consent & privacy-preserving Admin stats (no live locations exposed)
  - Integrated directly into `index.html`, `user-dashboard.html`, and `admin-dashboard.html` (new **Women Safety** review tab)

### Run the FastAPI Backend (Phase 8)

```powershell
cd backend
copy .env.example .env   # add your MongoDB Atlas URI & JWT secret
python seed.py           # seed sample data (optional once Atlas URI is set)
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: `http://127.0.0.1:8000/docs`

## Quick Start (Run Phase 1 Locally)

Option A — Simply open `frontend/index.html` in your browser.

Option B — Serve it cleanly with Python (recommended):

```powershell
cd frontend
python -m http.server 8080
```

Then visit `http://localhost:8080` in your browser.

## Safety Disclaimer

LIFELINE complements — and does **not** replace — official emergency services. In a life-threatening emergency, contact **112** (or your local official emergency number). All cards marked **SAMPLE DATA** are illustrative placeholders for demonstration.
