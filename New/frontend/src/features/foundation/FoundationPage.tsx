const plannedModules = [
  { name: 'Authentication & roles', phase: 'Phase 1', status: 'Planned' },
  { name: 'Profile & academic records', phase: 'Phase 2', status: 'Planned' },
  { name: 'Recommendation engine', phase: 'Phase 3', status: 'Planned' },
  { name: 'Dashboard, roadmap, library, career', phase: 'Phase 4', status: 'Planned' },
  { name: 'AI mentor (grounded)', phase: 'Phase 5', status: 'Planned' },
];

export function FoundationPage() {
  return (
    <main id="main-content" className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Digital ACE</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
          Personalized learning, built phase by phase
        </h1>
        <p className="max-w-2xl text-base text-text-muted">
          Phase 0 foundation is ready. Authentication, student records, recommendations, and the AI mentor
          will be added in the next approved phases. No mock student data is shown.
        </p>
      </header>

      <section aria-labelledby="status-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="status-heading" className="text-lg font-bold text-text-main">
              Foundation status
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              The workspace, environment templates, and API health check are wired.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
            Phase 0 scaffold ready
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-background-light p-4">
            <p className="text-sm font-medium text-text-muted">Frontend</p>
            <p className="mt-1 text-base font-semibold text-text-main">React + Vite + TypeScript + Tailwind</p>
          </div>
          <div className="rounded-lg bg-background-light p-4">
            <p className="text-sm font-medium text-text-muted">Backend</p>
            <p className="mt-1 text-base font-semibold text-text-main">FastAPI + Pydantic (health endpoint)</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="modules-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 id="modules-heading" className="text-lg font-bold text-text-main">
          Planned modules
        </h2>
        <p className="mt-1 text-sm text-text-muted">Built only after the previous phase is approved.</p>
        <ul className="mt-4 divide-y divide-slate-100">
          {plannedModules.map((module) => (
            <li key={module.name} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-text-main">{module.name}</p>
                <p className="text-sm text-text-muted">{module.phase}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {module.status}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-text-muted">
        Next: Phase 1 will add Supabase Auth, roles, protected routes, and the real app shell.
      </p>
    </main>
  );
}
