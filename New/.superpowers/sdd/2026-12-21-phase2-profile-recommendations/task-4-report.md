# Task 4 Report — Recommendations API

**Status:** Complete  
**Date:** 2026-12-21  
**Commits:** None (Git unavailable in this environment)

## Implementation

- Added authenticated `GET /api/recommendations` and registered its router in `backend/app/main.py`.
- The handler uses the verified user ID and bearer-token-backed `SupabaseDataClient` to load the user's profile and saved preferences. Missing profile or preferences returns 404.
- It finds the active roadmap template for the saved goal, selects only that template's ordered steps, and passes those steps to the scorer for unmet-skill calculation.
- It filters resources by the saved goal tag before calling `recommend`, then uses the existing scorer for ranking, paid-resource eligibility, stale-verification exclusions, score breakdown, and reasons.
- The response has the pinned `goal`, `template`, `items`, and `generated_at` shape. `generated_at` is an explicit UTC ISO string ending in `+00:00`. API tests confirm FastAPI serializes the scorer's dataclass items with the required fields and ordered breakdown.
- Added four API tests for missing auth, missing profile, missing preferences, and the complete ranked-response path (including wrong-goal, paid, and stale candidates).

## RED/GREEN evidence

The first command attempt used the wrong relative path (`..\.venv\Scripts\python`) and PowerShell reported that the command was not recognized. It was corrected to the backend-local virtual environment below.

**RED — before adding the route**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m unittest tests.test_recommendations_api -v
```

Output:

```text
test_requires_authentication (tests.test_recommendations_api.RecommendationsApiTest.test_requires_authentication) ... FAIL
test_returns_not_found_without_saved_preferences (tests.test_recommendations_api.RecommendationsApiTest.test_returns_not_found_without_saved_preferences) ... ERROR
test_returns_ranked_goal_recommendations_and_selected_template (tests.test_recommendations_api.RecommendationsApiTest.test_returns_ranked_goal_recommendations_and_selected_template) ... ERROR

======================================================================
ERROR: test_returns_not_found_without_saved_preferences (tests.test_recommendations_api.RecommendationsApiTest.test_returns_not_found_without_saved_preferences)
AttributeError: module 'app.api.routes' has no attribute 'recommendations'

ERROR: test_returns_ranked_goal_recommendations_and_selected_template (tests.test_recommendations_api.RecommendationsApiTest.test_returns_ranked_goal_recommendations_and_selected_template)
AttributeError: module 'app.api.routes' has no attribute 'recommendations'

======================================================================
FAIL: test_requires_authentication (tests.test_recommendations_api.RecommendationsApiTest.test_requires_authentication)
AssertionError: 404 != 401

----------------------------------------------------------------------
Ran 3 tests in 0.034s
FAILED (failures=1, errors=2)
```

This was the expected route-not-found RED state. The missing route caused the authentication case to return 404 rather than 401, and prevented the test patch from resolving the route module.

**GREEN — focused API tests**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m unittest tests.test_recommendations_api -v
```

Output:

```text
Ran 4 tests in 0.625s
OK
```

**Full backend suite**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Output summary:

```text
Ran 37 tests in 1.823s
OK
```

**Compile check**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m compileall -q app tests
```

Output: no output; exit code 0.

## Files changed

- `backend/app/api/routes/recommendations.py` — new endpoint.
- `backend/app/main.py` — router registration.
- `backend/tests/test_recommendations_api.py` — API coverage.
- `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md` — Task 4 ledger result.
- `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/task-4-report.md` — this report.

## Self-review and concerns

- Identity is sourced only from `get_current_user`; database requests use the supplied bearer token and anon key, with no service-role key and no request-body identity.
- The route passes only steps belonging to the selected goal's template and filters out resources without the saved goal tag before scoring. API tests show the other-goal resource does not appear and the scorer excludes the paid (for `free_only`) and stale resources.
- Step order is explicitly sorted by `sequence_no`. Recommendation order, item fields, breakdown key order, and reason order are asserted.
- The existing `load_profile_options` helper does not expose template IDs or titles. To avoid duplicating goal titles, this route selects the matching `roadmap_templates` row directly and uses its stored title. No helper or Pydantic model was duplicated.
- No live Supabase/PostgREST query was performed; data access is mocked in the API tests. Runtime authorization/RLS and deployed schema behavior therefore remain unverified here.
- No commit was created, as instructed; Git is unavailable.

## Review fix — round 1/5

**Root cause:** the route converted any non-list catalog result to a singleton list. That allowed `None` and malformed row values through to `.get`, `int(sequence_no)`, or goal-tag membership operations, causing uncaught exceptions and 500 responses. Catalog rows now pass a route-local shape and field check, returning HTTP 502 for malformed templates, steps, or resources. The check is limited to the response shapes and fields this endpoint consumes; generic database request/response behavior remains in `SupabaseDataClient`.

**RED — regression tests before the fix**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m unittest tests.test_recommendations_api -v
```

Output summary:

```text
Ran 5 tests in 0.148s
FAILED (failures=1, errors=8)
```

Malformed catalog subcases reproduced unhandled `AttributeError`, `KeyError`, `ValueError`, and `TypeError`; a missing template goal incorrectly returned 404 instead of 502.

**GREEN — focused API tests**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m unittest tests.test_recommendations_api -v
```

Output:

```text
Ran 5 tests in 0.140s
OK
```

The malformed-data cases cover null/non-dict catalog payloads, missing and invalid template `id`/`goal_key`/`title`, non-numeric step sequence, and non-list resource `goal_tags`; all return 502.

**Full backend suite**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Output summary:

```text
Ran 38 tests in 0.929s
OK
```

**Compile check**

Command, run from `backend`:

```powershell
.\.venv\Scripts\python.exe -m compileall -q app tests
```

Output: no output; exit code 0.

**Minor deviation ruling:** retain the direct `roadmap_templates` query as the smallest non-duplicating implementation. Task 2's `load_profile_options` returns goal/level/format/language/budget options and skill lists, but no template ID or title; modifying it would widen scope, and hardcoding titles would duplicate catalog data. This deviation is accepted and remains open only as an interface limitation, not a code concern.
