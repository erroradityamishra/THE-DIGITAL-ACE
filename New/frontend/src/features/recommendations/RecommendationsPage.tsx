import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import { buildReasonLines } from './present';
import type { RecommendationResponse } from './types';

export function RecommendationsPage() {
  const { getAccessToken } = useAuth();
  const [response, setResponse] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    apiFetch<RecommendationResponse>('/api/recommendations', getAccessToken)
      .then((result) => {
        if (active) setResponse(result);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load recommendations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [getAccessToken, reload]);

  if (loading) {
    return <p role="status" aria-live="polite" aria-busy="true" className="py-8 text-muted">Loading recommendations…</p>;
  }

  if (loadError || response === null) {
    return (
      <section className="rounded-card border border-border bg-surface p-6" aria-labelledby="recommendations-error-title">
        <h1 id="recommendations-error-title" className="text-2xl font-bold">Could not load recommendations</h1>
        <p role="alert" className="mt-2 text-sm text-danger">{loadError ?? 'Unable to load recommendations.'}</p>
        <button
          type="button"
          onClick={() => setReload((value) => value + 1)}
          className="mt-5 h-11 rounded-control bg-mint px-5 font-semibold focus-visible:ring-2 focus-visible:ring-focal"
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Learning recommendations</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Find your next step</h1>
        <p className="max-w-2xl text-sm text-muted">Resources matched to your saved learning profile, with a reason for every match.</p>
      </header>

      <section className="rounded-card border border-border bg-surface p-5 sm:p-6" aria-labelledby="template-title">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Roadmap context</p>
        <h2 id="template-title" className="mt-1 text-xl font-semibold">{response.template.title}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {response.template.steps.map((step) => (
            <li key={step.id} className="flex items-start gap-3 rounded-card border border-border p-4">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-sm font-semibold text-text">
                {step.sequence_no}
              </span>
              <span className="pt-1 text-sm font-semibold">{step.title}</span>
            </li>
          ))}
        </ol>
      </section>

      {response.items.length === 0 ? (
        <section className="rounded-card border border-border bg-surface p-6" aria-labelledby="recommendations-empty-title">
          <h2 id="recommendations-empty-title" className="text-xl font-semibold">No verified resources match this profile yet</h2>
          <p className="mt-2 text-sm text-muted">You can update your learning preferences and check again later.</p>
          <Link to="/profile" className="mt-4 inline-flex h-11 items-center rounded-control bg-mint px-5 font-semibold text-text focus-visible:ring-2 focus-visible:ring-focal">
            Update learning profile
          </Link>
        </section>
      ) : (
        <section aria-labelledby="recommendation-list-title">
          <h2 id="recommendation-list-title" className="text-2xl font-semibold">Verified resources</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {response.items.map((item, index) => {
              const isTopMatch = index === 0;
              return (
                <li key={item.id}>
                  <article
                    className={`h-full rounded-card border p-5 sm:p-6 ${isTopMatch ? 'border-focal bg-focal text-surface' : 'border-border bg-surface'}`}
                    aria-labelledby={`recommendation-${item.id}`}
                  >
                    {isTopMatch ? <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-mint">Top match</p> : null}
                    <h3 id={`recommendation-${item.id}`} className="text-xl font-semibold">{item.title}</h3>
                    <p className={`mt-1 text-sm ${isTopMatch ? 'text-[#B4B8C2]' : 'text-muted'}`}>{item.provider}</p>

                    <dl className="mt-4 flex flex-wrap gap-2 text-sm">
                      <div className="rounded-control border border-border px-3 py-1.5">
                        <dt className="sr-only">Level</dt><dd className="capitalize">{item.level.replace(/_/g, ' ')}</dd>
                      </div>
                      <div className="rounded-control border border-border px-3 py-1.5">
                        <dt className="sr-only">Estimated time</dt>
                        <dd>{item.estimated_hours} {item.estimated_hours === 1 ? 'hour' : 'hours'}</dd>
                      </div>
                      <div className="rounded-control border border-border px-3 py-1.5">
                        <dt className="sr-only">Cost</dt><dd>{item.is_free ? 'Free' : 'Paid'}</dd>
                      </div>
                      <div className="rounded-control border border-border px-3 py-1.5">
                        <dt className="sr-only">Format</dt><dd className="capitalize">{item.format.replace(/_/g, ' ')}</dd>
                      </div>
                    </dl>

                    <p className="mt-4 font-semibold">Match score: {item.score}</p>
                    <div className="mt-4">
                      <h4 className="text-sm font-semibold">Why this matches</h4>
                      <ul className={`mt-2 list-disc space-y-1 pl-5 text-sm ${isTopMatch ? 'text-[#B4B8C2]' : 'text-muted'}`}>
                        {buildReasonLines(item).map((reason, index) => <li key={`${item.id}-reason-${index}`}>{reason}</li>)}
                      </ul>
                    </div>
                    <a
                      href={item.canonical_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-5 inline-block break-all text-sm font-semibold underline focus-visible:ring-2 ${isTopMatch ? 'text-mint focus-visible:ring-mint' : 'focus-visible:ring-focal'}`}
                    >
                      {item.canonical_url}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
