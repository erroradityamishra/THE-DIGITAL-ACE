# Slice A — Resource Library + Profile Persistence Report

## Delivered

- Replaced profile/preferences upserts with read-first insert-or-update behavior. New profiles and preferences are inserted; existing preferences are patched using `profile_id` only as the filter and only mutable preference fields in the body. Existing profile identity and display fields are left unchanged. No immutable grants or migrations were broadened.
- Added authenticated `GET /api/resources` with `topic`, `skill`, `level`, `format`, and `cost` filters. It reads catalogue rows, returns only active resources verified within 365 days, validates HTTPS catalogue URLs and row data, and returns provider, level, estimated hours, format, cost, tags, canonical URL, and verification date.
- Added safe 502 responses for malformed catalogue/profile data and sanitized Supabase failures. No service-role key or dependency was added.
- Added focused resource API and persistence/client tests.

## Verification

- Focused backend tests: **22 passed** (`test_resources_api`, `test_profile_api`, `test_supabase_data`).
- `python -m compileall -q app tests`: **passed**.
- Full backend suite: **51 tests run; 49 passed, 1 failed, 1 errored**. Both outstanding issues are in the pre-existing recommendations tests, outside Slice A and unchanged here:
  - `test_malformed_saved_preferences_return_bad_gateway` raises `TypeError` because its helper passes `pref_rows` twice.
  - `test_returns_ranked_goal_recommendations_and_selected_template` expects a nonmatching-goal resource, while the existing recommendations route filters resources to the selected goal.

## Limits

Live Supabase/RLS behavior was not exercised; tests use mocked data access. Freshness follows the existing 365-day recommendation rule. The two unrelated recommendations test failures remain for the integration pass to resolve or document.
