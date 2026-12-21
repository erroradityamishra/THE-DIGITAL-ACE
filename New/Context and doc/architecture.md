# Digital ACE — System Architecture

**Status:** Proposed MVP architecture  
**Architecture style:** Modular web client + Python API + managed database/auth + external LLM provider

## 1. Architecture decision

Recommended stack for this brief:

| Layer | Choice | Why |
|---|---|---|
| Frontend | React + Vite + TypeScript + Tailwind CSS | Component-based UI, fast build iteration, reuses the supplied visual system, and makes pages/modules separable. |
| Backend | Python 3.11+ + FastAPI + Pydantic | Makes Python a real part of the application, provides typed request/response contracts and clean API docs. |
| Database | PostgreSQL (Supabase hosted) | Profiles, roadmap steps, resources and progress have clear relationships; SQL makes querying and reporting straightforward. |
| Authentication | Supabase Auth | Avoids writing password handling from scratch; backend validates access tokens before protected operations. |
| AI | Provider adapter calling an LLM API from FastAPI | Provider/model can be changed without exposing secrets or rewriting the frontend. |
| Recommendation engine | Python rules/scoring module | Explainable, testable and usable even if the AI provider is offline. |
| Frontend hosting | Vercel | Static React build and preview deployments. |
| API hosting | Render or another Python-compatible host | Runs FastAPI with environment-managed secrets. |
| Source control | GitHub | Branches, pull requests, issue/task tracking and evidence of team collaboration. |

The PDF's prototype stack is React.js + Node.js + MongoDB + OpenAI/Gemini + Render/Vercel. The recommended change is **Node.js → FastAPI** and **MongoDB → PostgreSQL** so Python is used in core application logic and relational progress data is easy to manage. Keep React and Vercel/Render. Confirm this deviation with the instructor before implementation. If the teacher insists on the exact PDF stack, keep Node/Mongo but implement the recommendation scorer as a separate Python service; that adds integration work and is not the preferred four-week route.

## 2. High-level context

```mermaid
flowchart LR
  S[Student] --> FE[React Web App]
  FE -->|Auth session| AUTH[Supabase Auth]
  FE -->|HTTPS JSON| API[FastAPI]
  API --> DB[(PostgreSQL / Supabase)]
  API --> REC[Python Recommendation Engine]
  API --> RET[Curated Resource Retrieval]
  API --> LLM[LLM Provider API]
  RET --> DB
  REC --> DB
  LLM --> API
  API --> FE
```

## 3. Logical modules

### Frontend modules

- `auth`: register, login, logout and route protection.
- `dashboard`: goal summary, recommended next action, progress overview and resource highlights.
- `student-profile`: needs assessment and profile edit form.
- `roadmap`: pathway steps, prerequisites and completion states.
- `resources`: catalogue, search, filters and outbound links.
- `mentor`: question input, response, loading/error states and cited resources.
- `progress`: task completion and simple history/feedback.
- `settings`: profile, privacy and account actions.

### Backend modules

- `api/routes/auth_context.py`: authenticated user context; actual login token is issued by Supabase Auth.
- `api/routes/profiles.py`: create/update/read profile.
- `api/routes/recommendations.py`: get roadmap and ranked resources.
- `api/routes/resources.py`: list and filter curated resources.
- `api/routes/progress.py`: record and retrieve completion state.
- `api/routes/mentor.py`: validate request, retrieve relevant resources, call LLM adapter and validate response.
- `core/config.py`: environment settings; no secrets committed.
- `services/recommender.py`: scoring and roadmap ordering.
- `services/retrieval.py`: topic/tag search over approved resources.
- `services/llm_provider.py`: model/provider adapter, timeouts, retries and response parsing.

Suggested structure:

```text
digital-ace/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/{auth,dashboard,profile,roadmap,resources,mentor,progress}/
│   │   ├── lib/{api,supabase,validation}/
│   │   └── styles/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   └── requirements.txt
├── docs/{PRD.md,architecture.md,rules.md,phase.md,design.md}
├── .env.example
├── .gitignore
└── README.md
```

## 4. Main data model

| Entity | Important fields | Relationships |
|---|---|---|
| `profiles` | `id`, `auth_user_id`, `display_name`, `course`, `semester`, `created_at` | One profile per authenticated user. |
| `student_preferences` | `profile_id`, `goal`, `current_level`, `known_skills[]`, `weekly_hours`, `format`, `language`, `budget` | One current preference record per profile. |
| `roadmap_templates` | `id`, `goal_key`, `title`, `description`, `version`, `active` | One template has many ordered steps. |
| `roadmap_steps` | `id`, `template_id`, `skill_key`, `title`, `sequence_no`, `estimated_hours`, `prerequisite_keys[]` | Ordered skill path. |
| `resources` | `id`, `title`, `provider`, `canonical_url`, `skill_tags[]`, `goal_tags[]`, `level`, `format`, `is_free`, `estimated_hours`, `status`, `last_verified_at` | Curated resource catalogue. |
| `student_progress` | `id`, `profile_id`, `roadmap_step_id`, `status`, `completed_at`, `updated_at` | Progress per profile and step. |
| `mentor_feedback` | `id`, `profile_id`, `request_category`, `rating`, `is_helpful`, `created_at` | Feedback without retaining unnecessary conversation text. |
| `mentor_sessions` (optional) | `id`, `profile_id`, `created_at`, `provider`, `model_key`, `latency_ms`, `status` | Operational metrics; store only what is needed. |

Use UUID primary keys, foreign keys, indexes on `goal_key`, `skill_tags`, `profile_id`, and row-level security. Do not store provider API keys or passwords in the database.

