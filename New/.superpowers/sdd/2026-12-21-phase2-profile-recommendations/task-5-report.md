# Task 5 Report — Frontend Profile Form

**Status:** Complete; no commits (Git unavailable).

## Implementation

- Added `PreferenceDraft`, `ProfileOptions`, and `ProfileResponse` interfaces in `frontend/src/features/profile/types.ts`.
- Added `apiFetch<T>` in `frontend/src/lib/api.ts`. It awaits the access-token provider, adds a bearer header only when a token exists, preserves caller headers, parses JSON responses, and throws FastAPI string/list `detail` messages on non-2xx responses.
- Added `validateProfile` mirroring backend enum/option membership, whole-number hours from 1–40, and goal-specific skill membership.
- Added the protected `/profile` form with a GET on mount, PUT on submit, progress indicator, labelled controls, goal-specific skill checklist, visible removal action for stale skills when the goal changes, inline validation, focusable alert summary with field links, load/save error handling, unsaved empty state, saving/success feedback, and a recommendations link only after a successful save.
- Kept `/recommendations` as a placeholder for Task 6. Added the dashboard recommendation link and changed Roadmap/Resources placeholder labels to Phase 3.
- No dependencies added.

## RED/GREEN evidence

Commands were run from `E:\Code Space\Digital Ace\Ace\New\frontend`.

### Validation tests

RED command:

```text
npx vitest run src/features/profile/validation.test.ts
```

Expected failure: the new validation module did not yet exist.

```text
FAIL  src/features/profile/validation.test.ts
Error: Cannot find module './validation' imported from .../validation.test.ts
Test Files  1 failed (1)
Tests       no tests
Exit code: 1
```

GREEN command after adding the types and validator:

```text
npx vitest run src/features/profile/validation.test.ts
```

```text
Test Files  1 passed (1)
Tests       8 passed (8)
Exit code: 0
```

### API helper tests

RED command:

```text
npx vitest run src/lib/api.test.ts
```

Expected failure: `./api` did not exist yet.

```text
FAIL  src/lib/api.test.ts
Error: Cannot find module './api' imported from .../api.test.ts
Test Files  1 failed (1)
Tests       no tests
Exit code: 1
```

GREEN command after adding `apiFetch`:

```text
npx vitest run src/lib/api.test.ts src/features/profile/validation.test.ts
```

```text
Test Files  2 passed (2)
Tests       11 passed (11)
Exit code: 0
```

## Final verification

Commands were run from `frontend/` after the final code changes.

### `npx vitest run`

```text
Test Files  5 passed (5)
Tests       23 passed (23)
Exit code: 0
```

### `npm run build`

```text
> tsc -b && vite build
vite v6.4.6 building for production...
✓ 100 modules transformed.
✓ built in 2.74s
Exit code: 0
```

### `npm run lint`

```text
> eslint .
Exit code: 0
```

The first build attempt exposed `String.replaceAll` being unavailable under the repository's TypeScript target; changed the label formatter to use a regular-expression replacement. The final build above passed.

## Files changed

- `frontend/src/features/profile/validation.test.ts` (new)
- `frontend/src/features/profile/types.ts` (new)
- `frontend/src/features/profile/validation.ts` (new)
- `frontend/src/features/profile/ProfilePage.tsx` (new)
- `frontend/src/lib/api.ts` (new)
- `frontend/src/lib/api.test.ts` (new; additional focused tests for token/header and API error handling)
- `frontend/src/app/routes.tsx`
- `frontend/src/features/dashboard/DashboardPage.tsx`
- `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md` (one result line appended)

## Self-review and concerns

- Validation rejects unknown option values and unknown skills. Changing the goal does not silently discard skills; stale keys are reported and have an explicit remove action, while the backend remains authoritative.
- Error-summary anchors match control/group IDs. All inputs have visible labels, keyboard focus styling, and responsive Tailwind layouts; no animation was added, and the existing reduced-motion rule remains applicable.
- No browser-based visual/keyboard run or live Supabase/PostgREST request was available. Responsive behavior and real backend persistence are therefore not exercised end-to-end.
- No commit was created, as requested; Git is unavailable in this environment.

## Task 5 fix round 1/5

**Result:** 3 addressed, 0 open. No commits.

### Changes

1. Added `server.proxy['/api'] = 'http://localhost:8000'` in `frontend/vite.config.ts`; existing `port: 5173` and `envDir: '..'` remain unchanged.
2. Centralized profile state in `profileFormReducer`. Select, hours, known-skill checkbox, and stale-skill removal edits all dispatch the `edit` action, which updates the draft and sets `saved: false`. The success status and recommendations link remain conditional on that same `saved` state.
3. Added a focused reducer transition test covering successful save followed by weekly-hours edit. Component rendering is not supported by the current test environment: `package.json` has no Vitest environment or component-rendering setup, and no DOM testing dependencies are installed. Load-failure/retry rendering was not tested for the same reason.

### Fix-round RED/GREEN evidence

Commands ran from `E:\Code Space\Digital Ace\Ace\New\frontend`.

RED — missing dev proxy:

```text
npx vitest run vite.config.test.ts
```

```text
FAIL  vite.config.test.ts > Vite development server > proxies API calls to the local backend without changing the existing app setup
AssertionError: expected undefined to deeply equal { '/api': 'http://localhost:8000' }
Test Files  1 failed (1)
Tests       1 failed (1)
Exit code: 1
```

RED — reducer test before implementation:

```text
npx vitest run src/features/profile/ProfilePage.test.ts
```

```text
FAIL  src/features/profile/ProfilePage.test.ts
Error: Cannot find module './profileFormState' imported from .../ProfilePage.test.ts
Test Files  1 failed (1)
Tests       no tests
Exit code: 1
```

GREEN focused config + save/edit transition:

```text
npx vitest run vite.config.test.ts src/features/profile/ProfilePage.test.ts
```

```text
Test Files  2 passed (2)
Tests       2 passed (2)
Exit code: 0
```

Environment check for rendered component tests:

```text
npm ls --depth=0 jsdom happy-dom @testing-library/react
```

```text
digital-ace-frontend@0.1.0 E:\Code Space\Digital Ace\Ace\New\frontend
`-- (empty)
Exit code: 1
```

### Final fix-round verification

```text
npx vitest run
```

```text
Test Files  7 passed (7)
Tests       25 passed (25)
Exit code: 0
```

```text
npm run build
```

```text
> tsc -b && vite build
vite v6.4.6 building for production...
✓ 101 modules transformed.
✓ built in 5.12s
Exit code: 0
```

```text
npm run lint
```

```text
> eslint .
Exit code: 0
```

### Fix-round files

- `frontend/vite.config.ts` (proxy)
- `frontend/vite.config.test.ts` (proxy and preservation assertions)
- `frontend/src/features/profile/profileFormState.ts` (shared edit/save reducer)
- `frontend/src/features/profile/ProfilePage.test.ts` (save/edit transition regression test)
- `frontend/src/features/profile/ProfilePage.tsx` (all draft mutations now use the reducer)
- `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md` (fix-round result line)

**Remaining concern:** No real DOM render test or load-failure/retry interaction test, because this frontend has no DOM test environment or component testing dependency. No new dependency was added.
