# Digital ACE — Engineering and Vibe Coding Rules

These rules apply to team members and every AI coding agent working in this repository.

## 1. Product rules

1. Build for the defined student problem, not for a list of fashionable technologies.
2. Treat `PRD.md` as the product source of truth and `phase.md` as the delivery order.
3. P0 requirements come before stretch features. Do not add collaboration rooms, push notifications, TensorFlow training or extra dashboards while authentication, profile, recommendations, mentor and progress are incomplete.
4. Keep student recommendations understandable. Always show why an item was recommended.
5. A resource link must exist in the curated catalogue and be verified before it is surfaced as a trusted recommendation.
6. Never present concept-deck targets, sample quotes or mock activity as measured user research.

## 2. AI-assisted coding workflow

1. Before editing, read `README.md`, `PRD.md`, `architecture.md`, `phase.md` and `design.md`.
2. Inspect the current repository and the affected files before proposing a change. Do not assume the code matches an old prompt.
3. Work on one small vertical slice per task. First write a short plan, then edit, run checks, show the diff and summarise what changed.
4. Do not rewrite the whole application or replace the chosen stack unless the team explicitly approves an architecture change.
5. Do not delete existing behaviour, assets, routes or data without explaining the impact and getting team approval.
6. AI-generated code must be reviewed by a human team member. The team owns every line submitted.
7. Do not accept a claim that a feature works unless the agent ran the relevant test or the team manually verified it.
8. When a command fails, inspect the actual error and fix the root cause. Do not hide failures by removing tests or disabling type checks.
9. Keep prompts, key decisions, model/provider versions, test outcomes and important iterations in the team log for the project demonstration.

## 3. Code quality

- Use small, single-purpose React components and Python service functions.
- Use TypeScript types for frontend data and Pydantic schemas for API boundaries.
- Keep business logic out of JSX components and route handlers where possible.
- Keep recommendation weights in one named configuration object/module; do not duplicate numeric weights.
- Use explicit names (`student_profile`, `resource_score`) rather than ambiguous names (`data`, `x`, `temp`).
- Handle loading, empty, error and success states for every asynchronous screen.
- Validate input on both frontend and backend; backend validation is authoritative.
- Use UTC timestamps in storage and render them in local time.
- Add comments only where they explain a non-obvious decision; do not narrate every line.
- Avoid unnecessary dependencies; document any dependency that adds security, licence or deployment impact.

## 4. API and secrets

1. No API key, service-role key, database password or secret may appear in `index.html`, React source, browser storage, screenshots, commit history or public logs.
2. Model-provider requests must pass through FastAPI.
3. Use `.env.example` with placeholder values only. `.env` must be ignored by Git.
4. Do not trust `user_id` from request JSON. Derive identity from the verified auth token.
5. Apply timeouts, bounded retries, input limits and basic per-user rate limiting to AI endpoints.
6. Do not log full student prompts or personal profile fields unless the user has explicitly consented and the data is necessary.
7. Sanitize user-generated strings before inserting them into HTML. Prefer React text rendering over raw HTML injection.

## 5. AI response and recommendation rules

- The rules-based recommender is the baseline and must work without an LLM.
- Every recommendation must have a score, a short reason, a level, an estimated time and a verified source link.
- Do not use a model-generated URL as a clickable resource unless it matches a URL in the approved resource catalogue.
- The AI mentor must use retrieved/approved content when making course-specific recommendations and must cite the supplied source.
- When no good source is available, say so; offer a safe next step instead of guessing.
- Do not promise grades, jobs, placements, certificates, salaries or guaranteed outcomes.
- Evaluate model outputs for accuracy, groundedness, fairness, language clarity, latency and cost.
- Do not train a model on student data for this project.

## 6. Git and collaboration

- `main` must stay deployable.
- Use branches such as `feat/student-profile`, `feat/recommender`, `fix/mentor-timeout`.
- One focused pull request per feature; include screenshots for UI changes and tests for logic/API changes.
- At least one teammate reviews each pull request; author cannot be the sole reviewer.
- Resolve conflicts deliberately; never force-push over another member's work.
- Commit messages should describe the change: `feat: add learner profile form` or `fix: validate recommendation budget filter`.
- Keep issues/tasks owned by one person and add acceptance criteria before implementation.

## 7. Definition of done

A task is done only when:

- the relevant requirement and acceptance criteria are met;
- happy path, empty state and failure path are handled;
- tests/checks have run and results are recorded;
- no secrets or fake research data are introduced;
- accessibility and responsive layout are checked for UI work;
- documentation or environment examples are updated where needed;
- the diff is reviewed by a teammate and merged through Git.
