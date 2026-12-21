# Task 1 report — Database migration and verified seed catalogue

**Status:** DONE_WITH_CONCERNS
**Scope:** one new migration + one new unittest file. No application code changed. No commit (git unavailable).

## Files created

1. `supabase/migrations/0002_profile_recommendations.sql`
2. `backend/tests/test_phase2_migration.py`

## What was implemented

- `student_preferences`: exact column list/types/checks from the brief; `id uuid pk default gen_random_uuid()`, `profile_id uuid unique not null references public.profiles(id) on delete cascade`, seven preference fields, `created_at`/`updated_at timestamptz`.
- RLS enabled on `student_preferences`; three owner-only policies (`select`, `insert`, `update`) mirroring `0001_auth_profiles.sql`: `drop policy if exists` then `create policy`, `to authenticated`, ownership via `auth.uid() = (select p.auth_user_id from public.profiles p where p.id = student_preferences.profile_id)`. No delete policy.
- Grants: `revoke all` from `anon` and `authenticated` on all four tables; `grant select` on the three catalogue tables; `grant select` plus column-level `insert`/`update` on `student_preferences` restricted to the seven preference fields. No grant touches `id`, `profile_id`, or timestamps.
- `roadmap_templates`, `roadmap_steps`, `resources` tables with the specified columns/constraints (plus nullable `description` on templates and nullable `description`-free minimal columns elsewhere, per `architecture.md` §4). Catalogue tables have select-only grants and no RLS policies (so the grants remain readable).
- Seeds: 2 templates, 10 steps with exact skill keys/hours/prerequisites, 7 resources with exact URLs, tags, levels, formats, hours, `status='active'`, `is_free=true`, `last_verified_at='2026-12-21'`. All inserts are idempotent (`on conflict ... do nothing`).

## TDD evidence

### RED — Step 2 (before migration existed)

Command:
```
cd E:\Code Space\Digital Ace\Ace\New\backend
.\.venv\Scripts\python -m unittest tests.test_phase2_migration -v
```

Output (exit code 1):
```
setUpClass (tests.test_phase2_migration.Phase2MigrationTest) ... ERROR

======================================================================
ERROR: setUpClass (tests.test_phase2_migration.Phase2MigrationTest)
----------------------------------------------------------------------
Traceback (most recent call last):
  File "E:\Code Space\Digital Ace\Ace\New\backend\tests\test_phase2_migration.py", line 23, in setUpClass
    cls.migration = MIGRATION.read_text(encoding='utf-8')
                    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Program Files\Python311\Lib\pathlib.py", line 1058, in read_text
    with self.open(mode='r', encoding=encoding, errors=errors) as f:
         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Program Files\Python311\Lib\pathlib.py", line 1044, in open
    return io.open(self, mode, buffering, encoding, errors, newline)
FileNotFoundError: [Errno 2] No such file or directory: 'E:\\Code Space\\Digital Ace\\Ace\\New\\supabase\\migrations\\0002_profile_recommendations.sql'

----------------------------------------------------------------------
Ran 0 tests in 0.025s

FAILED (errors=1)
```

### GREEN — Step 4 (after migration implemented)

Same command. Output (exit code 0):
```
test_all_canonical_urls_seeded (tests.test_phase2_migration.Phase2MigrationTest.test_all_canonical_urls_seeded) ... ok
test_every_resource_seed_has_last_verified_at (tests.test_phase2_migration.Phase2MigrationTest.test_every_resource_seed_has_last_verified_at) ... ok
test_no_client_writes_to_identity_or_timestamp_columns (tests.test_phase2_migration.Phase2MigrationTest.test_no_client_writes_to_identity_or_timestamp_columns) ... ok
test_seed_statements_present (tests.test_phase2_migration.Phase2MigrationTest.test_seed_statements_present) ... ok
test_student_preferences_table_and_rls (tests.test_phase2_migration.Phase2MigrationTest.test_student_preferences_table_and_rls) ... ok

----------------------------------------------------------------------
Ran 5 tests in 0.001s

OK
```

### Regression check (self-review)

Command: `.\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v`
Result: `Ran 12 tests in 0.446s` / `OK` (includes all pre-existing Phase 1 tests).

