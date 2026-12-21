# Task 3 report — Pure deterministic recommender

**Status:** DONE_WITH_CONCERNS  
**Commits:** none (Git unavailable; per task instructions).  
**Scope:** pure stdlib scorer and focused `unittest` coverage. No database/API imports or integration changes.

## Files changed

- `backend/app/services/recommender.py` — added `WEIGHTS`, `MAX_VERIFICATION_AGE_DAYS`, frozen `ScoredResource`, and deterministic `recommend`.
- `backend/tests/test_recommender.py` — added in-memory tests using a fixed injected `now`.
- `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md` — appended the task result.
- `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/task-3-report.md` — this report.

## Behavior delivered

- Exact six component weights, ordered breakdown and positive component reasons.
- Roadmap-skill intersection against `known_skills`; level, time, format, and budget scoring.
- Exclusions for inactive, unverified/unparseable/stale resources and paid resources under `free_only`.
- ISO-8601 verification dates normalized to UTC and evaluated relative to injected `now`; exactly 365 days old remains eligible.
- Stable component-priority and canonical-URL tie-breaking, top-five cap, and honest shorter results.

## TDD evidence

### RED — tests first

Command (from `backend`):

```text
.\.venv\Scripts\python -m unittest tests.test_recommender -v
```

Result before `recommender.py` existed: **FAIL**, as expected — `ModuleNotFoundError: No module named 'app.services.recommender'`.

### GREEN — focused recommender tests

Same command after implementation:

```text
Ran 10 tests in 0.002s
OK
```

Covered the exact weight contract, full score and reason order, known and unmet skills, all level/time/format/budget cases, hard exclusions, verification cutoff, non-matching goal eligibility, score tie priority, URL ordering, and result cap.

### Full backend suite — run once

Command (from `backend`):

```text
.\.venv\Scripts\python -m unittest discover -s tests -v
```

Result:

```text
Ran 33 tests in 1.630s
OK
```

## Self-review

- The module imports only Python standard-library modules and is deterministic for the supplied `now`.
- Breakdown order is derived from `WEIGHTS`; sorting explicitly follows the required score/component/URL order.
- Tests use small inline dictionaries and no migration/database fixtures or real clock.
- No commits were created.

## Concerns / spec ambiguity

1. The brief says reasons are only for positive components, but its known-skill test explicitly requires a reason that the resource covers no unmet skill while `skill_gap` is zero. To satisfy that concrete test, the scorer emits `Covers no unmet skill` for an all-known tagged resource. That one informational reason corresponds to a zero component and may need a frontend presentation decision.
2. The scorer receives only `roadmap_steps` rows, whose schema identifies templates by `template_id` but does not include `goal_key`; Task 4's brief says to pass all steps. Thus the scorer computes unmet skills over the passed set. Current seeded skill keys and resource tags are goal-specific, so the current catalogue intersects as intended, but future cross-goal/reused skill tags would require Task 4 to pass the selected template's steps (or provide a goal-to-template mapping).
3. Live Supabase/RLS behavior and API integration were not checked; they are outside this pure-function task. No compileall/lint command was requested or run.
