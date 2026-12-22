# Phase 3 Slice B — AI Mentor Report

## Delivered

- Added authenticated `POST /api/mentor/chat` with bounded message (1–1,000 characters) and bounded optional context.
- Uses the verified bearer user ID for a five-request-per-minute rate limit; loads only active catalogue records through the existing Supabase data client and retrieves up to five records by token overlap with the question/context.
- Added a server-side Gemini adapter using the existing httpx dependency, a 12-second timeout, one retry for transient failures, a server-only API key header, and bounded output tokens.
- Returns `{answer, sources, confidence}`. Source IDs must resolve to retrieved active records; source URLs come only from their HTTPS `canonical_url`. Unapproved URLs/Markdown/HTML links in the model answer are rejected.
- Maps missing configuration, provider failures and timeouts to safe 503/502/504 responses.
- Added mocked API/provider tests; no real Gemini key or external provider call was used.

## Verification

- `python -m unittest tests.test_mentor_api tests.test_mentor_provider -v` — **16 passed**.
- `python -m compileall -q app tests` — **passed**.
- `git diff --check` — **passed**.
- `python -m unittest discover -s tests -v` — **60 tests, 51 passed, 8 errors, 1 failure**. The failures are in untouched Phase 2 code/tests:
  - Errors: `ProfileApiTest.test_existing_profile_and_preferences_use_mutable_patch_fields_only`, `test_first_profile_save_inserts_profile_and_preferences`, `test_get_profile_maps_malformed_preference_row_to_bad_gateway`, `test_get_profile_maps_malformed_profile_row_to_bad_gateway`, `test_put_profile_preserves_existing_profile_fields`, `RecommendationsApiTest.test_malformed_saved_preferences_return_bad_gateway`, `SupabaseDataClientTest.test_insert_posts_rows_and_requests_representation`, `test_update_patches_filtered_rows_and_requests_representation`.
  - Failure: `RecommendationsApiTest.test_returns_ranked_goal_recommendations_and_selected_template`.
  - Observed causes are pre-existing implementation/test mismatches in those files (missing `insert`/`update`, mock setup and recommendation expectations). They are outside Slice B scope and were not changed.

## Concerns / limits

- The rate limiter is process-local; a multi-worker or multi-instance deployment needs shared storage for a globally enforced per-user limit.
- Retrieval is lightweight token overlap against catalogue metadata; the current catalogue has no resource-snippet field, so no snippet retrieval is performed.
- Live Gemini/Supabase behavior was not exercised; credentials were intentionally not used.
