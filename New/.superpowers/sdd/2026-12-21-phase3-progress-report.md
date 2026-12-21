# Phase 3 Slice C — Roadmap and Progress

**Status:** Implemented; automated checks for this slice pass. Live Supabase/RLS behavior remains unverified because no live project credentials were used.

## Delivered

- Added `GET /api/roadmap` and `POST /api/progress`, reusing the verified bearer-token dependencies and the existing anon-key + user-token PostgREST client.
- The selected template is derived from the authenticated user’s saved profile preferences. Roadmap steps are ordered by sequence and include their current status, completion percentage, and next incomplete step.
- Empty profile/preferences return an honest empty state. Progress requests accept only `completed` or `not_started`, reject unknown/out-of-roadmap step IDs and extra identity/profile fields, and use the authenticated user’s own profile ID.
- Added `0003_student_progress.sql` with owner-only SELECT/INSERT/UPDATE RLS, restricted column grants, unique profile/step state, status constraints, and completion/update timestamps. No service-role key or dependency was added.
- Added stdlib `unittest` coverage for auth, both empty states, update/reload, invalid status/step, request ownership boundaries, progress query scoping, and migration policy/grant constraints.

## Verification

- `python -m unittest tests.test_roadmap_progress_api -v` — 10 tests pass.
- `python -m unittest discover -s tests -p 'test_*.py' -v` — 54 tests run; 45 passed, with 8 errors and 1 failure in existing profile/recommendation/data-client tests outside Slice C:
  - Errors: `test_existing_profile_and_preferences_use_mutable_patch_fields_only`, `test_first_profile_save_inserts_profile_and_preferences`, `test_get_profile_maps_malformed_preference_row_to_bad_gateway`, `test_get_profile_maps_malformed_profile_row_to_bad_gateway`, `test_put_profile_preserves_existing_profile_fields`, `test_malformed_saved_preferences_return_bad_gateway`, `test_insert_posts_rows_and_requests_representation`, `test_update_patches_filtered_rows_and_requests_representation`.
  - Failure: `test_returns_ranked_goal_recommendations_and_selected_template`.
- `python -m compileall app` — passed.
- `git diff --check` — passed.

The full-suite failures occur in untouched existing files: profile tests hit mocked `MagicMock` values or uncaught Pydantic validation errors; the recommendation test helper passes duplicate `pref_rows` and its result expectation differs from current filtering; and the data-client tests call absent `insert`/`update` methods. They were left untouched to preserve Slice C scope.

## Contract notes and concerns

- POST body: `{"step_id": "<roadmap-step-uuid>", "status": "completed" | "not_started"}`. The response is the refreshed roadmap representation.
- Migration must be applied to the Supabase project before progress will persist in deployment. SQL-level behavior was checked by unit assertions, not a live database/RLS session.
- Existing backend full-suite failures remain and should be handled in their owning slice/integration pass.
