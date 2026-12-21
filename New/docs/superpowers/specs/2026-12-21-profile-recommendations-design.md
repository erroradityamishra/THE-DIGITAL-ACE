# Phase 2 — Learning Profile + Explainable Recommender

**Date:** 2026-12-21
**Status:** Draft for approval
**Source order:** `rules.md` > `PRD.md` > `architecture.md` > `phase.md` > `design.md`
**Phase order authority:** `phase.md` (the older `STEP_BY_STEP_PROCESS.md` split is stale and is reconciled in this phase's doc updates)

## Context

Phase 1 delivered real Supabase auth, protected routes, verified-token backend checks, and the responsive dashboard shell. Phase 2 is the first real product slice: a student saves what they want to learn, and the app returns a stable, explainable ranked list of verified resources.

The rules-based recommender must work without an LLM (`rules.md` §5). The LLM's teaching/explanation role is Phase 3 (`AI Mentor`) and is explicitly out of scope here. This phase also does not build the Resource Library search UI, progress tracking, or study planner.

## Goals

1. A signed-in student can save and reload a learning profile with only the fields the recommender uses.
2. A saved profile returns a deterministic ranked list of at least 3 curated resources when matches exist (`PRD` FR-05).
3. Every returned item shows a total score, a per-signal breakdown, a human-readable reason, level, estimated time, and a verified source link.
4. Weights live in one named Python module and match `PRD.md` §7 exactly.
5. Backend validation is authoritative; user identity comes only from the verified token.
6. Unit tests cover weight totals, known-skill handling, level/time/format/budget scoring, hard exclusions, and stable tie-breaking.

## Non-goals (deferred)

- AI Mentor / `POST /api/mentor/chat` — Phase 3.
- Resource Library search and filter page — Phase 3.
- Roadmap completion, progress persistence, and progress indicator — Phase 3.
- Study Planner, Collaboration Hub, admin analytics — P1/Later (`phase.md`).
- Persisting a `recommendations` snapshot table: nothing in Phase 2 consumes history, and determinism already gives stability. Revisit when a history/progress feature needs it.
- `POST /api/recommendations` preview of an unsaved profile: `GET` from the saved profile is the Phase 2 contract (`architecture.md` §5). Add preview only if the saved-only flow proves awkward in testing.
- Adopting `ui-ux-pro-max`'s generic Claymorphism palette/style output: it conflicts with `design.md`. Only its accessibility findings (focusable error summary, progress indication, announced errors, ≥4.5:1 contrast) are applied.

## Decisions

### Profile fields (from `phase.md` and `architecture.md` §4)

Stored in a new `student_preferences` table, one row per profile (`profile_id` unique):

| Field | Type | Source in `phase.md` |
|---|---|---|
| `goal` | enum: `data_analyst`, `web_developer` | learning/career goal |
| `current_level` | enum: `beginner`, `intermediate`, `advanced` | current skill level |
| `known_skills` | text[] | known skills |
| `weekly_hours` | smallint 1–40 | time available per week |
| `format` | enum: `video`, `article`, `course`, `interactive`, `any` | preferred format |
| `language` | enum: `en`, `hi` | preferred language |
| `budget` | enum: `free_only`, `free_or_paid` | free-only or free/paid preference |

Two initial goals only, per `phase.md` Phase 0 freeze and `PRD.md` §7: `data_analyst` and `web_developer`. Unknown enum values are rejected by Pydantic and by SQL checks.

### Weighted score (`PRD.md` §7, `architecture.md` §6)

`WEIGHTS = {"goal": 25, "skill_gap": 25, "level": 20, "time": 15, "format": 10, "budget": 5}` — total 100, defined once in `backend/app/services/recommender.py`.

Deterministic component rules:

| Signal | Rule |
|---|---|
| Goal | 25 if resource `goal_tags` contains the profile goal, else 0 |
| Skill gap | 25 if resource `skill_tags` intersects the unmet skill keys (roadmap keys minus `known_skills`), else 0 |
| Level | 20 exact match, 10 adjacent level, 0 two levels away |
| Time | 15 if `estimated_hours <= weekly_hours`, 8 if `<= 2 * weekly_hours`, else 0 |
| Format | 10 if format matches, or resource format is `any`, or profile format is `any`; else 0 |
| Budget | 5 if resource is free; 0 if paid and `budget = free_or_paid`; paid resources are hard-excluded when `budget = free_only` |

Hard exclusions before scoring: `status != 'active'`, `last_verified_at` null/older than the accepted verification window, unsupported goal/subject, and budget conflicts. These are filters, not negative scores.

Tie-break order: total score desc → `goal` desc → `skill_gap` desc → `level` desc → `time` desc → `format` desc → `budget` desc → `canonical_url` asc. Return top 5 max; return fewer honestly when fewer matches exist (never fabricate a third item).

Score breakdown and reasons are returned as structured data, e.g. `{"score": 70, "breakdown": {"goal": 25, ...}, "reasons": ["Matches your Data Analyst goal", "Covers SQL, which you haven't marked as known"]}`.

### Roadmap templates and catalogue

Seed two approved templates from `PRD.md` §7:
- **Data Analyst:** spreadsheet fundamentals → SQL → Python/data analysis → dashboarding → portfolio project.
- **Web Developer:** HTML/CSS → JavaScript → React → API integration → deploy a small project.

Each step has `skill_key`, `sequence_no`, `estimated_hours`, and `prerequisite_keys[]`. Templates/steps and resources are seeded by migration so they are queryable and later admin-manageable; the scorer is a pure function receiving plain data, so it is testable without a database.

Seed only resources whose official URL was fetched and confirmed on 2026-12-21, with `last_verified_at` recorded. Candidates confirmed reachable: `https://docs.python.org/3/tutorial/`, `https://sqlbolt.com/`, `https://learn.microsoft.com/en-us/training/powerplatform/power-bi/`, `https://support.microsoft.com/en-us/excel`, `https://react.dev/learn`, `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide`, `https://developer.mozilla.org/en-US/docs/Learn`. Implementation must re-confirm each URL lands on the intended learning resource before seeding; drop any that do not. `estimated_hours` is a curator's estimate, not a measured statistic. No invented counts, ratings, durations presented as facts, or placement claims.

The scorer's unmet-skill set comes from the selected template's steps minus `known_skills`; `known_skills` is constrained to that template's skill keys so stale/free-text skills cannot silently distort the score.

### API contract (`architecture.md` §5)

| Method | Path | Behaviour |
|---|---|---|
| `GET` | `/api/profile` | `{profile, preferences}`; `preferences: null` until first save |
| `PUT` | `/api/profile` | Validate + upsert preferences for the token's user; 200 with saved record, 422 on invalid input |
| `GET` | `/api/recommendations` | 404 if no saved profile; else `{goal, template, items[], generated_at}` deterministic result |

`user_id` is never read from the request body. Reuse the Phase 1 verified-token dependency in `backend/app/api/routes/auth_context.py`. Missing/invalid token → 401. Another user's data is unreachable via RLS.

### Database (`supabase/migrations/0002_profile_recommendations.sql`)

- `student_preferences`: uuid PK, `profile_id` unique FK to `profiles`, enums/checks as above, `created_at`, `updated_at` (UTC).
- `roadmap_templates`, `roadmap_steps`, `resources`: as per `architecture.md` §4, with seed inserts.
- RLS: `student_preferences` owner-only via `auth.uid() = profiles.auth_user_id`, following the exact Phase 1 policy pattern; catalogue tables get read-only `select` for `authenticated` and no write grants to clients.
- Column-level grants: `insert` on `profile_id` plus the seven preference fields; `update` only on the seven preference fields; no client writes to `id` or timestamps. `profile_id` must be insertable so a bearer-token PostgREST upsert can work; the RLS `WITH CHECK` subquery is the ownership guard, so a user can only insert a `profile_id` that resolves to their own `auth.uid()`. `service_role` remains the only writer for seeded catalogue tables.

### Frontend (`design.md` tokens)

- `/profile` — Page 3 form with all seven fields, progress indicator ("Step 3 of 4"), inline field errors plus a focusable error summary at the top that links to invalid fields, and save/loading/success/error states.
- `/recommendations` — ranked list cards showing score, breakdown, reason, level, estimated time, and an external link that opens the verified catalogue URL with `rel="noopener noreferrer"`. Empty state explains that a profile is required; error state offers retry.
- Wire the existing dashboard entry points from Phase 1 to these routes.
- Visual identity stays `design.md`: Space Grotesk/Inter, `#F7F7F2` canvas, `#101114` ink, mint `#7CFFB2` accent, pill controls, 20px cards, no shadows/gradients. WCAG AA contrast, visible focus, keyboard operability, reduced motion.

## Implementation outline

1. Migration + seed (schema, RLS, grants, templates, verified resources).
2. Backend: Pydantic schemas, profile routes, verified-token dependency reuse, `services/recommender.py` (pure scorer), `api/routes/recommendations.py`.
3. Backend tests: stdlib `unittest` for scorer + API contract; no new dependency.
4. Frontend: TypeScript types, profile form, recommendations view, route wiring, tests with existing `vitest`.
5. Docs: rewrite `STEP_BY_STEP_PROCESS.md` to match `phase.md`, update `PROGRESS.md`, write `PHASE_2_REPORT.md` after verification.

## Verification

- Backend: `python -m unittest discover -s tests -p "test_*.py"`, `python -m compileall app`.
- Frontend: `npm test -- --run`, `npm run build`, `npm run lint`, `npm audit --audit-level=high`.
- Manual/HTTP: GET/PUT profile and GET recommendations on the local server with a mocked verified token path; confirm 401/404/422 behaviour.
- Confirm every seeded URL resolves to the intended resource; record the check date.
- Record results in `PHASE_2_REPORT.md` and `PROGRESS.md`. If Supabase credentials are still absent, state plainly that live RLS/persistence was not exercised.

## Risks / open items

- Supabase credentials absent → live persistence/RLS remains unverified; migration is delivered but unapplied.
- Design PNGs not image-viewable in this session → visual sign-off is against `design.md` tokens only.
- No browser tool → 360px/1440px screenshots are not produced; responsive behaviour is checked in code/tests only.
- Git unavailable → no commits; all changes remain uncommitted.
- Unresolved from earlier: timeline (4-week compressed vs PRD 4–6 weeks), MSE-1 vs MSE-2 course label, official roster/leader mapping. None blocks Phase 2.

## Resolved implementation decisions (builder check, 2026-12-21)

1. **DB access:** backend calls Supabase PostgREST over the existing `httpx` dependency with the verified user's bearer token and anon key. RLS is the ownership boundary. No service-role key, no new DB driver. `auth_context.py` gains `get_bearer_token()` (header parsing only; verification still happens once in `get_current_user`).
2. **Profile row:** no `auth.users` trigger. `GET /api/profile` returns `{"profile": null, "preferences": null, "options": ...}` when no row exists. `PUT` first upserts the `profiles` row (`auth_user_id` from token, defaults for the rest), then upserts preferences.
3. **Exclusions and freshness:** hard filters are `status != 'active'`, `last_verified_at` null or older than `MAX_VERIFICATION_AGE_DAYS = 365` (UTC, from request time), and paid resources when `budget = free_only`. A resource whose goal tag does not match still scores 0 and may appear. "Unsupported subject" is enforced at seed time, not as a runtime filter.
4. **Known skills:** `GET /api/profile` includes `options.skills_by_goal` from the seeded roadmap steps. The form shows a checklist for the selected goal. `PUT` rejects keys not in that goal's template with 422; changing goal surfaces stale keys as a validation error rather than silently clearing them.
5. **Response shape:** `GET /api/recommendations` returns `goal`, `template` (`id`, `title`, ordered `steps`), `items`, `generated_at`. Each item carries `id`, `title`, `provider`, `canonical_url`, `level`, `format`, `is_free`, `estimated_hours`, `score`, ordered `breakdown` keys (`goal`, `skill_gap`, `level`, `time`, `format`, `budget`), and `reasons` in the same order as positive breakdown entries. One response is sufficient for the page.
6. **Routes:** Phase 2 makes `/profile` and `/recommendations` real. Dashboard links point to those two. `/roadmap`, `/resources`, `/mentor`, `/progress`, `/career`, `/settings` remain placeholders; roadmap/resources labels are corrected to Phase 3.

## Pre-flight fix (Phase 1 regression found during planning)

`backend/app/core/config.py` used `parents[2]` (which resolves to `backend/.env`) while `.env.example` and Vite `envDir: '..'` use the repo root. Corrected to `parents[3]` and updated `backend/tests/test_env_config.py`; backend unittest suite passes (7 tests). The earlier "final" re-review reported `parents[3]` incorrectly and its test asserted the wrong literal, so this gap was not caught.

## Rejected alternative

`STEP_BY_STEP_PROCESS.md` proposed splitting the learner profile and recommender into separate phases. `phase.md` groups them in Phase 2 with a single exit criterion ("a saved learner profile returns a stable, explainable ranked list"). Splitting would produce a profile that cannot demonstrate value and a recommender with no saved input, so `phase.md` was chosen. The stale doc is updated to match.
