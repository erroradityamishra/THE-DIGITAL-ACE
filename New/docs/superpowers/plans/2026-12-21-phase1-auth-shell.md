# Phase 1 — Login and Application Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver real Supabase register/login/logout and a protected, responsive dashboard shell that later phases can build on.

**Architecture:** Frontend uses Supabase Auth for sessions and a React context for auth state. Backend verifies every protected request by calling Supabase's `/auth/v1/user` endpoint with the caller's access token, so identity is never trusted from the client. UI follows `design.md`: dark focal card, mint accent, pill controls, desktop sidebar / mobile drawer, honest empty states.

**Tech Stack:** React + Vite + TypeScript + Tailwind; FastAPI + Pydantic + httpx; Supabase Auth/Postgres.

**Spec:** `Context and doc/PHASE_1_PLAN_AND_REQUIREMENTS.md`

## Global Constraints

- `rules.md` overrides all other docs; `PRD.md` decides features; `architecture.md` decides stack/data/APIs; `phase.md` decides order; `design.md` + `design/` images decide visuals.
- Stack per `architecture.md`: React + Vite + TypeScript + Tailwind CSS; Python 3.11+ + FastAPI + Pydantic; PostgreSQL (Supabase hosted); Supabase Auth; Gemini via backend only.
- Use `@supabase/supabase-js` in frontend and `vitest` for frontend unit tests — both require explicit approval before install.
- Backend must derive user ID from verified token; never trust a client-supplied `user_id`.
- Validate all input on the server with Pydantic; protected endpoints reject unauthenticated requests.
- Keep secrets in server environment variables; provide `.env.example`, never a real key.
- Every screen has loading, empty, error and success states.
- No mock numbers, invented links, statistics, records, certificates or placements.
- WCAG AA contrast, visible keyboard focus, semantic labels, logical tab order, reduced motion.
- Test widths: 360px, 768px, 1024px, 1440px.
- Stop after REPORT + `PROGRESS.md` update; wait for approval before Phase 2.

## Review Focus

- Missing Supabase env config → UI shows a clear setup error, not a blank screen. Test: `validation.test.ts` config case + manual launch check.
- Empty/invalid email or password → inline errors and a focusable error summary after submit; test: `validation.test.ts`.
- Direct URL to `/dashboard` while signed out → redirect to `/login`; test: manual journey + code review of `ProtectedRoute`.
- Stolen/forged/absent token on backend → 401; test: `backend/tests/test_auth_context.py`.
- Signed-in dashboard with no learning data → honest empty cards, no fake stats; test: component code review + manual check.
- Mobile drawer keyboard trap / focus loss → close on Escape, focus returns to trigger; test: manual keyboard check at 360px.

---

## Task 1: Auth client and session provider

**Files:**
- Modify: `frontend/src/vite-env.d.ts`
- Create: `frontend/src/lib/supabase.ts`
- Create: `frontend/src/app/AuthProvider.tsx`
- Modify: `frontend/src/main.tsx`
- Test: `frontend/src/features/auth/validation.test.ts` (install Vitest after approval)

**Interfaces:**
- Consumes: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` from Vite env.
- Produces:
  - `export const supabase: SupabaseClient | null`
  - `export const isSupabaseConfigured: () => boolean`
  - `export function AuthProvider({ children }: { children: ReactNode }): JSXElement`
  - `export function useAuth(): AuthContextValue`
  - `AuthContextValue = { session: Session | null; user: User | null; loading: boolean; configError: string | null; signIn(email: string, password: string): Promise<void>; signUp(email: string, password: string): Promise<void>; signOut(): Promise<void>; getAccessToken(): Promise<string | null> }`

- [ ] **Step 0: Add the test script (after dependency approval)**

Add `vitest` to `devDependencies` and `"test": "vitest"` to `frontend/package.json`, then run `npm install`.

- [ ] **Step 1: Add the failing validation test**

```ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { validateCredentials } from './validation';

afterEach(() => vi.unstubAllEnvs());

