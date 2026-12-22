# Digital ACE

Personalized learning-path web app for Digital ACE students. Built phase-by-phase from `Context and doc/` (source of truth).

## Status
- Phase 0 (foundation): complete.
- Phase 1 (login + application shell): complete, independently re-reviewed.
- Phase 2 (learning profile + explainable recommender): complete; first/subsequent profile saves use grant-safe insert/update semantics.
- Phase 3 Lite: Resource Library active; AI Mentor, Roadmap, and Progress are deferred to Phase 4 and shown as placeholders. See `Context and doc/PHASE_3_REPORT.md`.
- See `Context and doc/PROGRESS.md` and `Context and doc/STEP_BY_STEP_PROCESS.md`.

## Stack (architecture default)
- Frontend: React + Vite + TypeScript + Tailwind CSS
- Backend: Python FastAPI + Pydantic
- DB/Auth: PostgreSQL + Supabase Auth
- Deferred AI mentor: Gemini API will remain backend-only when reactivated in Phase 4.

## Repo structure
```text
Context and doc/   # PRD, rules, architecture, phase, design, progress
frontend/          # React app
backend/           # FastAPI app
supabase/          # schema migrations and catalogue seeds
.env.example
```

## Prerequisites
- Node.js 20+ and npm
- Python 3.11+

## Setup
1. Copy env template:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
2. Fill local values only in `.env` (never commit secrets).
3. In Supabase, apply `supabase/migrations/0001_auth_profiles.sql` and `0002_profile_recommendations.sql` in order for active profile, recommendation, and resource features. Migrations `0003_student_progress.sql` and `0004_resource_content_snippets.sql` are deferred with Mentor/Progress; do not apply them for Phase 3 Lite.

## Run frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Run backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API health: http://localhost:8000/health

## Tests
Backend (after creating `.venv` and installing `requirements.txt`):
```powershell
cd backend
.\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v
.\.venv\Scripts\python -m compileall app
```

Frontend (after `npm ci`):
```bash
cd frontend
npx vitest run
npm run build
npm run lint
npm audit --audit-level=high
```

## Environment notes
- Only `VITE_*` vars are exposed to the frontend.
- Live login requires `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (frontend) and `SUPABASE_URL`, `SUPABASE_ANON_KEY` (backend). Without them, the UI shows a setup error instead of fake auth.
- Keep `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and DB secrets server-side only.
- Do not commit `.env`.

## Source-of-truth docs
Read before changes: `Context and doc/rules.md`, `PRD.md`, `architecture.md`, `phase.md`, `design.md`.
