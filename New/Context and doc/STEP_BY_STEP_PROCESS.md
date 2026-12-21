# Digital ACE — Step-by-Step Build Process

Source of truth (precedence): `rules.md` > `PRD.md` > `architecture.md` > `phase.md` > `design.md` > `digital_ace_learning_platform/*` visuals. `index.html` is feature/data reference only (not visual). Never resolve conflicts silently.

## 0. Pre-build (Step 1 — required before app code)
- [ ] Inventory every file in `context/` and `design/` (incl. subfolders); read every text file fully; review every design image.
- [ ] Produce Step 1 report: 5-line product summary; image-to-screen/route/phase table; conflicts/gaps/unreadable files; build plan + proposed folder structure.
- [ ] Confirm open decisions (see “Conflicts to confirm” below). **No application code before explicit approval.**
- [ ] Lock stack per `architecture.md` (or record approved deviation): React+Vite+TS+Tailwind; FastAPI+Pydantic; PostgreSQL/Supabase; Supabase Auth; Gemini via backend only; Vercel/Render. Ask before adding deps.

## 1. Workspace & foundation (Phase 0) — COMPLETE (2026-12-21)
- [x] Create repo structure (`frontend/`, `backend/`, `supabase/` or `db/`, `docs/`/context) per architecture.
- [x] Add `.env.example` (no secrets), root README (run/test/env), lint/format/test config. (CI skeleton deferred — not required to run locally; add in deploy phase.)
- [x] Create `Context and doc/PROGRESS.md` (phase status, decisions, gaps, run/test notes).
- [x] Verify: frontend build works; backend health test passes; lint config present.

## 2. Auth, roles, protected app shell (Phase 1) — COMPLETE (2026-12-21)
- [x] Supabase Auth (email/password) + profile table with `student|admin` role column.
- [x] Backend auth verification; frontend protected routes + session restore/logout. (Role guards beyond the schema column deferred — no admin screens in P1.)
- [x] App shell: sidebar/topbar/mobile nav matching design refs; loading/empty/error states.
- [ ] Seed/support first admin flow (documented, no secrets) — deferred until admin screens are required; `profiles.role` exists.
- [x] Tests: protected-route code, backend authz (missing/forged/valid token), validation, build/lint. Manual live login/logout not run (no Supabase credentials).
- [x] Update `PROGRESS.md`; stop for approval.

## 3. Student requirements and recommendation engine (Phase 2) — COMPLETE (2026-12-21)
- [x] Capture the learning/career goal, current skill level, known skills, weekly time, preferred format and language, and free-only/free-or-paid preference.
- [x] Define skill keys and prerequisite roadmap templates; curate resources with provider, canonical URL, level, estimated time, format, tags, and verification date.
- [x] Implement the deterministic weighted scorer, hard filters, stable ordering, ranked results, score breakdown, and human-readable reasons.
- [x] Add profile and recommendations APIs with validation and verified-token ownership; keep student data owner-only under RLS.
- [x] Build the profile form and recommendation cards with honest loading, empty, error, and success states.
- [x] Test profile validation and persistence contracts, scoring rules, API behaviour, authz, and verified-resource filtering.
- [x] Exit: a saved learner profile returns a stable, explainable ranked list and the top results open valid resources. (Automated checks pass; live persistence/RLS is not verified.)
- [x] Update `PROGRESS.md`; stop for approval.

## 4. Resources, AI mentor, and progress (Phase 3) — IMPLEMENTED; AUTOMATED CHECKS PASS (2026-12-21)
- [x] Resource Library: search/filter approved resources by topic, skill, level, format, and cost; show provider labels and verified outbound links.
- [x] AI Mentor: implement `POST /api/mentor/chat` through FastAPI; retrieve approved resource context; validate inputs and response shape; keep API keys server-side; handle timeouts, rate limits, and provider errors.
- [x] Roadmap and Progress: show ordered steps for the selected roadmap, persist completion, and show a small progress indicator and next suggested action.
- [x] Keep Phase 3 functionality grounded in saved profile and catalogue data; no invented links, statistics, or credentials.
- [x] Test resource filtering, mentor grounding/safety/fallbacks, roadmap/progress persistence, and the end-to-end learner loop (automated contract coverage).
- [x] Exit: a student can go from profile to recommended resources, get a mentor explanation, update progress, and still see progress after reload in automated tests.
- [x] Update `PROGRESS.md`; live Supabase/RLS, Gemini, and browser behavior remain unverified. See `PHASE_3_REPORT.md`.

## 5. Testing, validation, deployment, and final demonstration (Phase 4)
- [ ] Run functional tests for login, profile, ranking, resources, AI, progress, and error states.
- [ ] Compare candidate LLM configurations on fixed evaluation questions; check source faithfulness, bias, clarity, latency, and cost using measured results only.
- [ ] Test with target students using consented feedback and anonymised task outcomes; do not invent metrics or quotes.
- [ ] Fix critical issues and accessibility/responsive defects; check keyboard use, focus, contrast, reduced motion, and target viewport sizes.
- [ ] Deploy frontend, FastAPI backend, and database; verify production URLs, environment, and CORS.
- [ ] Prepare architecture diagram, PRD traceability, prompt examples, test evidence, feedback summary, and demo script.
- [ ] Replace placeholder metrics/quotes with measured results or remove them; update `PROGRESS.md`, runbook, known gaps, and final report.
- [ ] Exit: deployed or demonstrable app, reproducible setup instructions, test report, real-user feedback, and honest final metrics.

## UI quality bar (apply during build, web — ui-ux-pro-max informed)
- Use design tokens from `design.md` / design system (Plus Jakarta Sans, indigo primary, semantic colors) — do not substitute conflicting palettes/fonts.
- Every screen: loading, empty, error, success states; clear primary action; no dead ends.
- Forms: labels, inline validation, focusable error summary on submit failure (`role="alert"`, focus moved to summary, links to fields), retain inline errors.
- Accessibility: visible keyboard focus (`focus-visible`), no focus obscured by sticky UI (`scroll-padding`), 4.5:1 text contrast, semantic controls/labels, reduced-motion support.
- Touch/click targets >= 44px where applicable; no layout-shifting hover/press effects.
- Icons: consistent SVG set (Lucide/Phosphor/Heroicons) — no emoji as structural icons.
- No invented stats/testimonials/certifications/social proof; real data or honest empty state.

## Per-phase report template (required)
- What changed (files/features).
- What was tested (commands + manual checks).
- Known gaps / risks.
- Exact run steps.
- `context/PROGRESS.md` updated. Then wait for approval.

## Conflicts / confirmations to resolve before Phase 0
- Timeline: PRD says 4-week delivery but includes Week 5/6 milestones; `phase.md` compresses to 4 weeks — confirm the real deadline.
- Stack: master prompt allows Node.js+Express+MongoDB option, but `architecture.md`/`rules.md` specify FastAPI+Pydantic+PostgreSQL/Supabase — confirm (default to architecture).
- Course label: PRD open question lists MSE-1 vs MSE-2.
- Official Digital ACE member roster + leader mapping (or confirm placeholder/admin-managed data).
- Direction: master prompt requires stop/wait after Step 1; user also asked to “start making the fully functional” — confirm to proceed phase-by-phase after Step 1 approval.
- Design images: PNGs exist but were not viewable in this session (model image-input limitation); `code.html` references used for mapping — confirm visual sign-off from actual images.
