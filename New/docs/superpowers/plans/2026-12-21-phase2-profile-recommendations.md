# Phase 2 — Learning Profile and Explainable Recommender Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A signed-in student saves a seven-field learning profile and gets a deterministic, explainable ranked list of verified resources.

**Architecture:** A Supabase migration seeds two roadmap templates and a verified resource catalogue; the FastAPI backend reads/writes Supabase PostgREST with the user's verified bearer token so RLS is the ownership boundary; a pure Python scorer ranks resources with the PRD weights and returns reasons. React renders a validated profile form and a recommendation list using existing design tokens.

**Tech Stack:** React 18 + Vite + TypeScript + Tailwind + Vitest; FastAPI + Pydantic + `httpx` + stdlib `unittest`; Supabase Postgres/PostgREST; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-21-profile-recommendations-design.md`

## Global Constraints

- Weights exactly `goal=25, skill_gap=25, level=20, time=15, format=10, budget=5` (total 100), defined once in `backend/app/services/recommender.py`.
- Identity comes only from the verified bearer token; never from request JSON. RLS owner-only policies; no service-role key in the backend.
- Backend validation authoritative; frontend mirrors it for UX. Unknown skill keys → 422, never silently ignored.
- Every async screen has loading, empty, error, and success states.
- No invented URLs, counts, ratings, durations presented as measured facts, certificates, or placements. Only the seven URLs in Task 1 with `last_verified_at = 2026-12-21`.
- Visual tokens: `#F7F7F2` canvas, `#101114` ink, mint `#7CFFB2`, Space Grotesk/Inter, 20px cards, pill controls, no shadows/gradients, WCAG AA, visible focus, reduced motion.
- UTC timestamps in storage; render local time.
- Python tests use stdlib `unittest`; frontend tests use existing Vitest. Do not add dependencies.
- Git is unavailable in this environment: replace every "Record change" step with an entry in `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md`. Do not fabricate commits.
- Pre-flight already applied: `backend/app/core/config.py` uses `parents[3]` so both front and backend read the root `.env`; `backend/tests/test_env_config.py` asserts it. Backend suite: 7 tests passing.

## Review Focus

| Risk | Behaviour expected | Owning test |
|---|---|---|
| First-time user has no `profiles` row | `PUT /api/profile` upserts it before saving preferences; `GET` returns `profile: null, preferences: null` | Task 2 step 1 |
| Forged or another user's token | 401, and no data access occurs under a different identity | Task 2 step 1, Task 4 step 1 |
| `free_only` with a paid resource | Paid resource is hard-excluded, not merely scored 0 | Task 3 step 1 |
| Stale or unverified catalogue entry | Resource with null or >365-day-old `last_verified_at` is excluded | Task 3 step 1 |
| Equal total scores | Deterministic tie-break ending in `canonical_url` ascending | Task 3 step 1 |

---

### Task 1: Database migration and verified seed catalogue

**Files:**
- Create: `supabase/migrations/0002_profile_recommendations.sql`
- Test: `backend/tests/test_phase2_migration.py`

**Interfaces:**
- Consumes: `profiles` table from `0001_auth_profiles.sql` (`id`, `auth_user_id`, `role`, `display_name`, `course`).
- Produces: tables `student_preferences`, `roadmap_templates`, `roadmap_steps`, `resources`; seed goal keys `data_analyst`, `web_developer`; skill keys listed below; seven verified resource rows.

- [ ] **Step 1: Write the failing test**

