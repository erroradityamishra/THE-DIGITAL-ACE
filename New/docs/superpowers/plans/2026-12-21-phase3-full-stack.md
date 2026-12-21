# Phase 3 — Resources, AI Mentor, and Progress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. This plan is intentionally split into isolated worktree slices, followed by one integration/review pass.

**Goal:** Complete the Phase 3 learner loop: browse verified resources, ask a grounded mentor question, mark roadmap progress, and reload the saved progress.

**Architecture:** Four isolated branches implement independent slices against the current Phase 2 API contracts. The integration branch merges them, resolves shared route/type/schema conflicts, fixes the deferred Phase 2 profile-resave path, and runs the full verification suite before pushing `main`.

**Tech Stack:** Existing React/Vite/TypeScript/Tailwind, FastAPI/Pydantic/httpx, Supabase PostgREST/RLS, Gemini backend-only. No new dependency without explicit approval.

**Spec:** `Context and doc/phase.md`, `Context and doc/rules.md`, `Context and doc/PRD.md`, `Context and doc/architecture.md`, `Context and doc/design.md`

## Global Constraints

- Do not invent resources, URLs, activity, progress, metrics, credentials, or mentor citations.
- Only approved catalogue URLs may be clickable; mentor source URLs must come from approved catalogue records.
- Backend identity comes only from the verified bearer token; never trust request `user_id`.
- Gemini/API keys remain server-side; mentor input is bounded, validated, timed out, rate-limited per user, and returns graceful provider errors.
- RLS is owner-only for student data; catalogue reads are approved read-only data.
- Every async screen has loading, empty, error, and success states; visible focus, keyboard controls, WCAG AA contrast, reduced motion.
- Existing profile resave must not submit immutable conflict keys during update; no broad immutable-column grants.
- No frontend fake fallback data. If a live API is unavailable, show an honest setup/error state.
- Git worktrees are isolated; each slice commits on its branch. Integration merges only reviewed, tested slices.

## Parallel Slices

### Slice A — Resource Library + Phase 2 persistence fix

**Branch:** `feat/phase3-resources`

- Fix existing profile/preferences resave using insert-vs-update semantics compatible with current grants/RLS.
- Add resource filtering API: `GET /api/resources?topic=&skill=&level=&format=&cost=` over approved catalogue records.
- Validate query values, preserve verified URL fields, return provider/level/time/format/cost/tags/verification date.
- Add backend tests for filters, empty results, malformed catalogue rows, auth, and first/subsequent profile saves.

### Slice B — AI Mentor

**Branch:** `feat/phase3-mentor`

- Add `POST /api/mentor/chat` through FastAPI.
- Validate bounded message input and optional context; derive user identity from token.
- Retrieve relevant approved resources/snippets; call Gemini through a small server-side adapter using timeout and bounded retry/rate limit.
- Return structured `{answer, sources, confidence}`; reject model-generated links not in the approved catalogue; graceful provider/unavailable errors.
- Add tests with mocked provider/data client for grounding, source allowlist, validation, timeout, rate limit, and provider error.

### Slice C — Roadmap + Progress

**Branch:** `feat/phase3-progress`

- Add `GET /api/roadmap` and `POST /api/progress` using the selected profile template.
- Add owner-only progress storage migration/RLS for roadmap-step completion; no cross-user access.
- Return ordered steps, completion state, percentage, and next suggested action.
- Validate step IDs/status and prevent updates to steps outside the selected roadmap.
- Add tests for empty progress, completion update/reload, invalid step, auth, and ownership.

### Slice D — Frontend Phase 3 screens

**Branch:** `feat/phase3-frontend`

- Add Resource Library page with search/filter controls and honest loading/empty/error/success states.
- Add AI Mentor page with bounded form, source cards, provider error state, and no fabricated fallback answer.
- Add Roadmap/Progress page with ordered steps, accessible completion controls, progress indicator, and next action.
- Use existing `apiFetch`, auth, tokens, responsive shell, focus/error patterns. Wire routes without changing backend files.
- Add pure presentation/validation tests; use API response types matching Slices A–C.

## Integration Agent

**Branch:** `integration/phase3-full`

1. Merge Slices A–D in dependency order; resolve shared `routes.tsx`, API helper/types, migration, and docs conflicts.
2. Verify Phase 2 profile resave against grants and update tests if needed.
3. Run backend unittest/compileall and frontend Vitest/build/lint/audit.
4. Review all source URLs and mentor-source allowlisting; run security/contract checks.
5. Update `STEP_BY_STEP_PROCESS.md`, `PROGRESS.md`, `PHASE_3_REPORT.md`, and README status.
6. Push `main` only after all checks pass and no Critical/Important review findings remain.

## Acceptance Criteria

- Resource filters return only approved catalogue records and valid verified outbound links.
- Mentor answers are grounded in retrieved approved sources, cite them, and fail safely when Gemini is unavailable.
- Roadmap progress survives reload for the authenticated owner.
- Existing learner profiles can be saved more than once without losing fields or violating grants.
- Frontend routes have all required async states and accessible controls.
- Full automated checks pass; live Supabase/Gemini/browser checks are documented if credentials/tools remain unavailable.
