# Phase 0 — Plan & Requirements (Foundation)

Status: **COMPLETE — awaiting approval**

## Goal
Create a clean workspace, environment templates, and a runnable skeleton so Phase 1 can build auth on a stable base.

## Scope (only this phase)
- Frontend skeleton: React + Vite + TypeScript + Tailwind (structure per architecture).
- Backend skeleton: FastAPI + Pydantic app with health endpoint and config.
- Environment templates: `.env.example` (no secrets).
- README with run/test/env instructions.
- Lint/test setup (minimal, runnable).
- Initial DB/migration plan placeholders (`supabase/`).
- `PROGRESS.md` initialized.

## Out of scope (later phases)
- Auth, DB connections, real screens, recommendation engine, AI mentor, deployment.

## Requirements checklist
- [x] `frontend/` starts with `npm install && npm run dev`.
- [x] `backend/` starts with Python venv + `pip install -r requirements.txt` + `uvicorn app.main:app --reload`.
- [x] `.env.example` exists at repo root (and backend-specific notes as needed); no real secrets.
- [x] README explains setup/run/test/env.
- [x] Repo structure matches `architecture.md`.
- [x] Basic automated test runs (backend unit test via stdlib/unittest; frontend build/typecheck script configured).
- [x] Lint/format config present.
- [x] `context/PROGRESS.md` created/updated.

## Files created (actual)
- `README.md`, `.env.example`, `.gitignore`
- `frontend/` (`package.json`, `vite.config.ts`, `tsconfig*.json`, `tailwind.config.js`, `postcss.config.js`, `eslint.config.js`, `index.html`, `src/main.tsx`, `src/app/*`, `src/features/foundation/FoundationPage.tsx`, `src/styles/index.css`, `src/vite-env.d.ts`, `public/vite.svg`)
- `backend/` (`requirements.txt`, `app/main.py`, `app/core/config.py`, `tests/test_health.py`)
- `supabase/migrations/0001_init_plan.sql` (plan placeholder)
- `Context and doc/PROGRESS.md`, `Context and doc/PHASE_0_PLAN_AND_REQUIREMENTS.md`

## Verification results (2026-12-21)
- `npm install` — success; `npm audit` — 0 vulnerabilities after updating `react-router-dom` to `^7.18.8`.
- `npm run build` — success (tsc -b + vite build, 41 modules transformed).
- Backend `python -m compileall app` — success.
- `python -m unittest discover -s tests -p "test_*.py"` in venv — success (1 test).
- Health endpoint returns `{ "status": "ok", "service": "digital-ace-api" }` (verified by unittest with TestClient).
- Not tested: browser visual checks at 360px/1440px (no browser tool available); real DB/Auth/AI (later phases).

## Decisions (Phase 0)
- Default stack follows `architecture.md` (React+Vite+TS+Tailwind, FastAPI+Pydantic, Supabase/Postgres planned). Node/Express option not used.
- Tests use stdlib `unittest` for backend skeleton to avoid extra dependency in Phase 0; can migrate to pytest in Phase 1+ if added with approval.
- `react-router-dom` pinned to `^7.18.8` (security fix; satisfies routing needs).
- No secrets committed; only `.env.example`.

## Open questions (needs confirmation)
- Confirm stack = architecture.md (default used).
- Confirm timeline: 4-week compressed (`phase.md`) vs PRD 4-6 week.
- Confirm course label MSE-1 vs MSE-2; roster placeholder/admin-managed.
- Design PNGs not viewable by agent; visual sign-off needed against actual images during UI phases.
