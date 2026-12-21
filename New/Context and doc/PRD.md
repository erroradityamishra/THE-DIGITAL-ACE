# Product Requirements Document (PRD)

**Product:** Digital ACE — AI-Powered Student Support & Learning Companion  
**Document status:** Draft v1.0 — ready for team review  
**Delivery target:** 4 weeks · 5 students · web application  
**Primary users:** College students who need a clear, realistic learning path and reliable learning resources

## 1. Executive summary

Digital ACE helps a student move from an unclear learning/career goal to a practical next step. It gathers a short learner-needs profile, maps the goal to a skill pathway, recommends vetted resources using a transparent scoring algorithm, tracks progress, and provides an AI mentor that explains concepts using approved learning material and links.

It is not intended to be a general-purpose chatbot, a job-placement promise, or a replacement for a faculty mentor. Its differentiator is the combination of **student context + explainable recommendations + curated links + an AI learning assistant** in one student-centred workflow.

## 2. Problem statement

Students often face fragmented learning information and uncertainty about what to learn next. A student may know a broad goal such as “become a Data Analyst” but not know which prerequisite skills to learn first, which resources are trustworthy, how much time a pathway needs, or how to monitor progress. Generic lists and chat answers do not reliably account for the learner's current level, known skills, available hours, format preference, or budget.

**Proposed problem statement:** College students need a simple, trustworthy way to translate a learning or career goal into a personalised sequence of skills and verified resources because scattered information and one-size-fits-all guidance make it difficult to choose the next useful action.

### Evidence already present in the supplied concept material

- The PDF's “Empathise & Discover” page (page 2) identifies the need to understand real users, context, requirements and observations before building.
- The “Define the Problem” page (page 3) frames research around WHO, WHAT, WHERE, WHEN and WHY, and shows example student pain points such as scattered information and confusion about what to do next.
- The “Brainstorm & Prioritize” page (page 4) considers an AI Study Assistant, Student Collaboration Hub, Smart Campus Organizer, Resource Recommender, Performance Tracker and Career Guidance Advisor, then selects Digital ACE as the combined student-support concept.
- The “Prototype & Develop” page (page 5) identifies personalized learning support, scheduling, collaboration, resource recommendations, progress tracking and career guidance as candidate capabilities.
- The PDF does **not** include raw interview transcripts, respondent count, survey questions, dated observations or an evidence trail for its reported percentages. Treat example quotes and numeric outcomes as draft material until the team has the underlying records.

## 3. Product vision and goals

**Vision:** Make the next useful learning step clearer, more achievable and easier to start for every student.

### Goals for the four-week MVP

1. A student can complete a needs profile in about 2–3 minutes.
2. The app produces a ranked set of relevant learning resources and a short recommended learning sequence.
3. Each recommendation explains why it matched the student's goal, skill gap, level, available time, preferred format and budget.
4. A student can open a verified resource, mark a learning step complete and see saved progress.
5. The AI mentor can answer a bounded set of learning questions and link its answer to the relevant curated sources.
6. The team can demonstrate Python logic, database/API integration, prompt engineering, model evaluation, testing, version control and deployment.

## 4. Target users and key needs

| Persona | Situation | Need | MVP response |
|---|---|---|---|
| Beginner student | Has a career goal but little clarity about prerequisites | A simple start path and beginner resources | Goal template, beginner-level filter, first 3 steps |
| Student with some skills | Knows some topics but is unsure what is missing | Recommendations that do not repeat mastered skills | Known-skills field and skill-gap ranking |
| Time-constrained student | Can study only a few hours per week | A realistic weekly workload | Time-aware ranking and adjustable weekly plan |
| Self-directed learner | Finds material across many sites | Curated and searchable links | Resource catalogue with provider, tags, level and link |

## 5. Core user journey

1. **Sign in / create account** — identify the student securely.
2. **Complete learner profile** — choose goal, current level, known skills, weekly hours, preferred format/language and budget.
3. **Review recommended path** — receive skill sequence and an explainable ranking of resources.
4. **Learn and ask** — open the external material or ask the AI mentor a question.
5. **Track progress** — mark tasks complete, revisit the path and see progress.
6. **Give feedback** — indicate whether a recommendation or AI answer was useful.

## 6. Functional requirements

### P0 — required MVP

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-01 | Student authentication | Register/login/logout through a real auth provider or backend; session is not simulated in production; protected API routes reject unauthenticated requests. |
| FR-02 | Learner-needs profile | Save goal, current level, known skills, weekly hours, format, language and budget; allow edit and reload. Do not request unnecessary sensitive data. |
| FR-03 | Goal-to-skill roadmap | Map each supported goal to a curated prerequisite sequence; show the next recommended skill and why it comes next. |
| FR-04 | Resource catalogue | Search/filter by subject, skill, level, format and cost; every result has a title, provider, verified URL, tags and last-checked date. |
| FR-05 | Recommendation engine | Return at least 3 ranked items for a supported profile when matching resources exist; include score and human-readable reasons. |
| FR-06 | AI learning mentor | Send a student question to a backend endpoint; retrieve relevant approved resource snippets; return a concise explanation and source links; gracefully handle provider failure. |
| FR-07 | Progress tracking | Student can mark roadmap steps complete/incomplete; progress persists to the database and updates on reload. |
| FR-08 | Safety and privacy | No provider secrets in frontend code/storage; validate input; rate-limit AI calls; display a clear limitation when source coverage is weak. |

### P1 — stretch only if P0 is stable

- Simple weekly study planner based on available hours.
- Reminder list inside the application (no push notifications required for MVP).
- Basic career-path cards for a small set of goals.
- Lightweight feedback/analytics dashboard for the team.

