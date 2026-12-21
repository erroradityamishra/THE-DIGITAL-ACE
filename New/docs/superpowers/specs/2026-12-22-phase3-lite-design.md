# Phase 3 Lite — Resource Library Release Scope

**Status:** Approved by the user on 2026-12-22.

## Intent

Deliver a smaller, faster-to-verify Phase 3 release by keeping the Resource Library active and deferring the highest-risk AI Mentor and persisted Progress features. The user explicitly approved the simplified option to get a working project sooner and address deferred issues later.

## Approaches considered

1. **Ship all Phase 3 features now:** retain resources, mentor, and progress. This preserves the complete learner loop but depends on live Gemini/Supabase/RLS behavior that has not been verified and keeps the most error-prone features in the immediate release.
2. **Recommended and approved — Phase 3 Lite:** keep Phase 2 (profile/recommendations) and the verified Resource Library active; make AI Mentor, Roadmap, and Progress honest Phase 4 placeholders. Preserve their implementation files, tests, and migrations in source control for later reactivation; do not register their backend routers or imply they are live. This limits release scope without destroying completed work.
3. **Delete deferred implementations:** remove mentor/progress code and migrations entirely. This reduces repository size, but discards reviewed work and makes later resumption more expensive; rejected.

## Scope

- Keep login, profile, recommendations, and Resource Library UI/API active.
- Disable mentor and progress API router registration in the app.
- Replace Mentor, Roadmap, and Progress active routes with clearly labelled Phase 4 placeholders; preserve navigation labels so users can see those capabilities are planned, but no controls should imply they work.
- Retain the dormant mentor/progress code and SQL migrations unchanged for later reactivation. Live setup instructions must only require migrations needed by the active app (0001–0002); 0003–0004 are deferred and must not be presented as required now.
- Keep the Phase 2 resave fix and recommendation goal-tag behavior from the integrated branch.
- Update `phase.md`, `STEP_BY_STEP_PROCESS.md`, `PROGRESS.md`, README, and phase reports so the revised delivery order is explicit and honest. Mentor and Progress move to a later Phase 4 sub-scope before deployment validation; Phase 4's final deployment/evaluation tasks remain after that work.

## Non-goals

- No live Gemini integration, mentor answer generation, or mentor-chat route in the active app.
- No progress persistence UI/API or migration application in the active release.
- No deleting dormant feature code or migrations.
- No fake sample responses, resources, activity, or progress.
- No dependency additions.

## Constraints and acceptance

- Use a new branch/worktree based on the integrated Phase 3 branch; do not modify `main` or the full Phase 3 integration branch directly.
- Backend routers for mentor and progress are not included by `backend/app/main.py`; requests to those routes return 404.
- Frontend routes for mentor, roadmap, and progress render honest Phase 4 placeholders; Resource Library remains functional.
- All active async screens retain loading/empty/error/success states and existing accessibility/design rules.
- Run backend unittest + compileall and frontend Vitest/build/lint/audit; verify active route registrations and placeholder wiring with tests.
- Report that live Supabase, Gemini, and browser behavior remain unverified; do not claim a live deployment.
