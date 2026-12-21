# SDD ledger — plan: docs/superpowers/plans/2026-12-21-phase1-auth-shell.md

Ruling: Git is unavailable (`git` not on PATH; workspace is not a git repo). Commits and worktree scripts are skipped; ledger is the persistent record — cost: no commit history for reviewers, but files and test output remain verifiable.

Pre-flight: Task 1 produces `useAuth` / `supabase`; Tasks 2 and 5 consume them — signatures match.
Pre-flight: Task 3 produces `/api/auth/me`; no frontend task consumes it yet — no conflict.
Pre-flight: Task 4 produces `profiles` schema; Task 2/5 do not depend on profile fields — no conflict.
Ruling: Task 1's config test uses Vitest `vi.stubEnv` + dynamic import to verify missing Supabase config — chosen because no browser env switch is available — cost: relies on Vitest env stubbing behavior.

Task 1: complete (no commit — git unavailable; tests: `npm test -- --run src/features/auth/validation.test.ts` → 5 passed; `npm run build` → PASS)
Task 2: complete (no commit — git unavailable; tests: `npm test -- --run src/features/auth/validation.test.ts` → 7 passed; `npm run build` → PASS)
Task 2: Ruling: plan's "valid registration returns no errors" test already passed after Task 1, so it could not provide RED — replaced with `normalizeCredentials` whitespace-trim test, which failed then passed — cost: slight scope addition (email trimming before submit), justified by preventing bad signup emails.
Task 3: complete (no commit — git unavailable; tests: `python -m unittest discover -s tests -p "test_*.py"` → 4 passed)
Task 3: Ruling: valid-token test initially failed because tests did not set `SUPABASE_URL`; patched settings in the test instead of weakening the auth guard — cost: test now depends on patched settings, production still fails closed when env is missing.
Task 4: complete (no commit — git unavailable; verification: SQL inspected for RLS, auth.uid checks, no secrets/no hardcoded records)
Task 4: Ruling: SQL migration written directly without a RED test because it is schema/config, not runtime behavior — cost: RLS policy behavior is not proven until Supabase project applies and exercises it.
Task 5: complete (no commit — git unavailable; tests: `npm test -- --run` → 7 passed, `npm run build` → PASS, `npm run lint` → PASS, backend unittest → 4 passed)
Task 5: Ruling: browser screenshots at 360/1440px were not run because no browser tool is available — cost: responsive layout is config/manual-review only until a human opens the app.

Fresh review after Task 5 found C1 (successful sign-in stayed on `/login`), I1 (root `.env` ignored), I2 (forged-token test passed for the wrong reason), I3 (`aria-modal` drawer without focus trap), I4 (`role` self-updatable under RLS). All were fixed before sign-off.

Task 6: pending (docs updated; final independent re-review in progress)
Post-review ruling C1: added tested `resolveAuthRedirect`, navigation after `signIn`, and redirect for already signed-in visitors — cost: redirect helper is unit-tested, but live Supabase navigation is not exercised.
Post-review ruling I1: Vite `envDir: '..'` and backend `ENV_FILE = Path(...).parents[2] / '.env'`; tests assert both config files — cost: runtime env loading is not proven without a real `.env` and Supabase project.
Post-review ruling I2: forged-token test patches settings and asserts the mocked Supabase call was awaited — cost: upstream verification is mocked, not live.
Post-review ruling I3: added tested `handleFocusTrap` and wired it into `MobileDrawer` — cost: no real browser keyboard test.
Post-review ruling I4: migration revokes table grants and grants only safe columns; test asserts SQL text — cost: live RLS enforcement remains unverified.
Final verification: frontend `npm test -- --run` → 3 files/12 passed; `npm run build` → PASS; `npm run lint` → PASS; backend unittest → 7 passed; `python -m compileall app` → PASS; `npm audit --audit-level=high` → 0 vulnerabilities; dev server HTTP 200; API health HTTP 200.