describe('validateCredentials', () => {
  it('requires an email and password', () => {
    expect(validateCredentials('login', '', '')).toEqual({
      email: 'Enter your email address.',
      password: 'Enter your password.',
    });
  });

  it('rejects an invalid email', () => {
    expect(validateCredentials('login', 'not-an-email', 'secret').email).toBe('Enter a valid email address.');
  });

  it('requires at least 8 characters when registering', () => {
    expect(validateCredentials('register', 'student@example.com', 'short').password)
      .toBe('Use at least 8 characters.');
  });

  it('allows a non-empty password when logging in', () => {
    expect(validateCredentials('login', 'student@example.com', 'secret')).toEqual({});
  });

  it('reports missing Supabase configuration', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    vi.resetModules();
    const { isSupabaseConfigured } = await import('../../lib/supabase');
    expect(isSupabaseConfigured()).toBe(false);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/auth/validation.test.ts`
Expected: FAIL — `validateCredentials` not found.

- [ ] **Step 3: Implement `frontend/src/features/auth/validation.ts`**

Signature: `export function validateCredentials(mode: 'login' | 'register', email: string, password: string): Record<string, string>`. Use a simple regex for email shape; no new dependency.

- [ ] **Step 4: Implement `frontend/src/lib/supabase.ts`**

Create the client only when both env values are present; otherwise export `null` and `isSupabaseConfigured()` returning false. Never import service-role or Gemini keys.

- [ ] **Step 5: Implement `frontend/src/app/AuthProvider.tsx`**

Use `supabase.auth.getSession()`, `onAuthStateChange`, `signInWithPassword`, `signUp`, and `signOut`. When Supabase is not configured, set `configError` and skip network calls. Throw the Supabase error message from `signIn`/`signUp`/`signOut` so the form can display it.

- [ ] **Step 6: Wire `AuthProvider` in `frontend/src/main.tsx`**

Wrap `<BrowserRouter>` with `<AuthProvider>`.

- [ ] **Step 7: Run the test and build**

Run: `npm test -- --run src/features/auth/validation.test.ts && npm run build`
Expected: validation test PASS; build PASS.

- [ ] **Step 8: Commit**

```bash
git add frontend/src/lib/supabase.ts frontend/src/app/AuthProvider.tsx frontend/src/main.tsx frontend/src/features/auth/validation.ts frontend/src/features/auth/validation.test.ts frontend/src/vite-env.d.ts
git commit -m "feat: add Supabase auth client and session provider"
```

---

## Task 2: Login and registration screen

**Files:**
- Create: `frontend/src/features/auth/AuthPage.tsx`
- Create: `frontend/src/features/auth/AuthForm.tsx`
- Modify: `frontend/src/app/routes.tsx`
- Test: `frontend/src/features/auth/validation.test.ts`

**Interfaces:**
- Consumes: `useAuth()` from Task 1.
- Produces: route elements `/login` and `/register` rendering `AuthPage`; `AuthPage` accepts no props; `AuthForm` accepts `{ mode: 'login' | 'register' }`.

- [ ] **Step 1: Add the failing registration success-state assertion**

Append to `validation.test.ts`:

```ts
it('returns no errors for a valid registration', () => {
  expect(validateCredentials('register', 'student@example.com', 'longpassword')).toEqual({});
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --run src/features/auth/validation.test.ts`
Expected: FAIL — assertion not present yet.

- [ ] **Step 3: Implement `AuthForm.tsx`**

Use persistent labels, `type="email"`, `autoComplete`, `aria-invalid`, inline field errors, and a focusable `<div role="alert" tabIndex={-1}>` error summary on failed submit with links to invalid fields. Show `Submitting…` while pending, a clear error state on failure, and a success message when registration requires email confirmation. Call `signIn`/`signUp` from Task 1.

- [ ] **Step 4: Implement `AuthPage.tsx`**

Two-column layout on desktop: left intro with tagline `Find your next step. Learn with direction.`; right dark focal card containing `AuthForm`. One column and full-width controls at 360px. Link between `/login` and `/register`.

- [ ] **Step 5: Add routes**

`/login` and `/register` render `AuthPage`. Keep `/` redirecting to `/dashboard` (which redirects to `/login` when signed out).

- [ ] **Step 6: Run test and build**

Run: `npm test -- --run src/features/auth/validation.test.ts && npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/features/auth/AuthPage.tsx frontend/src/features/auth/AuthForm.tsx frontend/src/app/routes.tsx frontend/src/features/auth/validation.test.ts
git commit -m "feat: add login and registration screens"
```

---

## Task 3: Backend token verification and auth context API

**Files:**
- Modify: `backend/app/core/config.py`
- Create: `backend/app/models/__init__.py`
- Create: `backend/app/models/user.py`
- Create: `backend/app/api/__init__.py`
- Create: `backend/app/api/routes/__init__.py`
- Create: `backend/app/api/routes/auth_context.py`
- Create: `backend/app/api/routes/auth.py`
- Modify: `backend/app/main.py`
- Test: `backend/tests/test_auth_context.py`

**Interfaces:**
- Consumes: `SUPABASE_URL`, `SUPABASE_ANON_KEY` from `app.core.config.settings`.
- Produces:
  - `class AuthenticatedUser(BaseModel): id: UUID; email: str | None`
  - `async def get_current_user(authorization: str | None = Header(default=None)) -> AuthenticatedUser`
  - `GET /api/auth/me` returns `AuthenticatedUser`
  - `GET /api/health` returns `{ "status": "ok", "service": "digital-ace-api" }`

- [ ] **Step 1: Write failing backend tests**

```python
from unittest.mock import AsyncMock, Mock, patch

from fastapi.testclient import TestClient

from app.main import app


def fake_response(status_code: int, payload: dict):
    response = Mock()
    response.status_code = status_code
    response.json.return_value = payload
    return response


class AuthContextTest(unittest.TestCase):
    def test_missing_token_returns_401(self):
        response = TestClient(app).get("/api/auth/me")
        self.assertEqual(response.status_code, 401)

    def test_forged_token_returns_401(self):
        with patch("app.api.routes.auth_context.httpx.AsyncClient.get", new=AsyncMock(return_value=fake_response(401, {}))):
            response = TestClient(app).get("/api/auth/me", headers={"Authorization": "Bearer forged"})
        self.assertEqual(response.status_code, 401)

    def test_valid_token_returns_verified_user(self):
        user = {"id": "11111111-1111-4111-8111-111111111111", "email": "student@example.com"}
        with patch("app.api.routes.auth_context.httpx.AsyncClient.get", new=AsyncMock(return_value=fake_response(200, user))):
            response = TestClient(app).get("/api/auth/me", headers={"Authorization": "Bearer valid"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), user)
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd backend && .venv\Scripts\python -m unittest discover -s tests -p "test_*.py"`
Expected: FAIL — routes/dependency not found.

- [ ] **Step 3: Extend config**

Add `supabase_url: str = ""` and `supabase_anon_key: str = ""` to `Settings`. Do not add service keys.

- [ ] **Step 4: Implement `AuthenticatedUser` and `get_current_user`**

`get_current_user` requires `Authorization: Bearer <token>`; calls `{SUPABASE_URL}/auth/v1/user` with `Authorization` and `apikey` headers; maps non-2xx, timeout, malformed JSON, or invalid UUID to HTTP 401. Never accept a `user_id` from query or body.

- [ ] **Step 5: Add routes and include router in `main.py`**

Add `GET /api/auth/me` protected by `Depends(get_current_user)` and `GET /api/health`. Keep `/health` for Phase 0 compatibility.

- [ ] **Step 6: Run tests**

Run: `cd backend && .venv\Scripts\python -m unittest discover -s tests -p "test_*.py"`
Expected: all PASS.

- [ ] **Step 7: Commit**

```bash
git add backend/app/core/config.py backend/app/models backend/app/api backend/app/main.py backend/tests/test_auth_context.py
git commit -m "feat: verify Supabase tokens on protected API routes"
```

---

## Task 4: Database profile anchor and RLS

**Files:**
- Create: `supabase/migrations/0001_auth_profiles.sql`
- Delete: `supabase/migrations/0001_init_plan.sql`

**Interfaces:**
- Consumes: Supabase `auth.users`.
- Produces: `public.profiles` with RLS policies for self-select/insert/update.

- [ ] **Step 1: Write the migration**

Columns: `id uuid primary key default gen_random_uuid()`, `auth_user_id uuid unique not null references auth.users(id) on delete cascade`, `display_name text`, `course text`, `role text not null default 'student' check (role in ('student','admin'))`, `created_at timestamptz not null default now()`.

- [ ] **Step 2: Add RLS policies**

Enable RLS. Policies: select/insert/update where `auth.uid() = auth_user_id`. No delete policy. No policy exposes another user's row.

- [ ] **Step 3: Verify SQL shape**

Run: inspect file; expected: no secrets, no hardcoded student records, no public write policy.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations
git commit -m "feat: add profiles table and self-access RLS policies"
```

---

## Task 5: Responsive app shell and dashboard empty state

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/tailwind.config.js`
- Modify: `frontend/src/styles/index.css`
- Create: `frontend/src/app/ProtectedRoute.tsx`
- Create: `frontend/src/components/layout/AppShell.tsx`
- Create: `frontend/src/components/layout/Sidebar.tsx`
- Create: `frontend/src/components/layout/Topbar.tsx`
- Create: `frontend/src/components/layout/MobileDrawer.tsx`
- Create: `frontend/src/features/dashboard/DashboardPage.tsx`
- Create: `frontend/src/features/placeholder/PlaceholderPage.tsx`
- Modify: `frontend/src/app/routes.tsx`

**Interfaces:**
- Consumes: `useAuth()` from Task 1.
- Produces:
  - `ProtectedRoute({ children }: { children: ReactNode }): JSXElement`
  - `AppShell({ children }: { children: ReactNode }): JSXElement`
  - Routes: `/dashboard`, `/profile`, `/roadmap`, `/resources`, `/mentor`, `/progress`, `/career`, `/settings` (placeholders except dashboard).

- [ ] **Step 1: Update visual tokens**

Replace Plus Jakarta Sans with Space Grotesk headings + Inter body in `index.html`, `tailwind.config.js`, and `styles/index.css`. Add CSS variables for `bg`, `surface`, `text`, `muted`, `border`, `focal`, `mint`, `danger` exactly from `design.md`. Cards: 20px radius, 1px border, no shadow. Controls: pill shape, 40–48px height.

- [ ] **Step 2: Implement `ProtectedRoute.tsx`**

While `loading`, show a loading state. If `configError`, show setup error. If no `user`, `<Navigate to="/login" replace state={{ from: location.pathname }} />`. Otherwise render children.

- [ ] **Step 3: Implement `AppShell.tsx`, `Sidebar.tsx`, `Topbar.tsx`, `MobileDrawer.tsx`**

Desktop: 260px sidebar + main area max 1200–1360px. Mobile: topbar menu button opens drawer; Escape closes; focus returns to trigger; active link uses mint pill with ink text. Use semantic `<nav>`, `<button aria-expanded>`, `<aria-current>` for active link. Include logout button calling `signOut()`.

- [ ] **Step 4: Implement `DashboardPage.tsx`**

Dark focal card: `Continue learning` with honest message `Your learning path will appear after you complete your profile in Phase 2.` Secondary cards: Current goal, Roadmap progress, Recommended resources, Recent activity — each uses `—` or `No data yet`, never mock numbers. Entry buttons link to `/profile`, `/roadmap`, `/resources`.

- [ ] **Step 5: Implement `PlaceholderPage.tsx` and routes**

Each placeholder shows page title and `Planned for Phase X` with a link back to dashboard. Wrap all non-auth routes in `<ProtectedRoute><AppShell>…</AppShell></ProtectedRoute>`.

- [ ] **Step 6: Verify build and accessibility basics**

Run: `npm run build`
Expected: PASS. Manual checklist: labels present, focus visible, no color-only state, reduced-motion CSS present, no horizontal scroll at 360px.

- [ ] **Step 7: Commit**

```bash
git add frontend/index.html frontend/tailwind.config.js frontend/src/styles/index.css frontend/src/app frontend/src/components/layout frontend/src/features/dashboard frontend/src/features/placeholder
git commit -m "feat: add protected responsive app shell and dashboard empty state"
```

---

## Task 6: Phase report and progress update

**Files:**
- Modify: `Context and doc/PROGRESS.md`
- Modify: `Context and doc/PHASE_1_PLAN_AND_REQUIREMENTS.md`
- Create: `Context and doc/PHASE_1_REPORT.md`

**Interfaces:**
- Consumes: verification output from Tasks 1–5.
- Produces: completed phase report with changed files, tests, untested items, run steps, open questions.

- [ ] **Step 1: Record verification output**

Capture commands and results: frontend `npm test`, `npm run build`; backend unittest; manual auth journey if Supabase env present; responsive checks if browser available.

- [ ] **Step 2: Update `PROGRESS.md`**

Set Phase 1 complete or blocked, list decisions, gaps and next phase.

- [ ] **Step 3: Write phase report**

Include: what changed, what was tested, what could not be tested, how to run, open questions. Then stop and wait for approval.

- [ ] **Step 4: Commit docs**

```bash
git add "Context and doc/PROGRESS.md" "Context and doc/PHASE_1_PLAN_AND_REQUIREMENTS.md" "Context and doc/PHASE_1_REPORT.md"
git commit -m "docs: record phase 1 completion and verification"
```
