# Digital ACE — Phased Implementation Plan

**Delivery constraint:** 4 weeks, 5 members. The six milestone headings in the pasted dashboard are compressed into four delivery weeks. Build in the order below so the app has a working end-to-end slice early.

## Phase 0 — Repository, scope and proof of problem (Day 1–2)

**Goal:** Agree what is being built and make the repo safe to work in.

- Read and approve the PRD and architecture.
- Confirm the official course label (PDF says MSE-1; HTML says MSE-2), roster and faculty-approved stack.
- Create GitHub repo, branches, issue board and README.
- Move the supplied HTML and assets into a reference folder; identify missing assets.
- Conduct short interviews/task observations with target students; record anonymised notes and consent.
- Freeze P0 scope and choose two initial learner goals (recommended: Data Analyst and Web Developer) if time is tight.

**Exit criteria:** approved problem statement, at least five target-user touchpoints planned/recorded, accepted stack, repo and task owners.

## Phase 1 — Login and application shell (Week 1)

**Page 1: Login / Register**

- Build responsive sign-in and registration screens.
- Integrate Supabase Auth or approved backend auth; protect application routes.
- Add logout, loading, validation and error states.
- Remove demo-only authentication before deployment.

**Page 2: Dashboard shell**

- Convert the existing visual direction into reusable React layout components.
- Implement sidebar, topbar, responsive navigation, theme tokens and empty dashboard cards.
- Add dashboard entry points to Learning Profile, Roadmap and Resources.

**Exit criteria:** a real account can sign in, reach a protected dashboard and sign out; navigation works at mobile and desktop sizes.

## Phase 2 — Student requirements and recommendation engine (Week 2)

**Page 3: Student Requirements / Learning Profile**

Capture only fields used by the recommender:

- learning/career goal;
- current skill level;
- known skills;
- time available per week;
- preferred format and language;
- free-only or free/paid preference.

**Algorithm work (Python)**

- Define skill keys and prerequisite roadmap templates.
- Create a curated resource catalogue with provider, canonical URL, level, time, format, tags and last-verified date.
- Implement the weighted score in `services/recommender.py`.
- Return ranked results plus reasons and a score breakdown.
- Write unit tests for the weight totals, known-skill handling and budget/time filters.

**Exit criteria:** a saved learner profile returns a stable, explainable ranked list and the top results open valid resources.

## Phase 3 — Resource Library release slice (Week 3)

**Current Phase 3 scope: Resource Library + the Phase 2 profile-resave fix.** This is the lean release slice; it does not claim that every originally planned Phase 3 feature is complete.

**Page 4: Resource Library**

- Search and filter approved resources by topic, skill, level, format and cost.
- Show provider details and allow only verified catalogue links.
- Keep filtering grounded in the saved catalogue; do not add fallback or invented resource data.

**Phase 2 persistence correction included in this release**

- Allow existing learner preferences to be resaved without changing immutable profile identity fields or broadening database grants.

**Deferred to Phase 4 or later**

- AI Mentor and its backend endpoint.
- Roadmap view and persisted progress tracking.
- Their routes remain honest Phase 4 placeholders in this release; their implementation is retained on `feat/phase3-integration` and is not part of this branch.

**Exit criteria for this release slice:** a signed-in student can load and filter the approved Resource Library, and profile persistence regression tests cover resaving existing preferences. Live Supabase/RLS behavior remains unverified.

## Phase 4 — Deferred features, testing, validation, deployment and final demonstration (Week 4 or later)

- Implement and validate the deferred AI Mentor and Roadmap/Progress features before claiming their end-to-end loop is complete.

- Run functional tests for login, profile, ranking, resources, AI, progress and error states.
- Compare two candidate LLM configurations on the same fixed evaluation questions.
- Check hallucinations, source faithfulness, bias, language clarity, response time and cost.
- Test with at least five target students; collect consented feedback and anonymised task outcomes.
- Fix critical issues and accessibility/responsive defects.
- Deploy frontend, FastAPI backend and database; test production URLs and CORS.
- Prepare architecture diagram, PRD traceability, prompt examples, test evidence, feedback summary and demo script.
- Replace every placeholder metric/quote with measured results or remove it.

**Exit criteria:** live or demonstrable deployed app, reproducible setup instructions, test report, real-user feedback and honest final metrics.

## Suggested page order (what to ask the coding agent to build)

| Order | Page / module | Build dependency | Status |
|---:|---|---|---|
| 1 | Login / Register | Auth provider and route protection | Complete |
| 2 | Dashboard | Authenticated layout and navigation | Complete |
| 3 | Student Requirements / Learning Profile | Profile schema and validation | Complete |
| 4 | Recommendations / roadmap templates | Roadmap templates + Python scoring API | Phase 2 complete; roadmap screen deferred |
| 5 | Resource Library | Curated resource catalogue | Current Phase 3 release slice |
| 6 | AI Mentor | Backend provider adapter + resource retrieval | Deferred to Phase 4 or later |
| 7 | Roadmap and Progress UI | Roadmap steps + progress persistence | Deferred to Phase 4 or later |
| 8 | Study Planner / reminders | Profile + progress | P1 |
| 9 | Collaboration Hub | Real-time infrastructure and moderation | Later |
| 10 | Advanced analytics / admin | Real usage data | Later |

## Provisional five-person work split

Assign based on each member's strengths; these are workstreams, not fixed role claims.

| Workstream | Responsibility | Shared hand-off |
|---|---|---|
| Product/research lead | User interviews, scope, acceptance criteria, faculty updates | Approved problem statement and test plan |
| Frontend lead | React shell, login/profile/dashboard, responsive design | API-ready screens and screenshots |
| Python/backend lead | FastAPI, schemas, auth validation, database endpoints | OpenAPI contract and test suite |
| AI/recommendation lead | Resource catalogue, scoring algorithm, prompts, model evaluation | Explainable recommendations and AI report |
| Integration/QA lead | Git workflow, integration, manual tests, deployment and demo evidence | Release checklist and test results |

Every member should make visible Git commits, review another person's pull request and understand the full project flow for the viva.

## Daily team rhythm

- 10-minute check-in: yesterday, today, blocker.
- Work from a ticket with acceptance criteria.
- Commit/push at the end of a meaningful task; open a PR early.
- Review integration at least once daily during Weeks 2–4.
- Keep a `DECISIONS.md` or GitHub discussion for scope/stack changes.
