# Phase 3 — Resource Library Release Slice

**Branch:** `release/phase3-resources`
**Scope:** Resource Library + the Phase 2 existing-profile resave correction. This is a reduced Phase 3 release, not completion of the originally planned AI Mentor and progress loop.

## Delivered

- Added authenticated `GET /api/resources` with topic, skill, level, format, and cost filters.
- Return only active, fresh, validated catalogue resources and expose their provider, tags, level, format, cost, estimated time, canonical URL, and verification date.
- Added the protected `/resources` page with filter, loading, empty, retry/error, and result states. Outbound links are clickable only for exact URLs in the approved catalogue.
- Fixed resaving existing profile preferences by patching mutable preference fields without changing immutable profile identity fields or expanding database grants.
- Kept `/mentor`, `/roadmap`, and `/progress` as honest protected Phase 4 placeholders. The Resource Library remains real.

## Explicit deferrals

- **AI Mentor**, including `POST /api/mentor/chat`, is deferred to Phase 4 or later.
- **Roadmap and persisted Progress**, including roadmap/progress endpoints and completion controls, are deferred to Phase 4 or later.
- The full integration implementation remains on `feat/phase3-integration`; it was not deleted or pulled into this release branch.
- No fake fallback resources, mentor responses, or progress values were introduced.

## Verification

| Working directory | Exact command | Result |
|---|---|---|
| `New/backend` | `python -m unittest discover -s tests -p "test_*.py" -v` | **51 tests:** 49 passed, 1 failed, 1 errored. The two remaining issues are pre-existing recommendations tests, detailed below. Resource API and profile-resave tests pass. |
| `New/backend` | `python -m compileall app` | Passed. |
| `New/backend` | `python -m unittest tests/test_resources_api.py -v` | Passed: 7 tests. |
| `New/frontend` | `npm test -- --run` | Passed: 10 files, 33 tests. Includes the 4-route regression checks for honest placeholders and real `/resources`. |
| `New/frontend` | `npm run build` | Passed: TypeScript + Vite; 106 modules transformed. |
| `New/frontend` | `npm run lint` | Passed. |
| `New/frontend` | `npm audit` | Passed: 0 vulnerabilities. |
| Release worktree | `git diff --cached --check` | Passed on the final staged diff. |

### Known backend suite failures

- `test_malformed_saved_preferences_return_bad_gateway` errors because its test helper passes `pref_rows` twice.
- `test_returns_ranked_goal_recommendations_and_selected_template` expects a nonmatching-goal resource although the existing recommendations route filters resources to the selected goal.

These are outside the Resource Library/profile-resave slice and match previously documented recommendations-suite issues; they were not altered as part of this lean release.

## Limits and run notes

- Live Supabase persistence/RLS, authenticated browser behavior, and visual/responsive behavior were **not** verified. Automated tests use mocked backend data where applicable.
- Run both FastAPI (`localhost:8000`) and Vite (`localhost:5173`) with valid Supabase configuration to exercise `/resources`; Vite proxies `/api` to the backend.
- Run `New/README.md` for setup. `/mentor`, `/roadmap`, and `/progress` intentionally show Phase 4 placeholders on this branch.
