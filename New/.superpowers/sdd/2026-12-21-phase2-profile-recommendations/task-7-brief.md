### Task 7: Documentation and final verification

**Files:**
- Modify: `Context and doc/STEP_BY_STEP_PROCESS.md`
- Modify: `Context and doc/PROGRESS.md`
- Create: `Context and doc/PHASE_2_REPORT.md`

**Interfaces:**
- Consumes: results from Tasks 1–6 (see the ledger at `.superpowers/sdd/2026-12-21-phase2-profile-recommendations/progress.md`).

- [ ] **Step 1: Reconcile the stale process doc**

Rewrite `STEP_BY_STEP_PROCESS.md` so its phase order matches `phase.md`: Phase 2 contains profile + recommender together; Phase 3 contains resources library, AI mentor, roadmap/progress.

- [ ] **Step 2: Run the full verification set**

Run all of:
- `cd backend && .\.venv\Scripts\python -m unittest discover -s tests -p "test_*.py" -v`
- `cd backend && .\.venv\Scripts\python -m compileall app`
- `cd frontend && npx vitest run`
- `cd frontend && npm run build`
- `cd frontend && npm run lint`
- `cd frontend && npm audit --audit-level=high`

Expected: all PASS with no high vulnerabilities.

- [ ] **Step 3: Re-confirm seeded URLs**

Fetch each of the seven seeded URLs (`https://docs.python.org/3/tutorial/`, `https://sqlbolt.com/`, `https://learn.microsoft.com/en-us/training/powerplatform/power-bi/`, `https://support.microsoft.com/en-us/excel`, `https://react.dev/learn`, `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide`, `https://developer.mozilla.org/en-US/docs/Learn`) and confirm it resolves to the intended resource. Record the check date. If any fails or redirects to an unrelated page, report it as a finding — do not silently change the migration in this task.

- [ ] **Step 4: Write the Phase 2 report**

Record exact commands, pass counts, decisions, verified URLs and dates, what remains unverified (live Supabase/RLS, PNG visual parity, real-browser responsive checks, git commits), and the Phase 2 exit-criteria verdict.

- [ ] **Step 5: Update progress**

Set current phase to Phase 2 complete, add decisions, test log, and open gaps to `PROGRESS.md`.

## Global constraints that bind this task

- Source precedence: `rules.md` > `PRD.md` > `architecture.md` > `phase.md` > `design.md`. `phase.md` is the delivery order; `STEP_BY_STEP_PROCESS.md` was stale.
- No invented metrics, quotes, or verified claims. Report only what was actually run and observed.
- Git unavailable: do not commit; record in the ledger.
