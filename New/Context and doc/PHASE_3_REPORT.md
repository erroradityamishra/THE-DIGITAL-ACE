# Phase 3 Lite — Resource Library

**Status:** Active Phase 3 scope is implemented; automated checks pass (2026-12-22). This is not a live Supabase sign-off.

## Active release scope

- Phase 2 remains active: authentication, learning profile, and recommendations.
- Phase 3 Lite includes the authenticated Resource Library UI and `GET /api/resources` filters for topic, skill, level, format, and cost.
- Resource cards/links come only from the approved, verified catalogue. The UI shows honest loading, empty, error, and success states.
- `POST /api/mentor/chat`, `GET /api/roadmap`, and `POST /api/progress` are not mounted by the active FastAPI application. `/mentor`, `/roadmap`, and `/progress` show Phase 4 placeholders.
- Mentor and Progress source files, tests, and migrations remain preserved on this branch for later reactivation. Migrations `0003_student_progress.sql` and `0004_resource_content_snippets.sql` are deferred and must not be applied for this lite release.
- To reactivate in Phase 4: register the Mentor and Progress routers in `backend/app/main.py`; restore their page routes in `frontend/src/app/routes.tsx`; apply migration `0003` before enabling progress writes; configure server-side Gemini credentials before enabling Mentor. The current `0002` includes `content_snippet` for fresh databases. Apply migration `0004` only to an existing database whose earlier `0002` was applied without that column. Then verify Supabase RLS/PostgREST and Gemini behavior live.
- Existing-profile resave uses grant-safe insert/update behavior; recommendation resources with other goal tags remain eligible with zero goal-match points.

## Setup for active release

Apply only these Supabase migrations, in order, for the current active features:

1. `supabase/migrations/0001_auth_profiles.sql`
2. `supabase/migrations/0002_profile_recommendations.sql`

Do **not** apply 0003 or 0004 until the deferred Phase 4 Progress/Mentor work is deliberately reactivated and live-verified.

## Verification run

Commands executed on 2026-12-22 from the Lite worktree:

| Directory | Command | Result |
|---|---|---|
| `New/backend/` | `.\.venv\Scripts\python.exe -m unittest discover -s tests -p "test_*.py" -v` | PASS — 84 tests, `OK`. Includes route-registration coverage: active resources/profile/recommendations remain; mentor/roadmap/progress APIs are absent from production app. |
| `New/backend/` | `.\.venv\Scripts\python.exe -m compileall app` | PASS — all app packages compiled. |
| `New/frontend/` | `npm exec vitest run` | PASS — 9 test files, 30 tests. |
| `New/frontend/` | `npm run build` | PASS — 106 modules transformed. |
| `New/frontend/` | `npm run lint` | PASS — ESLint clean. |
| `New/frontend/` | `npm audit --audit-level=high` | PASS — 0 vulnerabilities. |

Frontend dependencies were installed with `npm ci`; backend requirements were installed in a worktree-local `.venv` from the existing `requirements.txt`. No package dependencies were added.

## Remaining work / live gaps

- Apply migrations 0001–0002 to a real Supabase project and verify login, profile save/resave, RLS, and resource queries. Automated API tests mock PostgREST.
- Check the app in a real browser at target mobile/desktop sizes and compare it with the design PNGs.
- Phase 4: reactivate and live-verify Mentor (Gemini, snippet grounding, source faithfulness, shared rate limiting) and Roadmap/Progress (migration 0003 and RLS). Then run the evaluation, user testing, deployment, and final demonstration tasks in `phase.md`.
- The full implementation is preserved on `feat/phase3-integration`; this release branch does not delete the deferred feature code.
