# Phase 2 — Learning Profile and Explainable Recommender

**Verification date:** 2026-12-21

## Scope and outcome

Phase 2 delivers the learner profile and recommendation flow together, following `Context and doc/phase.md`. A signed-in learner can save the seven profile preferences and request deterministic, explainable recommendations from the seeded verified-resource catalogue.

**Original Phase 2 verdict: FRONTEND SLICE PASS; BACKEND LIVE-SAVE FIX DEFERRED.** The original report identified a possible existing-profile resave conflict with immutable-key grants. The Phase 3 Resource Library release includes the targeted backend resave correction without broadening grants or changing profile identity fields; see `Context and doc/PHASE_3_REPORT.md`. A live Supabase-backed saved-profile-to-recommendation journey was not exercised, so this is not a live deployment sign-off.

## Files and features

- `supabase/migrations/0002_profile_recommendations.sql`: preferences schema, ownership RLS/grants, two roadmap templates and seeded resource catalogue.
- `backend/app/api/routes/profile.py`, `backend/app/models/profile.py`, `backend/app/services/supabase_data.py`: validated profile read/write over Supabase PostgREST using the verified user's bearer token.
- `backend/app/services/recommender.py`: deterministic scoring and hard filters; `backend/app/api/routes/recommendations.py`: authenticated recommendations endpoint and selected roadmap template.
- `frontend/src/features/profile/`: profile form, validation, and save/error states.
- `frontend/src/features/recommendations/`: typed recommendation view, score reasons, and loading/empty/error/success states.
- Route/dashboard wiring and tests are included in the Phase 2 implementation. The Resource Library route is real in the current release; AI Mentor and Roadmap/Progress remain placeholders until Phase 4 or later.

## Scoring decisions

Exact weights (total 100):

| Signal | Weight |
|---|---:|
| Goal | 25 |
| Skill gap | 25 |
| Level | 20 |
| Time | 15 |
| Format | 10 |
| Budget | 5 |

Known skills are removed from the selected roadmap's skill keys when deriving unmet skills. Inactive, unverified/stale (>365 days), and paid resources under a free-only preference are excluded before scoring. Results are ordered deterministically by total score and component scores, then canonical URL, and capped at five. Reasons correspond to positive breakdown components in weight-key order.

## Verification run

Commands were run from the indicated working directories on 2026-12-21:

| Working directory | Exact command | Observed result |
|---|---|---|
| `backend/` | `.\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v` | PASS — 38 tests ran, `OK`. |
| `backend/` | `.\.venv\Scripts\python -m compileall app` | PASS — app modules listed/compiled; exit code 0. |
| `frontend/` | `npx vitest run` | PASS — 8 test files, 26 tests passed. |
| `frontend/` | `npm run build` | PASS — TypeScript build and Vite production build; 103 modules transformed. |
| `frontend/` | `npm run lint` | PASS — ESLint exited successfully. |
| `frontend/` | `npm audit --audit-level=high` | PASS — 0 vulnerabilities reported. |

## Seeded URL re-check

Fetched each exact URL on 2026-12-21. The returned page content matched the intended learning/support resource in all seven cases; none failed or returned an unrelated resource.

| URL | Confirmation |
|---|---|
| https://docs.python.org/3/tutorial/ | Python documentation “The Python Tutorial”. |
| https://sqlbolt.com/ | SQLBolt introduction and interactive SQL lessons. |
| https://learn.microsoft.com/en-us/training/powerplatform/power-bi/ | Microsoft Learn Power BI learning/training page. Returned metadata lists the canonical URL without the trailing slash: `https://learn.microsoft.com/en-us/training/powerplatform/power-bi`. |
| https://support.microsoft.com/en-us/excel | Microsoft Support “Get help with Excel”. |
| https://react.dev/learn | React documentation learning guide (quick start and core concepts). |
| https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide | MDN “JavaScript Guide”. |
| https://developer.mozilla.org/en-US/docs/Learn | MDN “Learn web development”. |

## Open gaps and limits

- The migration was not applied to a live Supabase project; live PostgREST persistence, authentication integration, and RLS enforcement remain unverified. Backend tests use mocked data access.
- The existing-profile resave path is fixed in the current release and continues to use the existing grants. Verify it against a live Supabase project before relying on live persistence.
- No real-browser run or screenshots were produced; responsive behavior and visual states were not checked at target viewport sizes.
- Design PNG parity was not visually verified in this session.
- Git was unavailable; no commits were made and no Git-based diff/review verification is claimed.
- The earlier project questions about delivery timeline, MSE-1 vs MSE-2 course label, and official roster/leader mapping remain open; they do not block this Phase 2 implementation.
