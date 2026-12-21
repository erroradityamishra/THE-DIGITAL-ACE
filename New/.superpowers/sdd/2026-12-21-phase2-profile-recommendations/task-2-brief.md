### Task 2: Backend profile API over PostgREST

**Files:**
- Create: `backend/app/services/supabase_data.py`
- Create: `backend/app/models/profile.py`
- Modify: `backend/app/api/routes/auth_context.py` (add `get_bearer_token`)
- Create: `backend/app/api/routes/profile.py`
- Modify: `backend/app/main.py` (include router)
- Test: `backend/tests/test_profile_api.py`

**Interfaces:**
- Consumes: `get_current_user()` from `auth_context.py` returning `AuthenticatedUser` (`id: UUID`); `settings.supabase_url`, `settings.supabase_anon_key`.
- Produces:
  - `get_bearer_token(authorization: str | None = Header(default=None)) -> str` — parses header only, 401 on malformed input.
  - `SupabaseDataClient(base_url: str, anon_key: str, access_token: str)` with `async def select(table: str, *, params: dict[str, str] | None = None, single: bool = False) -> list[dict] | dict` and `async def upsert(table: str, rows: list[dict], *, on_conflict: str) -> list[dict]`.
  - `PreferenceInput`, `PreferenceRecord`, `ProfileRecord | None`, `ProfileOptions`, `ProfileResponse` Pydantic models in `app.models.profile`.
  - Routes `GET /api/profile`, `PUT /api/profile`.
  - `async def load_profile_options(client: SupabaseDataClient) -> ProfileOptions` used by Task 4.

- [ ] **Step 1: Write the failing tests**

In `backend/tests/test_profile_api.py`, using `unittest.IsolatedAsyncioTestCase` and `fastapi.testclient.TestClient` (or patching the data client), assert:
- `GET /api/profile` without Authorization → 401.
- `get_bearer_token('Bearer abc')` returns `'abc'`; `'Basic abc'` and `None` raise `HTTPException(401)`.
- `GET /api/profile` when `select('profiles', ...)` returns `[]` → 200 with `profile: null`, `preferences: null`, and non-empty `options.skills_by_goal` containing `data_analyst` and `web_developer`.
- `PUT /api/profile` with valid body calls `upsert('profiles', ...)` before `upsert('student_preferences', ...)`, uses `auth_user_id` equal to the verified user's `id`, and returns 200 with the saved preference record.
- `PUT /api/profile` with `known_skills=['not-a-skill']` → 422, and no upsert calls occur.
- `PUT /api/profile` with `weekly_hours=41` → 422.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_profile_api -v`
Expected: FAIL — modules/routes not found.

- [ ] **Step 3: Implement `get_bearer_token` and `SupabaseDataClient`**

Add `get_bearer_token` to `auth_context.py` using the same header parsing as `get_current_user` (no network call). Implement `SupabaseDataClient` with `httpx.AsyncClient(timeout=5.0)`, headers `Authorization: Bearer <access_token>`, `apikey: <anon_key>`, `Accept: application/json`, and for upserts `Prefer: resolution=merge-duplicates,return=representation`. Build URLs as `<base_url>/rest/v1/<table>`. Raise `HTTPException(502)` on upstream HTTP errors and `504` on `httpx.TimeoutException`.

- [ ] **Step 4: Implement schemas and routes**

Define Pydantic models with the exact field names and constraints from the design doc. `ProfileOptions` contains `goals`, `levels`, `formats`, `languages`, `budgets`, and `skills_by_goal: dict[str, list[str]]` derived from seeded `roadmap_steps`. `GET` loads the profile row via `profiles?auth_user_id=eq.<id>`, preferences via `student_preferences?profile_id=eq.<id>`, options via `roadmap_steps?select=template_id,skill_key` joined with `roadmap_templates?select=id,goal_key`. `PUT` validates `known_skills` against `options.skills_by_goal[goal]`, upserts `profiles` (`auth_user_id`, defaults `display_name=null`, `course=null`), resolves the `profile_id`, then upserts preferences. Register the router in `main.py`.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_profile_api -v`
Expected: PASS (all six cases).

- [ ] **Step 6: Record the change**

Append result to `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md`.

## Global constraints that bind this task

- Identity comes only from the verified bearer token; never from request JSON. RLS is the ownership boundary; no service-role key in the backend.
- Backend validation authoritative. Unknown `known_skills` → 422, never silently ignored.
- `weekly_hours` 1–40; enum values exactly as in the design doc: goal `data_analyst|web_developer`, level `beginner|intermediate|advanced`, format `video|article|course|interactive|any`, language `en|hi`, budget `free_only|free_or_paid`.
- UTC timestamps in storage.
- Python tests use stdlib `unittest`; `httpx` is already in `backend/requirements.txt`; no new dependencies.
- Git is unavailable: do not commit. Replace the "Record the change" step with a ledger entry.
