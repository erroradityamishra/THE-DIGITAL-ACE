# Task 2 report — Backend profile API over PostgREST

Status: complete (no commits — git unavailable).

## Scope implemented

- Added `get_bearer_token` to `backend/app/api/routes/auth_context.py`: header-only parsing with the same 401 rules as `get_current_user`; `get_current_user` now reuses it (single network verifier unchanged).
- Added `backend/app/services/__init__.py` and `backend/app/services/supabase_data.py` with `SupabaseDataClient` (httpx, 5s timeout, bearer + anon-key headers, `on_conflict` upserts with `Prefer: resolution=merge-duplicates,return=representation`, 502/504 upstream mapping).
- Added `backend/app/models/profile.py` with `PreferenceInput`, `PreferenceRecord`, `ProfileRecord`, `ProfileOptions`, `ProfileResponse`; exact enum values, `weekly_hours` 1–40, extra input fields forbidden.
- Added `backend/app/api/routes/profile.py` with `GET/PUT /api/profile` and `load_profile_options`; options loaded deterministically from seeded templates/steps sorted by `sequence_no`; PUT validates `known_skills` against goal skills before any upsert, upserts `profiles` then `student_preferences` using the verified user's `id`, with representation fallback select.
- Registered `profile_router` in `backend/app/main.py`.
- Added `backend/tests/test_profile_api.py` (7 tests, stdlib unittest).

## TDD evidence

RED — after writing tests only, before implementation (brief Step 2 command):

```
cd backend && .\.venv\Scripts\python -m unittest tests.test_profile_api -v
ERROR: test_profile_api (unittest.loader._FailedTest.test_profile_api)
ImportError: cannot import name 'get_bearer_token' from 'app.api.routes.auth_context'
Ran 1 test in 0.000s
FAILED (errors=1)
```

GREEN — after implementation (brief Step 5 command; verified with clean exit-code capture):

```
cd backend && .\.venv\Scripts\python -m unittest tests.test_profile_api -v
test_get_profile_requires_authentication ... ok
test_get_profile_returns_empty_profile_and_options ... ok
test_parses_bearer_token ... ok
test_put_profile_rejects_invalid_weekly_hours ... ok
test_put_profile_rejects_unknown_skill ... ok
test_put_profile_upserts_profile_then_preferences ... ok
test_rejects_invalid_headers ... ok
Ran 7 tests in 0.068s
OK
exit=0
```

Full backend suite, once:

```
cd backend && .\.venv\Scripts\python -m unittest discover -s tests -v
Ran 20 tests in 0.546s
OK
exit=0
```

Sanity checks: `python -m compileall -q app tests` passed; app routes show both `/api/profile` methods registered.

## Files changed

- Created `backend/app/services/__init__.py`
- Created `backend/app/services/supabase_data.py`
- Created `backend/app/models/profile.py`
- Modified `backend/app/api/routes/auth_context.py`
- Created `backend/app/api/routes/profile.py`
- Modified `backend/app/main.py`
- Created `backend/tests/test_profile_api.py`

## Self-review

- Completeness: all six required cases plus direct `get_bearer_token` cases are covered; all brief interfaces export the required names/signatures. No service-role key or identity from request JSON.
- Quality: reused existing auth context instead of duplicating token verification; `get_current_user` and `get_bearer_token` are both declared on protected routes; client owns upstream error mapping; options builder is deterministic and de-duplicates skills.
- Discipline: no new dependencies; RLS remains the ownership boundary; unknown skills rejected with 422 before writes; profile upsert precedes preference upsert so `profile_id` resolves from the saved row.
- Testing: focused suite RED→GREEN, full suite GREEN, compile check. Tests patch the data client and dependency overrides; no live Supabase network calls.

## Concerns / not verified

- No live Supabase instance/credentials: PostgREST query shapes, `on_conflict=auth_user_id` on `profiles`, `active=eq.true` filtering, and RLS behaviour are verified only by mocks and the migration test, not against a running database.
- `load_profile_options` uses two `select` calls (allowed by controller clarification). A first PUT requires RLS to permit upserting a new `profiles` row with only `auth_user_id`; this was not exercised live.
- Minor: the representation-fallback selects for missing upsert responses are not covered by the focused tests.

## Fix round 1/5 — review findings

Status: 2 addressed, 0 open; no commits (git executable unavailable).

### Changes

- Profile merge upsert now sends only `auth_user_id`, so omitted `display_name` and `course` values cannot overwrite existing values with null; a focused route test asserts both existing values remain in the returned profile and the upsert payload omits them.
- `SupabaseDataClient.select` and `.upsert` now accept only a dict row or a list of dict rows. Any other valid-JSON shape (including a list with non-dict entries) raises `HTTPException(502)` before route code can fail downstream.
- Added `backend/tests/test_supabase_data.py` with malformed-row-shape checks for both methods.

### TDD and verification evidence

RED — test-only state, before production changes:

```
cd backend && .\.venv\Scripts\python -m unittest tests.test_profile_api tests.test_supabase_data -v
Ran 10 tests; 3 failed as expected:
- test_put_profile_preserves_existing_profile_fields: profile upsert still contained display_name=None and course=None.
- test_select_rejects_non_dict_rows: HTTPException not raised.
- test_upsert_rejects_non_row_payload: HTTPException not raised.
```

GREEN — after production changes:

```
cd backend && .\.venv\Scripts\python -m unittest tests.test_profile_api tests.test_supabase_data -v
Ran 10 tests in 0.077s
OK
```

Full backend suite:

```
cd backend && .\.venv\Scripts\python -m unittest discover -s tests -v
Ran 23 tests in 0.559s
OK
```

Compile check: `cd backend && .\.venv\Scripts\python -m compileall -q app tests` — PASS (quiet exit 0).

### Remaining concern

No live Supabase/PostgREST instance was available. Malformed JSON-shape handling and field preservation are verified with focused unit/route tests; real PostgREST merge and RLS behavior remain unverified.