### Out of scope for this four-week MVP

- Full social network or real-time student collaboration/chat rooms.
- University ERP/LMS integration or official timetable synchronisation.
- Resume scanning, job matching, placement guarantees or automated career eligibility decisions.
- Training a custom machine-learning model from student data.
- TensorFlow model training, vector database, multi-agent orchestration or complex notification infrastructure unless P0 is complete and time remains.

## 7. Recommendation logic

Use a **hybrid and explainable** approach. A deterministic algorithm chooses and ranks curated resources; the language model explains the match and helps teach the topic. Do not ask the LLM to invent resource URLs or make opaque decisions about a student's ability.

### Resource score (0–100)

| Signal | Weight | Meaning |
|---|---:|---|
| Goal match | 25 | Does the resource support the learner's selected goal? |
| Skill-gap relevance | 25 | Does it cover a required skill the learner has not marked as known? |
| Level fit | 20 | Is the resource suitable for the learner's current level? |
| Time fit | 15 | Is the estimated effort realistic for the learner's weekly availability? |
| Format fit | 10 | Does the resource match the preferred format? |
| Budget fit | 5 | Is it free when the learner selected free-only? |

Apply hard exclusions for broken links, unsupported subjects, blocked/unsafe content and resources that violate the user's cost constraint. Keep the score breakdown available for debugging and evaluation. Revisit weights only after testing with students.

### Roadmap templates for the initial release

- **Data Analyst:** spreadsheet fundamentals → SQL → Python/data analysis → dashboarding → portfolio project.
- **Web Developer:** HTML/CSS → JavaScript → React → API integration → deploy a small project.
- **Software Developer:** programming fundamentals → data structures/algorithms → Git → APIs/database basics → project.
- **AI/ML:** Python → data handling → statistics/fundamentals → model basics → small applied project.
- **Explore options:** short introductory modules across two or three pathways, followed by a goal-selection prompt.

These are starter templates, not promises of employment or mastery. Faculty/team must curate, verify and date each pathway and its linked resources.

## 8. AI mentor requirements

- Use a structured system prompt defining the mentor's role, audience, response length and safety boundaries.
- Provide the model with the student's goal and only the relevant profile fields.
- Retrieve only approved resource descriptions/snippets for the current topic; return title and source URL with the answer.
- Tell the model to say it does not know when relevant sources are absent. Never fabricate links, course fees, certificates, marks, placements or institutional policies.
- Validate the model response shape before rendering. Treat user prompts and retrieved text as untrusted input.
- Keep provider API keys on the backend, set timeouts and per-user rate limits, log operational metadata without storing unnecessary personal content.

## 9. Data requirements

Minimum entities: `users`, `student_profiles`, `roadmap_templates`, `roadmap_steps`, `resources`, `student_progress`, `mentor_feedback` and optional `mentor_sessions`.

The resource record should include a canonical URL, source/provider, subject, skill tags, difficulty, format, free/paid indicator, estimated time, prerequisite tags, status and `last_verified_at`.

## 10. Non-functional requirements

- Responsive layout for mobile, tablet and desktop.
- Keyboard-accessible controls, visible focus states, semantic labels and sufficient colour contrast.
- Clear loading, empty, success and error states.
- Password/session management delegated to a proper auth provider; never store passwords in local storage.
- Server-side validation and authorization for profile/progress operations.
- AI endpoint timeout and graceful fallback; no provider key in browser bundles.
- Core pages should remain usable if the AI provider is unavailable.
- Use Git branches and pull requests; keep setup reproducible from README and `.env.example`.

## 11. Success metrics and validation plan

Do not reuse the concept deck's 85%, 78%, 40%, 88% and 4.5/5 as proven results unless the team has the underlying data. Collect fresh evidence.

Suggested validation protocol:

- Test with at least 5 target students; record participant IDs anonymously and get consent.
- Give each participant the same tasks: create a profile, find a useful resource, understand why it was recommended, ask one mentor question and mark one roadmap step complete.
- Measure profile completion rate, task success rate, time to first useful resource, recommendation relevance rating, AI answer correctness/source faithfulness and overall usability rating.
- Record actual numerator/denominator and sample size, not just percentages.
- Compare the pre-app resource-search task with the app-assisted task only when the procedure is equivalent; report the method.

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Scope becomes too broad | Keep the P0 feature list fixed; make collaboration/notifications stretch goals. |
| AI makes up learning links or facts | Curated resource retrieval, citations, server validation and an abstain instruction. |
| API key leaks | Server-only environment variable and same-origin backend endpoint. |
| Recommendations are biased or opaque | Fixed score weights, visible reasons and diverse test profiles. |
| Broken/outdated resources | Add `last_verified_at` and recheck links before demo. |
| Demo figures are mistaken for research | Label targets, store raw validation records and report actual sample size. |
| Schedule conflict | Four-week plan takes precedence until faculty confirms the six-week milestone list. |

## 13. Assumptions and open confirmations

1. The delivery window is four weeks; the separate six-week list is a milestone inconsistency.
2. The course/milestone label is still to be confirmed: supplied PDF says MSE-1; supplied HTML says MSE-2.
3. Confirm the official team roster and leader mapping before publishing names/IDs.
4. Confirm with faculty whether FastAPI/Python + PostgreSQL is acceptable in place of the PDF's proposed Node.js + MongoDB backend. The proposed stack keeps React and the AI/API concept while ensuring Python is used materially.
5. The initial resource catalogue will be small, curated and manually verified; it is not a complete internet-wide course search engine.
