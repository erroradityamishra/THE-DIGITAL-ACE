### Task 4: Recommendations API

**Files:**
- Create: `backend/app/api/routes/recommendations.py`
- Modify: `backend/app/main.py` (include router)
- Test: `backend/tests/test_recommendations_api.py`

**Interfaces:**
- Consumes (from Task 2): `get_current_user`, `get_bearer_token`, `SupabaseDataClient`, `load_profile_options`; (from Task 3): `recommend`, `ScoredResource`.
- Produces: `GET /api/recommendations` returning `{goal, template: {id, title, steps}, items: ScoredResource[], generated_at}`.

- [ ] **Step 1: Write the failing tests**

In `backend/tests/test_recommendations_api.py`, patch the data client, assert:
- No Authorization → 401.
- Verified user with no saved preferences → 404.
- Saved preferences → 200; response `goal` equals saved goal; `template.title` matches that goal; `items` is a ranked list; every item has the nine fields plus `score`, ordered `breakdown`, and `reasons`; `generated_at` ends in `+00:00`.
- Resources are filtered by goal tag before scoring (a Web Developer resource never appears for a Data Analyst profile), and the paid/stale exclusions from Task 3 apply through the route.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_recommendations_api -v`
Expected: FAIL — route not found.

- [ ] **Step 3: Implement the route**

Load preferences; 404 when absent. Load all `roadmap_steps` and `resources`, pass them with preferences to `recommend(preferences.model_dump(), steps, resources, now=datetime.now(timezone.utc))`, select the template matching the saved goal, and return the pinned response shape. Use `load_profile_options` for template metadata rather than duplicating goal titles. FastAPI serializes the `ScoredResource` dataclasses directly; `breakdown` insertion order preserves key order.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_recommendations_api -v`
Expected: PASS.

- [ ] **Step 5: Record the change**

Append result to the progress ledger.

## Global constraints that bind this task

- Identity comes only from the verified bearer token; never from request JSON. No service-role key.
- Response shape exactly: `goal`, `template` (`id`, `title`, ordered `steps`), `items`, `generated_at`. Each item: `id`, `title`, `provider`, `canonical_url`, `level`, `format`, `is_free`, `estimated_hours`, `score`, `breakdown` keyed `goal, skill_gap, level, time, format, budget`, and `reasons` in the same order as positive breakdown entries.
- Every recommendation has a score, a reason, a level, an estimated time, and a verified source link. No invented links.
- UTC timestamps; `generated_at` must end in `+00:00`.
- Python tests use stdlib `unittest`; no new dependencies. Git unavailable: do not commit; record in the ledger.
