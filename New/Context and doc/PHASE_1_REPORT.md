# Phase 1 Report — Login and Application Shell

Status: **COMPLETE — awaiting approval before Phase 2**

## Goal
Real Supabase sign-in/registration/logout, protected routes, backend token verification, and a responsive dashboard shell with honest empty states.

## What changed
- Frontend auth: added `@supabase/supabase-js`, `AuthProvider`, `useAuth`, `supabase` client, and credential validation with Vitest tests.
- Login/register screens: persistent labels, inline errors, focusable error summary, loading/error/success states, password manager-friendly fields.
- Backend auth: added Pydantic `AuthenticatedUser`, Supabase token verification via `/auth/v1/user`, `GET /api/auth/me`, and `GET /api/health` (kept `/health`).
- Database: added `public.profiles` with RLS policies for self-select/insert/update; removed the Phase 0 SQL placeholder.
- App shell: desktop sidebar + mobile drawer, topbar with sign-out, active-state mint pills, protected route wrapper, dashboard empty state, and phase placeholders for later screens.
- Design tokens: switched to `design.md` values (Space Grotesk, Inter, ink/mint palette, 20px cards, pill controls, no shadows).
- Post-review fixes: safe redirect after sign-in and for already signed-in visitors; root `.env` loading for Vite and FastAPI; mobile drawer focus trap; column-level grants that stop users from changing `role`; regression tests for each fix.
- Docs: updated root `README.md`, `.env.example`, `PROGRESS.md`, phase spec, and step-by-step process.

## Tests and verification
- `npm test -- --run` → 3 files, 12 passed (credential validation, redirect safety, focus trap).
- `npm run build` → PASS.
- `npm run lint` → PASS.
- Backend `python -m unittest discover -s tests -p "test_*.py"` → 7 passed (health, missing/forged/valid token, root env config, migration security).
- Backend `python -m compileall app` → PASS.
- Dev server smoke check: `http://127.0.0.1:5176/` → HTTP 200.
- API smoke check: `http://127.0.0.1:8015/api/health` → `{"status":"ok","service":"digital-ace-api"}`.
- `npm audit --audit-level=high` → 0 vulnerabilities.

## What could not be tested
- Live Supabase login/register/logout: no Supabase project credentials were provided. Code fails closed with a setup error instead of simulating auth.
- RLS policies were written and checked as SQL text but not applied to a live Supabase project.
- Browser screenshots at 360px/1440px: no browser tool available; responsive layout is verified by code/config only.
- Visual comparison against the design PNGs: images remain unreadable in this session.

## How to run
1. Copy `.env.example` to `.env` in the project root and fill `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` for live auth.
2. Frontend: `cd frontend && npm install && npm run dev`.
3. Backend: `cd backend && .venv\Scripts\activate && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000`.
4. Visit `http://localhost:5173/login`.
5. Apply `supabase/migrations/0001_auth_profiles.sql` in Supabase before adding profile data in Phase 2.

## Open questions
- Supabase project credentials for real end-to-end auth testing.
- Course label MSE-1 vs MSE-2; neutral wording used for now.
- Timeline confirmation (4-week compressed vs PRD 4–6 week list).
- Visual sign-off against actual PNG design images.
- Git is unavailable in this environment, so no commits were made; the execution ledger is at `.superpowers/sdd/2026-12-21-phase1-auth-shell/progress.md`.

## Next
Phase 2 — learner profile + approval status + first rule-based recommendation slice, per `phase.md`.
