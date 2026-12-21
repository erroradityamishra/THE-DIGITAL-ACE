# Phase 3 — Resource Library Release Slice

**Branch:** `release/phase3-resources`
**Scope:** Resource Library, the Phase 2 existing-profile resave correction, and the recommendations contract regression fixes recorded below. This is a reduced Phase 3 release, not completion of the originally planned AI Mentor and progress loop.

## Delivered

- Added authenticated `GET /api/resources` with topic, skill, level, format, and cost filters.
- Return only active, fresh, validated catalogue resources and expose their provider, tags, level, format, cost, estimated time, canonical URL, and verification date.
- Added the protected `/resources` page with filter, loading, empty, retry/error, and result states. Outbound links are clickable only for exact URLs in the approved catalogue.
- Fixed resaving existing profile preferences by patching mutable preference fields without changing immutable profile identity fields or expanding database grants.
- Restored the Phase 2 recommendations contract: active, verified, budget-compatible resources with nonmatching goal tags reach the scorer and may appear with zero goal points. Invalid saved preferences still return a safe 502.
- Kept `/mentor`, `/roadmap`, and `/progress` as honest protected Phase 4 placeholders. The Resource Library remains real.

## Explicit deferrals

- **AI Mentor**, including `POST /api/mentor/chat`, is deferred to Phase 4 or later.
- **Roadmap and persisted Progress**, including roadmap/progress endpoints and completion controls, are deferred to Phase 4 or later.
- The full integration implementation remains on `feat/phase3-integration`; it was not deleted or pulled into this release branch.
- No fake fallback resources, mentor responses, or progress values were introduced.

## Verification

| Working directory | Exact command | Result |
|---|---|---|
| `New/backend` | `python -m unittest tests.test_recommendations_api tests.test_profile_api tests.test_resources_api -v` | **24 tests, OK.** Covers recommendation goal eligibility, malformed preference/catalog rows, profile resaves, and resource filters. |
| `New/backend` | `python -m unittest discover -s tests -p "test_*.py" -v` | **51 tests, OK.** |
| `New/backend` | `python -m compileall app` | Passed. |
| `New/frontend` | `npm test -- --run` | Passed: 10 files, 33 tests. Includes the 4-route regression checks for honest placeholders and real `/resources`. |
| `New/frontend` | `npm run build` | Passed: TypeScript + Vite; 106 modules transformed. |
| `New/frontend` | `npm run lint` | Passed. |
| `New/frontend` | `npm audit --audit-level=high` | Passed: 0 vulnerabilities. |
| Release worktree | `git diff --check` | Passed. |

### Recommendations contract regressions resolved

- The API test helper now merges row overrides over its defaults, so malformed saved preferences reach the route validation assertion instead of raising a duplicate-keyword `TypeError`.
- The recommendations route sends validated catalogue rows to the scorer without prefiltering by selected goal. The focused API test confirms the eligible `web-only` resource appears for a Data Analyst profile with `breakdown.goal == 0` (and score 50).
- Hard exclusions remain in the scorer; malformed saved preferences and malformed catalogue rows continue to return safe 502 responses.

## Limits and run notes

- Live Supabase persistence/RLS, authenticated browser behavior, and visual/responsive behavior were **not** verified. Automated tests use mocked backend data where applicable.
- Run both FastAPI (`localhost:8000`) and Vite (`localhost:5173`) with valid Supabase configuration to exercise `/resources`; Vite proxies `/api` to the backend.
- Run `New/README.md` for setup. `/mentor`, `/roadmap`, and `/progress` intentionally show Phase 4 placeholders on this branch.
