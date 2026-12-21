import { Link } from 'react-router-dom';

interface PlaceholderPageProps {
  title: string;
  phase: string;
}

export function PlaceholderPage({ title, phase }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">{title}</p>
        <h1 className="text-3xl font-bold">{title}</h1>
      </header>
      <section className="rounded-card border border-border bg-surface p-6">
        <p className="text-base font-semibold">Planned for Phase {phase}</p>
        <p className="mt-2 text-sm text-muted">
          This screen is not built yet. The protected shell and navigation are ready; no placeholder data is shown.
        </p>
        <Link className="mt-6 inline-flex h-11 items-center rounded-control border border-border px-5 font-semibold" to="/dashboard">
          Back to dashboard
        </Link>
      </section>
    </div>
  );
}
