### Task 3: Pure deterministic recommender

**Files:**
- Create: `backend/app/services/recommender.py`
- Test: `backend/tests/test_recommender.py`

**Interfaces:**
- Consumes: preference dicts with `goal`, `current_level`, `known_skills`, `weekly_hours`, `format`, `budget`; seeded `roadmap_steps` and `resources` rows as dicts.
- Produces:
  - `WEIGHTS: dict[str, int]`
  - `MAX_VERIFICATION_AGE_DAYS: int = 365`
  - `ScoredResource` frozen dataclass with `id, title, provider, canonical_url, level, format, is_free, estimated_hours, score: int, breakdown: dict[str, int], reasons: list[str]`
  - `def recommend(preferences: dict, steps: list[dict], resources: list[dict], *, now: datetime) -> list[ScoredResource]`

- [ ] **Step 1: Write the failing tests**

In `backend/tests/test_recommender.py`, assert:
- `sum(WEIGHTS.values()) == 100` and `WEIGHTS == {"goal": 25, "skill_gap": 25, "level": 20, "time": 15, "format": 10, "budget": 5}`.
- A resource matching all factors scores 100 with breakdown exactly `{"goal": 25, "skill_gap": 25, "level": 20, "time": 15, "format": 10, "budget": 5}` and six reasons in that key order.
- A resource whose skill tag is in `known_skills` gets `skill_gap == 0`, with a reason reflecting that it covers no unmet skill.
- Level: exact = 20, adjacent = 10, two away = 0. Time: within budget = 15, within 2× = 8, beyond = 0. Format match (or `any` on either side) = 10, otherwise 0. Free resource = 5; paid with `free_or_paid` = 0.
- Hard exclusions: `status='inactive'`, `last_verified_at=None`, `last_verified_at=now-366 days`, and `is_free=False` with `budget='free_only'` are all absent from results.
- A resource with a non-matching goal tag remains eligible and scores `goal=0`.
- Two resources with identical scores sort by `canonical_url` ascending; results capped at 5.
- `now` is injected, so no test depends on the real clock.

Use small in-memory fixtures; do not read the migration.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_recommender -v`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `recommend`**

Implement the component rules and hard filters from the design doc in one module. Reasons are generated only for positive components, in `WEIGHTS` order. Sort by `(-score, -goal, -skill_gap, -level, -time, -format, -budget, canonical_url)` and return at most 5. Parse `last_verified_at` from ISO-8601; treat unparseable values as unverified and exclude them.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_recommender -v`
Expected: PASS.

- [ ] **Step 5: Record the change**

Append result to the progress ledger.

## Global constraints that bind this task

- Weights exactly `goal=25, skill_gap=25, level=20, time=15, format=10, budget=5` (total 100), defined once in this module. No duplicated numeric weights.
- Hard filters are `status != 'active'`, `last_verified_at` null or older than 365 days (UTC, from injected `now`), and paid resources when `budget='free_only'`. A non-matching goal tag scores 0 and remains eligible.
- Level order `beginner < intermediate < advanced`; adjacent means one step away.
- Time: `estimated_hours <= weekly_hours` → 15; `<= 2 * weekly_hours` → 8; else 0.
- Python tests use stdlib `unittest`; no new dependencies. Git unavailable: do not commit; record in the ledger.
