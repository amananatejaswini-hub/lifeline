# LIFELINE — Deployment & Hackathon / Project Demo Guide

> *"Prepared Before. Protected During. Supported After."*

---

## 1. Local Development Quick Start

### Frontend (All 20 Pages — Works Immediately with Zero Setup)
```powershell
cd frontend
python -m http.server 8080
```
Open `http://localhost:8080`.

### Backend (FastAPI + MongoDB Atlas)
```powershell
cd backend
copy .env.example .env
# Edit .env with your MongoDB Atlas URI and a 64-char JWT_SECRET_KEY
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```
Swagger docs: `http://127.0.0.1:8000/docs`

### Automated Smoke Tests
```powershell
cd backend
python -m unittest discover -s tests -v
```

---

## 2. Deploying to Render (Free Tier Blueprint)

1. Push the `lifeline/` folder to a GitHub repository (`.gitignore` already blocks `.env` and `uploads/`).
2. In [Render](https://render.com), click **New → Blueprint** and select your repository. Render reads `render.yaml` automatically and creates:
   - `lifeline-api` (Python FastAPI web service)
   - `lifeline-web` (Static HTML/CSS/JS frontend with security headers)
3. In `lifeline-api` → **Environment**, fill in:
   - `MONGODB_URI`: your MongoDB Atlas SRV connection string
   - `CORS_ORIGINS`: your deployed `lifeline-web` URL (e.g., `https://lifeline-web.onrender.com`)
   - *(Optional)* `GOOGLE_MAPS_API_KEY`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`
4. Set `window.LIFELINE_API_BASE = "https://<your-lifeline-api>.onrender.com"` before loading `api.js` on deployed pages.
5. Run `python seed.py` once locally pointing at your Atlas URI (with your IP temporarily allowed in Atlas Network Access) to seed the 14 collections and demo accounts.

---

## 3. College Major Project / Hackathon Demo Script (5 Minutes)

| Time | What to Show | Key Talking Point |
|---|---|---|
| 0:00 | **Landing Page** (`index.html`) | "LIFELINE is *not* an SOS app. It supports the full lifecycle: Before, During, and After emergencies." Toggle **EN / తెలుగు / हिन्दी** and **Low-Bandwidth Mode**. |
| 0:50 | **Module 1: Emergency Intelligence** (`emergency-intelligence.html`) | Open all **10 hazard categories**, launch `Cyclones` full guide, check off steps, show Print/Offline mode and the Go-Bag checklist/quiz. |
| 1:50 | **Module 2: Safe-Zone Finder & Map** (`safe-zones.html` → `interactive-map.html`) | Filter **Verified Only** vs. the grey `?` **Unverified** shelter. Point out: *"We never label unverified places or routes as safe."* |
| 2:45 | **Module 3: Resource Management** (`resources.html` & `resource-request.html`) | Show live match scoring, **duplicate-request protection**, and **Auto-Match** in the priority queue. |
| 3:35 | **Module 4: Community Network** (`community.html` → `organisation-dashboard.html`) | Show how public boards **mask personal phone/address** while logged-in coordinators (`org@lifeline.demo`) see full dispatch details and can only assign **verified** volunteers. |
| 4:20 | **Module 5: Recovery + Admin** (`recovery.html` → `admin-dashboard.html`) | Show `14416` Tele-MANAS, SDRF document checklist, photo damage report, then sign in as `admin@lifeline.demo` to approve a pending volunteer/shelter and publish a source-backed alert. |

---

## 4. Demo Accounts (All use Password: `Demo@1234`)

- **General User:** `user@lifeline.demo`
- **Volunteer:** `volunteer@lifeline.demo`
- **Organisation / NGO:** `org@lifeline.demo`
- **Administrator:** `admin@lifeline.demo`

> **Production Warning:** Change all demo credentials, set a strong random `JWT_SECRET_KEY`, restrict `CORS_ORIGINS`, and install `pwdlib[argon2]` before going live with real citizen data.
