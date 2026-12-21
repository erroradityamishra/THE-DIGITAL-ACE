# Phase 3 — Resources, AI Mentor, and Progress

**Status:** Implemented; review blockers fixed and automated backend/frontend verification passed on 2026-12-22. This is not a live deployment sign-off.

## Exact scope delivered

- Authenticated `GET /api/resources` filters active, recently verified catalogue rows by topic, skill, level, format, and cost. Malformed catalogue data and invalid filters return safe errors.
- Authenticated `POST /api/mentor/chat` validates bounded message/context input, derives identity from the verified bearer token, retrieves relevant active catalogue rows only when their `last_verified_at` is parseable and no older than the shared 365-day UTC cutoff, and sends their factual snippets plus metadata to the server-side Gemini adapter with a timeout, bounded retry, and per-user rate limit. The prompt requires context-only answers and a low-confidence abstention when context is insufficient. Model source IDs and answer links remain checked against retrieved catalogue records; response source URLs are built from those records.
- Authenticated `GET /api/roadmap` returns the saved goal's ordered roadmap, completion state, percentage, and next action. `POST /api/progress` accepts only `step_id` and `completed`/`not_started`, rejects steps outside the selected roadmap, and persists owner-scoped state. Initial writes insert the profile/step keys; subsequent writes patch only `status` using those keys as filters, matching the restricted update grant.
- Added `0003_student_progress.sql` with owner-only RLS, unique profile/step state, constrained status, and limited insert/update grants. Insert/update policies also require the step template to match the goal in the owned profile's `student_preferences`; no delete policy is granted. Added `0004_resource_content_snippets.sql` to upgrade databases that already applied migration 0002. Apply migrations `0001_auth_profiles.sql` through `0004_resource_content_snippets.sql` in order before live use.
- Added protected Resource Library, AI Mentor, and Roadmap/Progress screens with loading, empty, error/retry, and success states, typed API contracts, and exact approved-link checks.
- Fixed Phase 2 persistence and integration defects: profile/preferences use insert-vs-update semantics without immutable conflict keys in update bodies; recommendations now retain otherwise-eligible nonmatching-goal-tag resources with `goal=0`; malformed saved recommendation preferences return a safe 502; the recommendation malformed-row test helper no longer duplicates `pref_rows`.

## API and source URL decisions

- Resource filters: `GET /api/resources?topic=&skill=&level=&format=&cost=`. Response URLs come from valid, verified catalogue rows only.
- Mentor request: `{ "message": "...", "context": { ... }? }`; response: `{ "answer", "sources", "confidence" }`. Source IDs must be among retrieved active records. Response source URLs are copied from those exact catalogue records; URLs authored by the model are rejected unless they exactly match a retrieved catalogue URL. No frontend or backend fallback answer is fabricated.
- Progress request: `{ "step_id": "<roadmap-step-uuid>", "status": "completed" | "not_started" }`; request identity/profile IDs are not accepted from the client.
- The frontend only renders clickable resource/mentor URLs if they exactly match this existing seven-URL catalogue allowlist: `https://docs.python.org/3/tutorial/`, `https://sqlbolt.com/`, `https://learn.microsoft.com/en-us/training/powerplatform/power-bi/`, `https://support.microsoft.com/en-us/excel`, `https://react.dev/learn`, `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide`, or `https://developer.mozilla.org/en-US/docs/Learn`. Any other URL is plain text, not a link. If the approved catalogue changes, the frontend allowlist must be reviewed before links are enabled.
- Mentor source IDs must still match retrieved fresh catalogue rows, and model-generated URLs remain rejected unless they exactly match a retrieved catalogue URL. Only source records from the existing approved seven-URL catalogue are seeded with snippets.
- Recommendations do not hard-filter by `goal_tags`: a resource with a different goal tag remains eligible when it passes the existing status, freshness, and budget rules, and receives zero goal points. Goal tags still contribute to scoring when they match.

## Fetched catalogue snippet decisions

Each short snippet below is copied verbatim from the named approved source page fetched on 2026-12-22; no additional instructional claims were added. The same values are in the fresh-install `0002_profile_recommendations.sql` seed and the upgrade `0004_resource_content_snippets.sql` migration.

| Approved URL | Exact seeded snippet |
|---|---|
| `https://docs.python.org/3/tutorial/` | “Python is an easy to learn, powerful programming language.” |
| `https://sqlbolt.com/` | “Welcome to SQLBolt, a series of interactive lessons and exercises designed to help you quickly learn SQL right in your browser.” |
| `https://learn.microsoft.com/en-us/training/powerplatform/power-bi/` | “Learn how to connect to and visualize data, growing skills” |
| `https://support.microsoft.com/en-us/excel` | “Find a value in a table or range by row and return a matching result.” |
| `https://react.dev/learn` | “React apps are made out of components. A component is a piece of the UI (user interface) that has its own logic and appearance.” |
| `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide` | “The JavaScript Guide shows you how to use JavaScript and gives an overview of the language.” |
| `https://developer.mozilla.org/en-US/docs/Learn` | “This resource provides a structured set of tutorials teaching the essential skills and practices for being a successful front-end developer, along with challenges and further recommended resources.” |

## Verification

Commands were run from `New/backend/` and `New/frontend/` respectively:

| Working directory | Exact command | Result |
|---|---|---|
| `backend/` | `.\\.venv\\Scripts\\python.exe -m unittest tests.test_mentor_provider tests.test_mentor_api tests.test_roadmap_progress_api tests.test_phase2_migration -v` | PASS — 38 tests, `OK`. |
| `backend/` | `.\\.venv\\Scripts\\python.exe -m unittest discover -s tests -p 'test_*.py' -v` | PASS — 83 tests ran, `OK`. |
| `backend/` | `.\\.venv\\Scripts\\python.exe -m compileall app` | PASS — all app packages listed/compiled; exit code 0. |
| `frontend/` | `npm exec vitest run` | PASS — 9 test files, 30 tests passed. |
| `frontend/` | `npm run build` | PASS — TypeScript and Vite production build; 108 modules transformed. |
| `frontend/` | `npm run lint` | PASS — ESLint exited successfully. |
| `frontend/` | `npm audit --audit-level=high` | PASS — 0 vulnerabilities reported. |

## Live gaps and concerns

- Supabase migrations `0001_auth_profiles.sql` through `0004_resource_content_snippets.sql`, authentication, PostgREST writes, and RLS were not exercised against a live project; migration checks are text assertions and data access is mocked. Apply the migrations in order before using progress persistence or snippet-backed mentor retrieval in deployment.
- Gemini was not called with a live key. Mentor checks use a mocked provider and cover snippets in the prompt, safe abstention handling, timeout, retry, unavailable/error behavior, and source validation; live model grounding is not verified.
- The mentor rate limit is process-local (5 requests/user/minute); multi-worker or multi-instance deployment needs shared rate-limit storage.
- Mentor retrieval uses token overlap over catalogue metadata and snippets, with a 365-day UTC freshness gate. Prompt-only grounding cannot guarantee that a live model will always obey abstention instructions; live Gemini behavior remains unverified.
- No real-browser or visual viewport testing was performed. The frontend's exact URL allowlist currently covers the seven seeded URLs only.