In `backend/tests/test_phase2_migration.py`, read the migration file and assert it contains: `create table if not exists public.student_preferences`, `profile_id uuid ... unique`, `enable row level security`, a `student_preferences_select_own` policy using `auth.uid()`, grants that do **not** include `update (id` or `update (profile_id`, `insert into public.roadmap_templates`, `insert into public.roadmap_steps`, `insert into public.resources`, and each of the seven canonical URLs below. Also assert every resource seed has a `last_verified_at` value.

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_phase2_migration -v`
Expected: FAIL — migration file not found.

- [ ] **Step 3: Implement the migration**

Create the migration with:
- `student_preferences`: `id uuid pk default gen_random_uuid()`, `profile_id uuid unique not null references public.profiles(id) on delete cascade`, `goal text not null check (goal in ('data_analyst','web_developer'))`, `current_level text not null check (current_level in ('beginner','intermediate','advanced'))`, `known_skills text[] not null default '{}'`, `weekly_hours smallint not null check (weekly_hours between 1 and 40)`, `format text not null check (format in ('video','article','course','interactive','any'))`, `language text not null check (language in ('en','hi'))`, `budget text not null check (budget in ('free_only','free_or_paid'))`, `created_at`, `updated_at` timestamptz.
- RLS on `student_preferences` with select/insert/update policies mirroring `0001` exactly (`auth.uid() = profiles.auth_user_id` via a subquery on `public.profiles`). No delete policy.
- Revokes on all four tables; `grant select` on catalogue tables to `authenticated`; column-level `insert`/`update` on `student_preferences` limited to the seven preference fields (plus `select`).
- `roadmap_templates` (`id`, `goal_key unique`, `title`, `version`, `active`) and `roadmap_steps` (`id`, `template_id`, `skill_key`, `title`, `sequence_no`, `estimated_hours`, `prerequisite_keys text[]`, unique `(template_id, skill_key)`).
- `resources` per `architecture.md` §4: `id`, `title`, `provider`, `canonical_url unique`, `skill_tags text[]`, `goal_tags text[]`, `level`, `format`, `is_free`, `estimated_hours`, `status`, `last_verified_at`.

Seed templates and steps (exact skill keys — later tasks depend on them):
- `data_analyst` / "Data Analyst": `spreadsheet-fundamentals` (6h, []), `sql` (10h, [spreadsheet-fundamentals]), `python-data-analysis` (12h, [sql]), `dashboarding` (8h, [python-data-analysis]), `portfolio-project` (16h, [dashboarding]).
- `web_developer` / "Web Developer": `html-css` (8h, []), `javascript` (12h, [html-css]), `react` (12h, [javascript]), `api-integration` (8h, [javascript]), `deploy-project` (6h, [react]).

Seed exactly these resources, all `status='active'`, `is_free=true`, `last_verified_at='2026-12-21'`:

| Title | Provider | URL | skill_tags | goal_tags | level | format | est. hours |
|---|---|---|---|---|---|---|---|
| Python tutorial | Python Software Foundation | `https://docs.python.org/3/tutorial/` | python-data-analysis | data_analyst | beginner | article | 12 |
| SQLBolt — Learn SQL | SQLBolt | `https://sqlbolt.com/` | sql | data_analyst | beginner | interactive | 10 |
| Power BI training | Microsoft Learn | `https://learn.microsoft.com/en-us/training/powerplatform/power-bi/` | dashboarding | data_analyst | beginner | course | 8 |
| Excel help | Microsoft Support | `https://support.microsoft.com/en-us/excel` | spreadsheet-fundamentals | data_analyst | beginner | article | 6 |
| Learn React | React | `https://react.dev/learn` | react | web_developer | intermediate | course | 12 |
| JavaScript Guide | MDN | `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide` | javascript | web_developer | beginner | article | 12 |
| Learn web development | MDN | `https://developer.mozilla.org/en-US/docs/Learn` | html-css | web_developer | beginner | course | 8 |

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_phase2_migration -v`
Expected: PASS.

- [ ] **Step 5: Record the change**

Append a one-line entry to `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md`: migration created, test result.

---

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

---

### Task 3: Pure deterministic recommender

**Files:**
- Create: `backend/app/services/recommender.py`
- Test: `backend/tests/test_recommender.py`

**Interfaces:**
- Consumes: `PreferenceRecord`-shaped dicts with `goal`, `current_level`, `known_skills`, `weekly_hours`, `format`, `budget`; seeded `roadmap_steps` and `resources` rows as dicts.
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

---

### Task 4: Recommendations API

**Files:**
- Create: `backend/app/api/routes/recommendations.py`
- Modify: `backend/app/main.py` (include router)
- Test: `backend/tests/test_recommendations_api.py`

**Interfaces:**
- Consumes: `get_current_user`, `get_bearer_token`, `SupabaseDataClient`, `load_profile_options` (Task 2); `recommend` and `ScoredResource` (Task 3).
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

Load preferences; 404 when absent. Load all `roadmap_steps` and `resources`, pass them with preferences to `recommend(..., now=datetime.now(timezone.utc))`, select the template matching the saved goal, and return the pinned response shape. Use `load_profile_options` for template metadata rather than duplicating goal titles.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `cd backend && .\.venv\Scripts\python -m unittest tests.test_recommendations_api -v`
Expected: PASS.

- [ ] **Step 5: Record the change**

Append result to the progress ledger.

---

### Task 5: Frontend profile form

**Files:**
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/features/profile/types.ts`
- Create: `frontend/src/features/profile/validation.ts`
- Create: `frontend/src/features/profile/validation.test.ts`
- Create: `frontend/src/features/profile/ProfilePage.tsx`
- Modify: `frontend/src/app/routes.tsx`
- Modify: `frontend/src/features/dashboard/DashboardPage.tsx`
- Modify: `frontend/src/features/placeholder/PlaceholderPage.tsx` (phase labels for roadmap/resources)

**Interfaces:**
- Consumes: `useAuth().getAccessToken()` from `AuthProvider.tsx`; `ProfileResponse` shape from Task 2.
- Produces: `apiFetch<T>(path: string, getAccessToken: () => Promise<string | null>, init?: RequestInit) -> Promise<T>`; `PreferenceDraft`, `ProfileOptions`, `ProfileResponse` TypeScript types; `validateProfile(draft: PreferenceDraft, options: ProfileOptions): Record<string, string>`.

- [ ] **Step 1: Write the failing validation tests**

In `frontend/src/features/profile/validation.test.ts`, assert:
- Missing goal, level, format, language, budget each produce a field error.
- `weekly_hours` outside 1–40 and non-integer values are rejected.
- A `known_skills` key not in `options.skills_by_goal[draft.goal]` is rejected; valid keys pass.
- A completely valid draft returns `{}`.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd frontend && npx vitest run src/features/profile/validation.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement types, api helper, and validation**

