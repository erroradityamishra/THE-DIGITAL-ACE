# Phase 1 — Login and Application Shell (Design / Requirements)

Status: **COMPLETE — awaiting approval before Phase 2**

## Intent
Deliver a real sign-in/registration flow and a reusable protected app shell so every later phase has a stable place to render student-facing screens.

## Goals
- Real Supabase Auth register/login/logout (no simulated production auth).
- Protected routes: unauthenticated users can only see `/login`; direct URL access redirects.
- Backend verifies the Supabase access token before returning authenticated context.
- Responsive dashboard shell with sidebar (desktop) and drawer (mobile), matching `design.md`.
- Honest empty dashboard cards and entry points to Learning Profile, Roadmap and Resources.
- Loading / empty / error / success states for auth and dashboard.
- Tests for token verification, unauthenticated rejection, and validation.

## Non-goals
- Profile fields, recommender, resource catalogue, AI mentor, progress persistence (Phases 2–3 in `phase.md`).
- Admin UI, fake stats, invented student records, certificates or placements.
- Deployment (Phase 4).

## Anti-goals
- Do not expose Supabase service keys or Gemini keys to the browser.
- Do not trust a `user_id` sent by the client; backend derives identity from the verified token.
- Do not show placeholder/mock numbers as if they were real data.

## Constraints
- Stack per `architecture.md`: React + Vite + TypeScript + Tailwind; FastAPI + Pydantic; Supabase Auth/Postgres.
- Visual tokens per `design.md`: light `#F7F7F2`, surface `#FFFFFF`, ink `#101114`, mint `#7CFFB2`, Space Grotesk headings, Inter body, 20px cards, pill controls, no shadows/gradients, 248–280px sidebar.
- WCAG AA: visible focus, labels, logical tab order, reduced motion, status messages via `aria-live`.
- Test widths: 360, 768, 1024, 1440px.
- Stop after phase report and `PROGRESS.md` update.

## Approaches considered
1. **Frontend-only with Supabase SDK and RLS** — fewer moving parts, but cannot satisfy backend token verification or server-side validation requirement. Rejected.
2. **Full stack: Supabase Auth + FastAPI token verification + React shell** — matches `architecture.md`, keeps keys server-side, gives one verified identity contract for later APIs. **Picked.**
3. **Custom password auth in FastAPI** — unnecessary work and contradicts `architecture.md`. Rejected.

## Design decisions (my calls)
- Use `@supabase/supabase-js` in the frontend for session handling. **Requires approval before adding dependency.**
- Backend verifies tokens by calling Supabase `/auth/v1/user` with `httpx` (already in `requirements.txt`); avoids adding a JWT library.
- Add one minimal `profiles` table with RLS so later phases can attach data to `auth_user_id`; no learning fields yet.
- Keep existing `/health` and add `/api/health` alias for architecture compliance.
- Dashboard shell uses real signed-in email only; all learning sections show honest empty states.

## Open items
- Approval of dependency `@supabase/supabase-js`.
- Supabase project URL/anon key for real end-to-end auth testing; if absent, code + tests still run but live login cannot be verified.
- Course label MSE-1 vs MSE-2 and timeline remain unresolved; use neutral wording in shell.
