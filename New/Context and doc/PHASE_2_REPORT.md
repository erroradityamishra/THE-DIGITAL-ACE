# Phase 2 — Learning Profile and Explainable Recommender

**Verification date:** 2026-12-21

## Scope and outcome

Phase 2 delivers the learner profile and recommendation flow together, following `Context and doc/phase.md`. A signed-in learner can save the seven profile preferences and request deterministic, explainable recommendations from the seeded verified-resource catalogue.

**Exit-criteria verdict: IMPLEMENTATION AND AUTOMATED CHECKS PASS; LIVE SUPABASE SAVE UNVERIFIED.** The integration pass completed the deferred profile-resave fix using read-first insert/update behavior: new profile/preferences rows are inserted, while existing preferences are patched using the profile ID only as a filter and mutable fields only in the body. No immutable grants were broadened. Integration tests verify initial save, resave, malformed rows, and the recommendations contract. A live Supabase-backed saved-profile-to-recommendation journey was not exercised, so this is not a live deployment sign-off.

## Files and features

- `supabase/migrations/0002_profile_recommendations.sql`: preferences schema, ownership RLS/grants, two roadmap templates and seeded resource catalogue.
- `backend/app/api/routes/profile.py`, `backend/app/models/profile.py`, `backend/app/services/supabase_data.py`: validated profile read/write over Supabase PostgREST using the verified user's bearer token.
- `backend/app/services/recommender.py`: deterministic scoring and hard filters; `backend/app/api/routes/recommendations.py`: authenticated recommendations endpoint and selected roadmap template.
- `frontend/src/features/profile/`: profile form, validation, and save/error states.
- `frontend/src/features/recommendations/`: typed recommendation view, score reasons, and loading/empty/error/success states.
- Route/dashboard wiring and tests are included in the Phase 2 implementation. Phase 3 routes and screens are delivered separately; see `Context and doc/PHASE_3_REPORT.md`.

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

- The migrations were not applied to a live Supabase project; live PostgREST persistence, authentication integration, and RLS enforcement remain unverified. Backend tests use mocked data access.
- The profile resave path is covered by automated tests against the restricted migration grants, but live permission behavior remains to be verified in Supabase.
- No real-browser run or screenshots were produced; responsive behavior and visual states were not checked at target viewport sizes.
- Design PNG parity was not visually verified in this session.
- Integration is on `feat/phase3-integration`; it has not been merged to `main`.
- The earlier project questions about delivery timeline, MSE-1 vs MSE-2 course label, and official roster/leader mapping remain open; they do not block this Phase 2 implementation.

## Integration follow-up (2026-12-21)

The Phase 3 integration completed the deferred persistence path and re-ran the complete backend suite. `PUT /api/profile` inserts profile/preferences rows when absent and patches only mutable preference fields when present; `profile_id` is used as a filter, not sent in the update body. The migration grants were not broadened. Regression tests cover first save, resave, preservation of profile fields, and malformed profile/preference responses. The full integrated backend suite passed 78 tests; see `Context and doc/PHASE_3_REPORT.md` for exact commands and Phase 3 coverage.