Mirror the backend constraints exactly. `apiFetch` adds `Authorization: Bearer <token>` when a token exists and throws on non-2xx with the response detail. No new dependency.

- [ ] **Step 4: Implement `ProfilePage` and wire routes**

Render: a "Step 3 of 4" progress indicator; labelled controls for all seven fields; `known_skills` as a checkbox checklist derived from `options.skills_by_goal[goal]`; inline errors plus a focusable `role="alert"` error summary with links to invalid fields (pattern from `AuthForm.tsx:62-83`); loading, empty (no saved profile), error, and success states; a "View recommendations" link that appears only after a successful save. Fetch `GET /api/profile` on mount. `PUT /api/profile` on submit. Add the real `/profile` route; leave `/recommendations` as the placeholder until Task 6 creates the page; update dashboard links to `/profile` and `/recommendations`; change roadmap/resources placeholder phase labels to `"3"`.

- [ ] **Step 5: Run tests, build, and lint**

Run: `cd frontend && npx vitest run && npm run build && npm run lint`
Expected: all PASS.

- [ ] **Step 6: Record the change**

Append result to the progress ledger.

---

### Task 6: Frontend recommendations page

**Files:**
- Create: `frontend/src/features/recommendations/types.ts`
- Create: `frontend/src/features/recommendations/present.ts`
- Create: `frontend/src/features/recommendations/present.test.ts`
- Create: `frontend/src/features/recommendations/RecommendationsPage.tsx`
- Modify: `frontend/src/app/routes.tsx` (replace placeholder with real page)

**Interfaces:**
- Consumes: `apiFetch` (Task 5); `GET /api/recommendations` response shape (Task 4).
- Produces: `RecommendationResponse`, `RecommendationItem` types; `buildReasonLines(item: RecommendationItem): string[]` that pairs each positive breakdown entry with its reason in `WEIGHTS` order.

- [ ] **Step 1: Write the failing test**

In `present.test.ts`, assert `buildReasonLines` returns one line per positive breakdown key in the fixed order `goal, skill_gap, level, time, format, budget`, skips zero-valued keys, and preserves the backend's reason text verbatim.

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd frontend && npx vitest run src/features/recommendations/present.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement types, helper, and page**

Page states: loading skeleton-ish text with `aria-busy`; empty state when `items` is empty ("No verified resources match this profile yet" plus a link back to `/profile`); error state with retry; success list of cards showing title, provider, level, estimated hours, free/paid label, total score, reason lines, and the canonical URL as an external link with `target="_blank" rel="noopener noreferrer"`. Also render the ordered template steps as read-only context. Keep `design.md` tokens and no shadows/gradients.

- [ ] **Step 4: Run tests, build, and lint**

Run: `cd frontend && npx vitest run && npm run build && npm run lint`
Expected: all PASS.

- [ ] **Step 5: Record the change**

Append result to the progress ledger.

---

### Task 7: Documentation and final verification

**Files:**
- Modify: `Context and doc/STEP_BY_STEP_PROCESS.md`
- Modify: `Context and doc/PROGRESS.md`
- Create: `Context and doc/PHASE_2_REPORT.md`

**Interfaces:**
- Consumes: results from Tasks 1–6.

- [ ] **Step 1: Reconcile the stale process doc**

Rewrite `STEP_BY_STEP_PROCESS.md` so its phase order matches `phase.md`: Phase 2 contains profile + recommender together; Phase 3 contains resources library, AI mentor, roadmap/progress.

- [ ] **Step 2: Run the full verification set**

Run all of:
- `cd backend && .\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v`
- `cd backend && .\.venv\Scripts\python -m compileall app`
- `cd frontend && npx vitest run`
- `cd frontend && npm run build`
- `cd frontend && npm run lint`
- `cd frontend && npm audit --audit-level=high`

Expected: all PASS with no high vulnerabilities.

- [ ] **Step 3: Re-confirm seeded URLs**

Fetch each of the seven seeded URLs and confirm it resolves to the intended resource. Record the check date. If any fails or redirects to an unrelated page, remove that row from the migration and re-run Task 1's test.

- [ ] **Step 4: Write the Phase 2 report**

Record exact commands, pass counts, decisions, verified URLs and dates, what remains unverified (live Supabase/RLS, PNG visual parity, real-browser responsive checks, git commits), and the Phase 2 exit-criteria verdict.

- [ ] **Step 5: Update progress**

Set current phase to Phase 2 complete, add decisions, test log, and open gaps to `PROGRESS.md`.

---

## Self-review notes

- Spec coverage: goals 1–6 map to Tasks 2/3/4/5/6; all five Review Focus risks have owning tests; non-goals are absent from the tasks.
- Type consistency: `PreferenceInput`/`PreferenceRecord` → `PreferenceDraft`/`ProfileResponse`; `ScoredResource` → `RecommendationItem`; seed skill keys are identical in Tasks 1, 2, and 5.
- No new dependency is introduced anywhere; PostgREST uses `httpx` already pinned in `backend/requirements.txt`.
