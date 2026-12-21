### Task 5: Frontend profile form

**Files:**
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/features/profile/types.ts`
- Create: `frontend/src/features/profile/validation.ts`
- Create: `frontend/src/features/profile/validation.test.ts`
- Create: `frontend/src/features/profile/ProfilePage.tsx`
- Modify: `frontend/src/app/routes.tsx`
- Modify: `frontend/src/features/dashboard/DashboardPage.tsx`
- Modify: `frontend/src/features/placeholder/PlaceholderPage.tsx` (phase labels for roadmap/resources)

**Interfaces:**
- Consumes: `useAuth().getAccessToken()` from `AuthProvider.tsx`; `ProfileResponse` shape from Task 2.
- Produces: `apiFetch<T>(path: string, getAccessToken: () => Promise<string | null>, init?: RequestInit) -> Promise<T>`; `PreferenceDraft`, `ProfileOptions`, `ProfileResponse` TypeScript types; `validateProfile(draft: PreferenceDraft, options: ProfileOptions): Record<string, string>`.

- [ ] **Step 1: Write the failing validation tests**

In `frontend/src/features/profile/validation.test.ts`, assert:
- Missing goal, level, format, language, budget each produce a field error.
- `weekly_hours` outside 1–40 and non-integer values are rejected.
- A `known_skills` key not in `options.skills_by_goal[draft.goal]` is rejected; valid keys pass.
- A completely valid draft returns `{}`.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd frontend && npx vitest run src/features/profile/validation.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement types, api helper, and validation**

Mirror the backend constraints exactly. `apiFetch` adds `Authorization: Bearer <token>` when a token exists and throws on non-2xx with the response `detail` (which FastAPI may return as a string or a list). No new dependency.

- [ ] **Step 4: Implement `ProfilePage` and wire routes**

Render: a "Step 3 of 4" progress indicator; labelled controls for all seven fields; `known_skills` as a checkbox checklist derived from `options.skills_by_goal[goal]`; inline errors plus a focusable `role="alert"` error summary with links to invalid fields (pattern from `AuthForm.tsx:62-83`); loading, empty (no saved profile), error, and success states; a "View recommendations" link that appears only after a successful save. Fetch `GET /api/profile` on mount. `PUT /api/profile` on submit. Add the real `/profile` route; leave `/recommendations` as the placeholder until Task 6 creates the page; update dashboard links to `/profile` and `/recommendations`; change roadmap/resources placeholder phase labels to `"3"`.

- [ ] **Step 5: Run tests, build, and lint**

Run: `cd frontend && npx vitest run && npm run build && npm run lint`
Expected: all PASS.

- [ ] **Step 6: Record the change**

Append result to the progress ledger.

## Global constraints that bind this task

- Visual tokens: `#F7F7F2` canvas, `#101114` ink, mint `#7CFFB2`, Space Grotesk/Inter, 20px cards, pill controls, no shadows/gradients, WCAG AA contrast, visible focus, reduced motion. Follow existing components in `frontend/src/features/auth/` and `frontend/src/styles/index.css`.
- Backend validation authoritative; frontend mirrors it for UX. Unknown skill keys must be rejected.
- Every async screen has loading, empty, error, and success states.
- No fake data, links, or stats.
- No new dependencies. Git unavailable: do not commit; record in the ledger.
