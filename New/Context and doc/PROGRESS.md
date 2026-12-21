# Digital ACE — Progress

## Current phase
Phase 1 — Login and application shell: **COMPLETE — independently re-reviewed, no remaining findings**
Phase 2 — Learning profile + explainable recommender: **COMPLETE — grant-safe first and subsequent saves verified by tests** (plan: `docs/superpowers/plans/2026-12-21-phase2-profile-recommendations.md`)
Phase 3 Lite — Resource Library: **COMPLETE — automated checks pass; live Supabase/browser checks remain** (Mentor/Roadmap/Progress deferred to Phase 4; report: `Context and doc/PHASE_3_REPORT.md`)

## Decisions
- 2026-05-08: Proceeding phase-by-phase per user instruction. Stack defaults to `architecture.md` (React+Vite+TS+Tailwind, FastAPI+Pydantic, PostgreSQL/Supabase, Supabase Auth, Gemini backend-only). User confirmed backend stays.
- 2026-05-08: Backend skeleton tests use Python stdlib `unittest` (zero extra dep). Pytest can be added later with approval.
- 2026-12-21: Design PNGs exist but were not image-viewable in agent session; `code.html` + design docs used as reference.
- 2026-12-21: Added `@supabase/supabase-js` and `vitest` with explicit approval.
- 2026-12-21: Backend verifies Supabase tokens by calling `/auth/v1/user` with `httpx`; no JWT dependency added.
- 2026-12-21: Post-review: successful sign-in redirects safely; already signed-in visitors leave `/login`; root `.env` is read by both Vite and FastAPI; mobile drawer traps focus; `role` is not self-updatable under RLS.
- 2026-12-21: Git is unavailable here; no commits made. Execution ledger: `.superpowers/sdd/2026-12-21-phase1-auth-shell/progress.md`.
- 2026-12-21: Final independent re-review of Phase 1 fixes: no Critical/Important/Minor findings; all five earlier findings verified fixed. Sign-off covers code paths only; live Supabase and real-browser checks remain unavailable.
- 2026-12-21: Phase 2 completed as one learner profile + recommender slice per `phase.md`; exact score weights are goal 25, skill_gap 25, level 20, time 15, format 10, budget 5 (total 100).
- 2026-12-21: Phase 2 data access uses the verified user's bearer token with Supabase PostgREST; ownership is intended to be enforced by RLS. Live Supabase/RLS behavior remains unverified because no live project was exercised.
- 2026-12-21: Seven seeded resource URLs re-fetched and matched their intended learning/support pages; detailed page confirmations are in `Context and doc/PHASE_2_REPORT.md`.
- 2026-12-21: Git unavailable; no commits made. Phase 2 execution ledger: `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md`.
- 2026-12-22: User approved Phase 3 Lite on isolated `feat/phase3-lite`: Resource Library remains active; Mentor and Roadmap/Progress are deferred to Phase 4. Their code/migrations are preserved but not mounted/applied.

## Completed
### Phase 0 — Foundation
- Frontend React/Vite/TS/Tailwind skeleton, foundation page, root README/env/gitignore.
- Backend FastAPI/Pydantic config + `/health` endpoint; backend venv + test.
- `npm install`, `npm audit` (0 vulnerabilities), `npm run build`, backend compilecheck and unittest all passed.

### Phase 1 — Login and application shell
- Real Supabase auth client/provider, login/register screens, validation + tests.
- Protected routes, backend token verification, `/api/auth/me`, `/api/health`.
- `profiles` table migration with self-access RLS policies and column-level grants.
- Responsive app shell: sidebar, mobile drawer with Escape close/focus trap/focus return, topbar, sign-out, honest dashboard empty states, phase placeholders.
- Safe post-login redirect, already-signed-in redirect, and root `.env` loading verified with regression tests.
- Design tokens aligned to `design.md` (Space Grotesk, Inter, ink/mint palette, pill controls, no shadows).
- Detailed report: `Context and doc/PHASE_1_REPORT.md`.

### Phase 2 — Learning profile and explainable recommender
- Added the preferences migration/RLS policies and grants, two roadmap templates, and seven curated resources; implemented authenticated profile read/write and recommendations endpoints with a deterministic weighted scorer.
- Added the profile form and recommendation page, dashboard/route wiring, validation, ordered score breakdown/reasons, and loading/empty/error/success states.
- Phase 2 final verification passed: backend unittest 38/38; compileall; Vitest 8 files/26 tests; frontend build and lint; npm audit reported 0 vulnerabilities. All seven seeded resource URLs were re-fetched and matched their intended pages.
- Detailed report: `Context and doc/PHASE_2_REPORT.md`. Automated checks passed; live Supabase/RLS and browser/visual behavior remain unverified.

