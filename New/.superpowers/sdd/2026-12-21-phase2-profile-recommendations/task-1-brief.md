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

## Global constraints that bind this task

- No invented URLs, counts, ratings, durations presented as measured facts, certificates, or placements. Only the seven URLs above with `last_verified_at = 2026-12-21`.
- RLS owner-only policies; no client writes to `id`, `profile_id`, or timestamps. No service-role key.
- UTC timestamps in storage.
- Python tests use stdlib `unittest`; no new dependencies.
- Git is unavailable: do not commit. Replace the "Record the change" step with a ledger entry at `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md`.