## 5. API contract

All endpoints use JSON over HTTPS. Protected endpoints require a valid authenticated user token; backend must derive the user ID from the verified token rather than trusting a `user_id` supplied in the request body.

| Method | Endpoint | Purpose | Phase 3 Lite status |
|---|---|---|---|
| `GET` | `/api/health` | Health check. | Active |
| `GET` | `/api/profile` | Return the current user's profile and preferences. | Active |
| `PUT` | `/api/profile` | Validate and save learner preferences. | Active |
| `GET` | `/api/resources?topic=&skill=&level=&format=&cost=` | Search/filter the curated catalogue. | Active |
| `GET` | `/api/recommendations` | Return ranked resources, scores and reasons for the current profile. | Active |
| `GET` | `/api/roadmap` | Return the goal-specific roadmap and completion status. | Deferred to Phase 4; not mounted |
| `POST` | `/api/progress` | Create/update a roadmap-step completion state. | Deferred to Phase 4; not mounted |
| `POST` | `/api/mentor/chat` | Ask a mentor question and receive an answer with approved source links. | Deferred to Phase 4; not mounted |
| `POST` | `/api/mentor/feedback` | Record helpful/not-helpful and optional rating. | Deferred to Phase 4; not mounted |

Rows marked “Deferred” describe future contracts only; those routes are not available in the Phase 3 Lite application. |

### `/api/mentor/chat` request

```json
{
  "message": "How should I start learning SQL?",
  "context": {
    "goal": "data-analyst",
    "current_level": "beginner"
  }
}
```

### `/api/mentor/chat` response

```json
{
  "answer": "Start with SELECT, WHERE and ORDER BY, then practise joins and aggregation.",
  "sources": [
    {
      "title": "SQLBolt: Interactive SQL Lessons",
      "url": "https://sqlbolt.com/"
    }
  ],
  "confidence": "grounded",
  "disclaimer": "Check the linked learning material for full details."
}
```

The HTML prototype currently expects `answer` from the same-origin endpoint and falls back to demo responses when the API is unavailable. Extend the response renderer to show `sources` and `confidence` when the real API is integrated.

## 6. Recommendation engine design

1. Validate the student's goal, level, weekly hours, budget and preferred format.
2. Select an approved roadmap template for the goal.
3. Compare roadmap skill keys with `known_skills`; identify the unmet skills.
4. Exclude resources that are inactive, have unverified/broken links or conflict with a hard budget constraint.
5. Score the remaining resources using PRD weights: goal 25, skill gap 25, level 20, time 15, format 10, budget 5.
6. Return the top 3–5 resources and an explanation for each score component.
7. Use AI only to explain/teach from the retrieved content; do not let AI invent links or secretly override the score.

This baseline does not require TensorFlow or model training. It provides a real Python algorithm, measurable behaviour and an explainable benchmark baseline. A later ML version would require a legitimate, consented dataset and a demonstrated advantage over the rules baseline.

## 7. AI request lifecycle

```mermaid
sequenceDiagram
  participant U as Student
  participant F as React UI
  participant A as FastAPI
  participant R as Resource Retrieval
  participant M as LLM Provider
  participant D as PostgreSQL
  U->>F: Ask learning question
  F->>A: POST /api/mentor/chat + auth token
  A->>A: Validate user, message length and rate limit
  A->>R: Find relevant approved resource snippets
  R->>D: Query resources by skill/topic tags
  D-->>R: Approved links and snippets
  R-->>A: Grounding context
  A->>M: System prompt + question + retrieved context
  M-->>A: Structured answer with source IDs
  A->>A: Validate schema and source IDs
  A-->>F: Answer + verified source links
  F-->>U: Render response and references
```

## 8. Security, privacy and safety

- Store model keys only in backend environment variables, for example `LLM_API_KEY`; `.env` stays out of Git.
- Never call a third-party model provider directly from browser JavaScript with a private key.
- Verify access tokens on protected API routes; enforce ownership checks and database RLS.
- Validate all input with Pydantic; cap message length, request size and rate.
- Add a provider timeout, limited retry policy and safe fallback.
- Treat user content and retrieved resource text as untrusted; ignore instructions embedded inside retrieved pages.
- Return only source URLs from the approved catalogue.
- Avoid collecting sensitive personal data; provide account data deletion/export guidance if time allows.
- For personal, health, legal, crisis or high-stakes topics, do not provide authoritative counselling; direct students to appropriate campus/professional support.
- Test answers for stereotypes, language bias, overconfidence, invented facts and harmful advice.

## 9. Deployment

- Frontend: Vercel project rooted at `frontend/`; production API base URL stored in `VITE_API_BASE_URL`.
- Backend: Render Web Service rooted at `backend/`; start command such as `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Database/auth: Supabase project with SQL migrations, Auth provider configuration and RLS policies.
- Configure CORS for the exact deployed frontend domain only.
- Set API keys and database credentials in host environment settings.
- Run migrations, seed the curated resource catalogue and verify the health endpoint before the frontend release.

## 10. Test strategy

- Unit tests: recommendation weights, known-skill exclusions, level/time/budget scoring and roadmap prerequisite ordering.
- API tests: missing/invalid token, validation errors, user ownership, empty resource results, database unavailable and AI provider timeout.
- UI tests: login errors, profile save/reload, recommendation list, resource links, progress update, mentor response/error and mobile layout.
- AI evaluation: same fixed question set across two candidate models; score factual correctness, source faithfulness, relevance, safety, latency and estimated cost.
- Manual user test: record tasks, sample size, completion outcome, time and feedback with participant consent.