## Test coverage notes

The five tests assert: table creation + exact `profile_id` clause, RLS enablement, named select policy whose block uses `auth.uid()` and `public.profiles`, absence of `update (id` / `update (profile_id`, presence of a positive column-level update grant for the seven fields, all three seed statements, all seven canonical URLs, and exactly seven `last_verified_at = '2026-12-21'` values in the resources seed block. Stdlib `unittest` only; no new dependencies.

## Self-review findings

- **Completeness:** all brief items present; exact URLs, skill keys, goal keys, hours, prerequisites and verification date match verbatim. No invented URLs/ratings/durations.
- **Security:** owner-only RLS via subquery on `public.profiles`; no delete policy; anon revoked everywhere; clients cannot write identity columns or timestamps; catalogue tables are select-only for `authenticated`.
- **Idempotency:** `create table if not exists`, `drop policy if exists`, and `on conflict ... do nothing` make re-application safe.
- **Style:** mirrors `0001_auth_profiles.sql` (`pgcrypto`, policy naming, grant/revoke ordering, `public.` qualification, two-space indent).
- **Quality/discipline:** no application code touched; no commit attempted; no new dependencies; no extra features.

## Concerns

1. **Spec-level gap (not a deviation from the brief): client inserts cannot set `profile_id`.** The brief and design doc (`spec` §99) require column-level `insert`/`update` limited to the seven preference fields and explicitly forbid client writes to `profile_id`, yet `student_preferences.profile_id` is `not null` with no default and no trigger/RPC is specified. Consequently a bearer-token PostgREST insert of only the seven fields will fail, and Task 2 (`PUT /api/profile` "resolves the `profile_id`, then upserts preferences") will also fail if it sends `profile_id`. This needs a controller decision: add a `before insert` trigger deriving `profile_id` from `auth.uid()` via `public.profiles`, add a SECURITY DEFINER RPC, or relax the insert grant. I did not add any of these because the brief does not request them.
2. **No live SQL execution.** Supabase credentials are absent, so the migration was not applied and RLS/persistence were not exercised against a real Postgres instance. The focused unittest checks migration text only. SQL syntax was reviewed by inspection (`insert ... select ... on conflict`, typed `array[]::text[]`, correlated policy subqueries).
3. **Extra nullable column `description`** on `roadmap_templates` was included from `architecture.md` §4 / spec §97; it is not seeded and does not affect the brief's required fields. Easy to remove if strict column parity is preferred.

## Fix note — controller ruling on concern #1 (post-report)

The controller ruled that forbidding `profile_id` in the INSERT grant made every PostgREST insert impossible, and that the existing `student_preferences_insert_own` WITH CHECK subquery is the ownership guard. Applied exactly:

- `supabase/migrations/0002_profile_recommendations.sql`: changed the client INSERT grant to
  `grant insert (profile_id, goal, current_level, known_skills, weekly_hours, format, language, budget) on public.student_preferences to authenticated;`.
  Nothing else changed: the UPDATE grant still excludes `profile_id`, `id` and timestamps remain unwritable, and the RLS insert/select/update policies are byte-for-byte unchanged.
- `backend/tests/test_phase2_migration.py`: added `test_insert_grant_includes_profile_id_but_update_grant_does_not`, asserting the exact INSERT grant includes `profile_id` and that `update (profile_id` is absent.

Commands and exact output:

```
.\.venv\Scripts\python -m unittest tests.test_phase2_migration -v
test_all_canonical_urls_seeded ... ok
test_every_resource_seed_has_last_verified_at ... ok
test_insert_grant_includes_profile_id_but_update_grant_does_not ... ok
test_no_client_writes_to_identity_or_timestamp_columns ... ok
test_seed_statements_present ... ok
test_student_preferences_table_and_rls ... ok

----------------------------------------------------------------------
Ran 6 tests in 0.002s

OK
```

```
.\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v
... (13 named tests, all ok)
----------------------------------------------------------------------
Ran 13 tests in 2.081s

OK
```

Concern #1 is resolved by this ruling. Remaining concerns: #2 (no live SQL execution / absent Supabase credentials) and #3 (optional `description` column). No commit (git unavailable).
