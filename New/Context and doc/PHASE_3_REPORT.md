# Phase 3 — Resources, AI Mentor, and Progress

**Status:** Implemented; automated backend and frontend verification passed on 2026-12-21. This is not a live deployment sign-off.

## Exact scope delivered

- Authenticated `GET /api/resources` filters active, recently verified catalogue rows by topic, skill, level, format, and cost. Malformed catalogue data and invalid filters return safe errors.
- Authenticated `POST /api/mentor/chat` validates bounded message/context input, derives identity from the verified bearer token, retrieves relevant active catalogue rows, and calls the server-side Gemini adapter with a timeout, bounded retry, and per-user rate limit. Model source IDs and any answer links are checked against the retrieved catalogue records; sources in the response are built from those records.
- Authenticated `GET /api/roadmap` returns the saved goal's ordered roadmap, completion state, percentage, and next action. `POST /api/progress` accepts only `step_id` and `completed`/`not_started`, rejects steps outside the selected roadmap, and persists owner-scoped state. Initial writes insert the profile/step keys; subsequent writes patch only `status` using those keys as filters, matching the restricted update grant.
- Added `0003_student_progress.sql` with owner-only RLS, unique profile/step state, constrained status, and limited insert/update grants. Apply migrations `0001_auth_profiles.sql`, `0002_profile_recommendations.sql`, and `0003_student_progress.sql` in order before live use.
- Added protected Resource Library, AI Mentor, and Roadmap/Progress screens with loading, empty, error/retry, and success states, typed API contracts, and exact approved-link checks.
- Fixed Phase 2 persistence and integration defects: profile/preferences use insert-vs-update semantics without immutable conflict keys in update bodies; recommendations now retain otherwise-eligible nonmatching-goal-tag resources with `goal=0`; malformed saved recommendation preferences return a safe 502; the recommendation malformed-row test helper no longer duplicates `pref_rows`.

## API and source URL decisions

- Resource filters: `GET /api/resources?topic=&skill=&level=&format=&cost=`. Response URLs come from valid, verified catalogue rows only.
- Mentor request: `{ "message": "...", "context": { ... }? }`; response: `{ "answer", "sources", "confidence" }`. Source IDs must be among retrieved active records. Response source URLs are copied from those exact catalogue records; URLs authored by the model are rejected unless they exactly match a retrieved catalogue URL. No frontend or backend fallback answer is fabricated.
- Progress request: `{ "step_id": "<roadmap-step-uuid>", "status": "completed" | "not_started" }`; request identity/profile IDs are not accepted from the client.
- The frontend only renders clickable resource/mentor URLs if they exactly match this existing seven-URL catalogue allowlist: `https://docs.python.org/3/tutorial/`, `https://sqlbolt.com/`, `https://learn.microsoft.com/en-us/training/powerplatform/power-bi/`, `https://support.microsoft.com/en-us/excel`, `https://react.dev/learn`, `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide`, or `https://developer.mozilla.org/en-US/docs/Learn`. Any other URL is plain text, not a link. If the approved catalogue changes, the frontend allowlist must be reviewed before links are enabled.
- Recommendations do not hard-filter by `goal_tags`: a resource with a different goal tag remains eligible when it passes the existing status, freshness, and budget rules, and receives zero goal points. Goal tags still contribute to scoring when they match.

## Verification

Commands were run from `New/backend/` and `New/frontend/` respectively:

| Working directory | Exact command | Result |
|---|---|---|
| `backend/` | `.\\.venv\\Scripts\\python -m unittest discover -s tests -p "test_*.py" -v` | PASS — 78 tests ran, `OK`. |
| `backend/` | `.\\.venv\\Scripts\\python -m compileall app` | PASS — all app packages listed/compiled; exit code 0. |
| `frontend/` | `npx vitest run` | PASS — 9 test files, 30 tests passed. |
| `frontend/` | `npm run build` | PASS — TypeScript and Vite production build; 108 modules transformed. |
| `frontend/` | `npm run lint` | PASS — ESLint exited successfully. |
| `frontend/` | `npm audit --audit-level=high` | PASS — 0 vulnerabilities reported. |

## Live gaps and concerns

- Supabase migrations, authentication, PostgREST writes, and RLS were not exercised against a live project; test data access is mocked. The migration must be applied before progress persistence is available in deployment.
- Gemini was not called with a live key. Mentor checks cover mocked provider success, timeout, retry, unavailable/error behavior, and source validation.
- The mentor rate limit is process-local (5 requests/user/minute); multi-worker or multi-instance deployment needs shared rate-limit storage.
- Retrieval is token overlap over catalogue metadata; the current schema has no resource-snippet field, so mentor answers are not grounded in fetched lesson text.
- No real-browser or visual viewport testing was performed. The frontend's exact URL allowlist currently covers the seven seeded URLs only.
