import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import { AsyncErrorState } from './AsyncErrorState';
import { buildResourcePath, isApprovedResourceUrl, type ResourceFilters } from './presentation';
import type { ResourceResponse } from './resources.types';

const EMPTY_FILTERS: ResourceFilters = { topic: '', skill: '', level: '', format: '', cost: '' };
const TOPICS = [
  { value: 'data_analyst', label: 'Data Analyst' },
  { value: 'web_developer', label: 'Web Developer' },
];
const SKILLS = [
  'spreadsheet-fundamentals', 'sql', 'python-data-analysis', 'dashboarding', 'portfolio-project',
  'html-css', 'javascript', 'react', 'api-integration', 'deploy-project',
];
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const FORMATS = ['video', 'article', 'course', 'interactive', 'any'];

export function ResourceLibraryPage() {
  const { getAccessToken } = useAuth();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [response, setResponse] = useState<ResourceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    apiFetch<ResourceResponse>(buildResourcePath(filters), getAccessToken)
      .then((result) => {
        if (active) setResponse(result);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load resources.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [filters, getAccessToken, reload]);

  const updateDraft = (field: keyof ResourceFilters, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Curated learning catalogue</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Resource Library</h1>
        <p className="max-w-2xl text-sm text-muted">Search approved learning resources and open only verified catalogue links.</p>
      </header>

      <form
        className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          setFilters({ ...draft });
        }}
        aria-label="Filter resources"
      >
        <label className="space-y-1 text-sm font-semibold">
          Topic
          <select value={draft.topic} onChange={(event) => updateDraft('topic', event.target.value)} className="block h-11 w-full rounded-control border border-border bg-surface px-4 font-normal focus-visible:ring-2 focus-visible:ring-focal">
            <option value="">All topics</option>
            {TOPICS.map((topic) => <option key={topic.value} value={topic.value}>{topic.label}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Skill
          <select value={draft.skill} onChange={(event) => updateDraft('skill', event.target.value)} className="block h-11 w-full rounded-control border border-border bg-surface px-4 font-normal focus-visible:ring-2 focus-visible:ring-focal">
            <option value="">All skills</option>
            {SKILLS.map((skill) => <option key={skill} value={skill}>{skill.replace(/-/g, ' ')}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Level
          <select value={draft.level} onChange={(event) => updateDraft('level', event.target.value)} className="block h-11 w-full rounded-control border border-border bg-surface px-4 font-normal focus-visible:ring-2 focus-visible:ring-focal">
            <option value="">All levels</option>
            {LEVELS.map((level) => <option key={level} value={level}>{level[0].toUpperCase() + level.slice(1)}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Format
          <select value={draft.format} onChange={(event) => updateDraft('format', event.target.value)} className="block h-11 w-full rounded-control border border-border bg-surface px-4 font-normal focus-visible:ring-2 focus-visible:ring-focal">
            <option value="">All formats</option>
            {FORMATS.map((format) => <option key={format} value={format}>{format[0].toUpperCase() + format.slice(1)}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Cost
          <select value={draft.cost} onChange={(event) => updateDraft('cost', event.target.value)} className="block h-11 w-full rounded-control border border-border bg-surface px-4 font-normal focus-visible:ring-2 focus-visible:ring-focal">
            <option value="">Any cost</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </label>
        <div className="flex flex-wrap items-end gap-3">
          <button type="submit" className="h-11 rounded-control bg-mint px-5 font-semibold text-text focus-visible:ring-2 focus-visible:ring-focal">Apply filters</button>
          <button
            type="button"
            className="h-11 rounded-control border border-border px-5 font-semibold focus-visible:ring-2 focus-visible:ring-focal"
            onClick={() => {
              setDraft(EMPTY_FILTERS);
              setFilters(EMPTY_FILTERS);
              setReload((value) => value + 1);
            }}
          >
            Clear
          </button>
        </div>
      </form>

      {loading ? <p role="status" aria-live="polite" aria-busy="true" className="py-4 text-muted">Loading approved resources…</p> : null}

      {!loading && loadError ? (
        <AsyncErrorState title="Could not load resources" message={loadError} onRetry={() => setReload((value) => value + 1)} />
      ) : null}

      {!loading && !loadError && response?.length === 0 ? (
        <section className="rounded-card border border-border bg-surface p-6" aria-labelledby="resources-empty-title">
          <h2 id="resources-empty-title" className="text-xl font-semibold">No approved resources match these filters</h2>
          <p className="mt-2 text-sm text-muted">Try a broader topic or clear one or more filters.</p>
        </section>
      ) : null}

      {!loading && !loadError && response && response.length > 0 ? (
        <section aria-labelledby="resources-list-title">
          <h2 id="resources-list-title" className="text-2xl font-semibold">Verified resources <span className="text-base font-normal text-muted">({response.length})</span></h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {response.map((resource) => (
              <li key={resource.id}>
                <article className="h-full rounded-card border border-border bg-surface p-5 sm:p-6" aria-labelledby={`resource-${resource.id}`}>
                  <h3 id={`resource-${resource.id}`} className="text-xl font-semibold">{resource.title}</h3>
                  <p className="mt-1 text-sm text-muted">{resource.provider}</p>
                  <dl className="mt-4 flex flex-wrap gap-2 text-sm">
                    <div className="rounded-control border border-border px-3 py-1.5"><dt className="sr-only">Level</dt><dd className="capitalize">{resource.level.replace(/_/g, ' ')}</dd></div>
                    <div className="rounded-control border border-border px-3 py-1.5"><dt className="sr-only">Format</dt><dd className="capitalize">{resource.format.replace(/_/g, ' ')}</dd></div>
                    <div className="rounded-control border border-border px-3 py-1.5"><dt className="sr-only">Estimated time</dt><dd>{resource.estimated_hours} estimated {resource.estimated_hours === 1 ? 'hour' : 'hours'}</dd></div>
                    <div className="rounded-control border border-border px-3 py-1.5"><dt className="sr-only">Cost</dt><dd>{resource.cost === 'free' ? 'Free' : 'Paid'}</dd></div>
                  </dl>
                  {resource.skill_tags.length + resource.goal_tags.length > 0 ? (
                    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Resource tags">
                      {[...resource.skill_tags, ...resource.goal_tags].map((tag) => <li key={tag} className="rounded-control bg-bg px-3 py-1 text-xs text-muted">{tag.replace(/-/g, ' ')}</li>)}
                    </ul>
                  ) : null}
                  <p className="mt-4 text-xs text-muted">{resource.last_verified_at ? `Verified ${resource.last_verified_at}` : 'Verification date unavailable'}</p>
                  {isApprovedResourceUrl(resource.canonical_url) ? (
                    <a href={resource.canonical_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block break-all text-sm font-semibold underline focus-visible:ring-2 focus-visible:ring-focal">
                      Open resource<span className="sr-only">: {resource.title} (opens in a new tab)</span>
                    </a>
                  ) : (
                    <p className="mt-4 text-sm text-muted">This resource does not have an approved link.</p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-sm text-muted">Want a learning sequence? View your <Link className="font-semibold underline focus-visible:ring-2 focus-visible:ring-focal" to="/roadmap">roadmap</Link>.</p>
    </div>
  );
}
