import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';

const emptyCards = [
  { title: 'Current goal', value: 'No data yet' },
  { title: 'Roadmap progress', value: 'No steps recorded yet' },
  { title: 'Recommended resources', value: 'Complete your profile to see matches' },
  { title: 'Recent activity', value: 'No activity yet' },
];

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Dashboard</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Welcome to Digital ACE</h1>
        <p className="text-sm text-muted">Signed in as {user?.email ?? 'your account'}.</p>
      </header>

      <section
        aria-labelledby="continue-heading"
        className="rounded-card bg-focal p-6 text-surface sm:p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint">Next action</p>
        <h2 id="continue-heading" className="mt-3 text-2xl font-semibold">
          Continue learning
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#B4B8C2]">
          Your learning path will appear after you complete your profile in Phase 2. Nothing is shown here yet because
          Digital ACE does not invent student data.
        </p>
        <Link
          to="/profile"
          className="mt-6 inline-flex h-12 items-center rounded-control bg-mint px-6 font-semibold text-text focus-visible:ring-2 focus-visible:ring-mint"
        >
          Start your profile
        </Link>
      </section>

      <section aria-label="Dashboard summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {emptyCards.map((card) => (
          <article key={card.title} className="rounded-card border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-muted">{card.title}</h2>
            <p className="mt-3 text-base font-semibold">{card.value}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="entry-heading" className="rounded-card border border-border bg-surface p-6">
        <h2 id="entry-heading" className="text-lg font-semibold">
          Explore
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="h-11 rounded-control border border-border px-5 font-semibold" to="/profile">
            Learning Profile
          </Link>
          <Link className="h-11 rounded-control border border-border px-5 font-semibold" to="/recommendations">
            Recommendations
          </Link>
          <Link className="h-11 rounded-control border border-border px-5 font-semibold" to="/roadmap">
            Roadmap
          </Link>
          <Link className="h-11 rounded-control border border-border px-5 font-semibold" to="/resources">
            Resources
          </Link>
        </div>
      </section>
    </div>
  );
}