### Phase 3 Lite — Resource Library active; Mentor and Progress deferred
- Active in this release: authenticated Resource Library filtering with verified catalogue links; Phase 2 profile and recommendations remain active.
- AI Mentor and Roadmap/Progress code, tests, and migrations are preserved but not mounted or linked as active features. Their frontend routes show Phase 4 placeholders, and backend router registrations are disabled.
- Do not apply migrations 0003 or 0004 for Phase 3 Lite. The full Phase 3 implementation/report remains on `feat/phase3-integration` for later reactivation.
- Detailed active-scope report: `Context and doc/PHASE_3_REPORT.md`; full implementation record: `.superpowers/sdd/2026-12-21-phase3-integration-report.md`.

## Open questions / gaps
- Active migrations 0001–0002 have not been applied to live Supabase; profile/resource PostgREST persistence and RLS remain unverified. Migrations 0003–0004 are deferred and must not be applied for Phase 3 Lite.
- Mentor and Progress are intentionally inactive, not release blockers. Before Phase 4 reactivation, live Gemini grounding, process-local rate limiting, progress RLS, and migration behavior must be tested.
- No real-browser or target-viewport responsive/visual checks were performed; visual parity against design PNGs remains unverified.
- Confirm timeline (4-week compressed per phase.md vs PRD 4-6 week).
- Confirm course label (MSE-1 vs MSE-2).
- Confirm official roster/leader mapping or placeholder/admin-managed data.

## How to run
- See root `README.md`.
- Frontend: `cd frontend && npm install && npm run dev` (http://localhost:5173)
- Backend: `cd backend && python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000`

## Test log
- 2026-12-21: frontend `npm test -- --run` → 3 files, 12 passed; `npm run build` → PASS; `npm run lint` → PASS.
- 2026-12-21: backend `python -m unittest discover -s tests -p "test_*.py"` → 7 passed; `python -m compileall app` → PASS.
- 2026-12-21: `npm audit --audit-level=high` → 0 vulnerabilities.
- 2026-12-21: dev server `http://127.0.0.1:5176/` → HTTP 200.
- 2026-12-21: API `http://127.0.0.1:8015/api/health` → 200 with expected JSON.
- 2026-12-21 Phase 2 final verification (commands run from `backend/` and `frontend/` respectively): backend `.\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v` → 38 tests, OK; `.\.venv\Scripts\python -m compileall app` → exit 0.
- 2026-12-21 Phase 2 final verification: frontend `npx vitest run` → 8 files/26 tests passed; `npm run build` → PASS (103 modules transformed); `npm run lint` → PASS; `npm audit --audit-level=high` → 0 vulnerabilities.
- 2026-12-21: Re-fetched all seven Phase 2 seeded URLs; each returned the intended learning/support resource. See `Context and doc/PHASE_2_REPORT.md` for individual confirmations.
- 2026-12-22 Phase 3 review fixes: backend focused mentor/progress/migration suite → 38 tests, OK; full `.\\.venv\\Scripts\\python.exe -m unittest discover -s tests -p 'test_*.py' -v` → 83 tests, OK; `.\\.venv\\Scripts\\python.exe -m compileall app` → exit 0.
- 2026-12-22 Phase 3 frontend no-break verification: `npm exec vitest run` → 9 files/30 tests passed; `npm run build` → PASS (108 modules); `npm run lint` → PASS; `npm audit --audit-level=high` → 0 vulnerabilities.
- 2026-12-22: Full Phase 3 integration branch checks: backend 83 tests, frontend 9 files/30 tests, build/lint/audit passed; see the integration report. Mentor and Progress are deferred on this Lite branch.
- 2026-12-22 Phase 3 Lite: backend `python -m unittest discover -s tests -p "test_*.py" -v` → 84 tests, OK; `python -m compileall app` → exit 0. Frontend `npm exec vitest run` → 9 files/30 tests passed; `npm run build` → 106 modules, PASS; `npm run lint` → PASS; `npm audit --audit-level=high` → 0 vulnerabilities.
- 2026-12-22: Phase 3 Lite scope and live gaps: `Context and doc/PHASE_3_REPORT.md`; full implementation history remains on `feat/phase3-integration`.
