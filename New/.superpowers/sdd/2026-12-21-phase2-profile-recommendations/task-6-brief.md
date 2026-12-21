### Task 6: Frontend recommendations page

**Files:**
- Create: `frontend/src/features/recommendations/types.ts`
- Create: `frontend/src/features/recommendations/present.ts`
- Create: `frontend/src/features/recommendations/present.test.ts`
- Create: `frontend/src/features/recommendations/RecommendationsPage.tsx`
- Modify: `frontend/src/app/routes.tsx` (replace placeholder with real page)

**Interfaces:**
- Consumes: `apiFetch` from `frontend/src/lib/api.ts` (Task 5); `GET /api/recommendations` response shape from Task 4.
- Produces: `RecommendationResponse`, `RecommendationItem` types; `buildReasonLines(item: RecommendationItem): string[]` that pairs each positive breakdown entry with its reason in `WEIGHTS` order.

- [ ] **Step 1: Write the failing test**

In `present.test.ts`, assert `buildReasonLines` returns one line per positive breakdown key in the fixed order `goal, skill_gap, level, time, format, budget`, skips zero-valued keys, and preserves the backend's reason text verbatim.

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd frontend && npx vitest run src/features/recommendations/present.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement types, helper, and page**

Page states: loading with `aria-busy`; empty state when `items` is empty ("No verified resources match this profile yet" plus a link back to `/profile`); error state with retry; success list of cards showing title, provider, level, estimated hours, free/paid label, total score, reason lines, and the canonical URL as an external link with `target="_blank" rel="noopener noreferrer"`. Also render the ordered template steps as read-only context. Keep `design.md` tokens and no shadows/gradients.

- [ ] **Step 4: Run tests, build, and lint**

Run: `cd frontend && npx vitest run && npm run build && npm run lint`
Expected: all PASS.

- [ ] **Step 5: Record the change**

Append result to the progress ledger.

## Global constraints that bind this task

- Response shape: `{goal, template: {id, title, steps}, items, generated_at}`; item fields `id, title, provider, canonical_url, level, format, is_free, estimated_hours, score, breakdown, reasons`. Breakdown keys ordered `goal, skill_gap, level, time, format, budget`.
- Every recommendation shows why it was recommended. No invented links or stats; render only links from the API.
- Visual tokens: `#F7F7F2` canvas, `#101114` ink, mint `#7CFFB2`, Space Grotesk/Inter, 20px cards, pill controls, no shadows/gradients, WCAG AA, visible focus, reduced motion.
- Every async screen has loading, empty, error, and success states.
- No new dependencies. Git unavailable: do not commit; record in the ledger.
