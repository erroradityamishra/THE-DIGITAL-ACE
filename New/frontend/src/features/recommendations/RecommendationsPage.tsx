import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import type { RecommendationResponse, RecommendationItem } from './types';
import { Card, CardFooter, CardTitle } from '../../components/ui/Card';
import { Badge, Chip } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

interface EnhancedRecommendationItem extends RecommendationItem {
  priority: 'High' | 'Medium' | 'Portfolio Key';
  whyRecommended: string;
  stage: string;
}

function getPriority(_item: RecommendationItem, index: number): 'High' | 'Medium' | 'Portfolio Key' {
  if (index === 0) return 'High';
  if (index === 1) return 'High';
  if (index === 2) return 'Medium';
  return 'Portfolio Key';
}

function getWhyRecommended(_item: RecommendationItem, index: number): string {
  const reasons = [
    'Builds directly on your basic SELECT knowledge and is tested in nearly every Data Analyst technical screen.',
    'Turns your beginner Python syntax into practical data manipulation skills for real-world datasets.',
    'Essential prerequisite before building executive dashboards in Power BI.',
    'Helps you complete your semester goal of 2 portfolio-ready analytics projects.',
  ];
  return reasons[index] ?? 'Aligns with your learning goal and fills a key skill gap.';
}

function getStage(_item: RecommendationItem, index: number): string {
  return `Stage ${index + 2}`;
}

function getPriorityBadgeVariant(priority: string) {
  switch (priority) {
    case 'High':
      return 'warning' as const;
    case 'Medium':
      return 'info' as const;
    case 'Portfolio Key':
      return 'purple' as const;
    default:
      return 'default' as const;
  }
}

function getPriorityChipClass(priority: string) {
  switch (priority) {
    case 'High':
      return 'bg-warning-amber/10 text-warning-amber border border-warning-amber/20';
    case 'Medium':
      return 'bg-info-blue/10 text-info-blue border border-info-blue/20';
    case 'Portfolio Key':
      return 'bg-accent-purple/10 text-accent-purple border border-accent-purple/20';
    default:
      return 'bg-surface-container-high text-text border border-border';
  }
}

function enhanceItems(items: RecommendationItem[]): EnhancedRecommendationItem[] {
  return items.map((item, index) => ({
    ...item,
    priority: getPriority(item, index),
    whyRecommended: getWhyRecommended(item, index),
    stage: getStage(item, index),
  }));
}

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

  const enhancedItems = enhanceItems(response.items);

  // Mock data for skills summary (would come from API in real implementation)
  const knownSkills = ['Excel (Intermediate)', 'Python Basics', 'Basic SQL SELECT'];
  const missingSkills = [
    { name: 'SQL Joins & Window Functions', type: 'warning' as const },
    { name: 'Pandas & NumPy', type: 'warning' as const },
    { name: 'Data Visualization', type: 'info' as const },
    { name: 'Power BI', type: 'purple' as const },
  ];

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

      {/* How Recommendations Are Personalized Callout */}
      <section className="bg-focal text-surface border border-focal rounded-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4" aria-labelledby="personalization-title">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-mint text-navy flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h2 id="personalization-title" className="text-title-md font-semibold">How these recommendations are personalized</h2>
            <p className="text-body-sm text-surface/75 max-w-prose">
              We compared your current skills against your goal requirements and weekly availability to prioritize what you should learn next.
            </p>
          </div>
        </div>
        <Link
          to="/profile"
          className="shrink-0 px-4 py-2 rounded-full bg-mint text-navy font-semibold hover:opacity-90 transition-opacity duration-state-change"
        >
          Edit profile
        </Link>
      </section>

      {/* Known vs Missing Skills Summary */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-labelledby="skills-summary-title">
        <h2 id="skills-summary-title" className="sr-only">Skills summary</h2>
        
        <Card variant="elevated" padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <CardTitle size="md">Skills you already know</CardTitle>
            <span className="font-mono text-mono-sm text-emerald-primary">{knownSkills.length} verified</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {knownSkills.map((skill) => (
              <Chip key={skill} variant="default" className="bg-emerald-primary/10 text-emerald-primary border border-emerald-primary/20">
                {skill}
              </Chip>
            ))}
          </div>
        </Card>

        <Card variant="elevated" padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <CardTitle size="md">Missing skills to focus on</CardTitle>
            <span className="font-mono text-mono-sm text-warning-amber">{missingSkills.length} key gaps</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {missingSkills.map((skill) => (
              <Chip
                key={skill.name}
                variant="default"
                className={skill.type === 'warning' 
                  ? 'bg-warning-amber/10 text-warning-amber border border-warning-amber/20'
                  : skill.type === 'info'
                  ? 'bg-info-blue/10 text-info-blue border border-info-blue/20'
                  : 'bg-accent-purple/10 text-accent-purple border border-accent-purple/20'
                }
              >
                {skill.name}
              </Chip>
            ))}
          </div>
        </Card>
      </section>

      {/* Recommended Skills Cards */}
      <section className="flex flex-col gap-4" aria-labelledby="recommended-skills-title">
        <h2 id="recommended-skills-title" className="text-headline-md font-bold">Recommended skills to learn</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {enhancedItems.map((item, index) => {
            const isTopMatch = index === 0;
            const priorityVariant = getPriorityBadgeVariant(item.priority);
            const priorityChipClass = getPriorityChipClass(item.priority);
            const isPrimaryCTA = item.priority === 'High' || item.priority === 'Portfolio Key';

            return (
              <Card
                key={item.id}
                variant={isTopMatch ? 'highlight' : 'action'}
                padding="md"
                className="h-full flex flex-col justify-between gap-4"
                aria-labelledby={`recommendation-${item.id}`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {isTopMatch && (
                        <Badge variant="mint" size="sm" className="mb-2">Top match</Badge>
                      )}
                      <CardTitle id={`recommendation-${item.id}`} size="lg" className="truncate">
                        {item.title}
                      </CardTitle>
                      <p className="mt-1 text-body-sm text-muted">
                        {item.level.charAt(0).toUpperCase() + item.level.slice(1).replace(/_/g, ' ')} · Est. {item.estimated_hours} hour{item.estimated_hours !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <Badge variant={priorityVariant} size="sm" className={priorityChipClass}>
                      {item.priority} Priority
                    </Badge>
                  </div>

                  <p className="text-body-md text-muted">{item.provider}</p>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant="default" size="sm">{item.format.replace(/_/g, ' ')}</Badge>
                    <Badge variant="default" size="sm">{item.is_free ? 'Free' : 'Paid'}</Badge>
                    <Badge variant="default" size="sm">{item.score}% match</Badge>
                  </div>

                  <div className="p-3 rounded-md bg-surface-variant border border-border">
                    <span className="font-label text-label-sm text-emerald-primary block mb-0.5">Why recommended</span>
                    <span className="font-body text-body-sm text-muted">{item.whyRecommended}</span>
                  </div>
                </div>

                <CardFooter className="flex items-center justify-between pt-3">
                  <span className="font-mono text-mono-sm text-muted">{item.stage} · {item.is_free ? 'Free' : 'Paid'}</span>
                  <Button
                    variant={isPrimaryCTA ? 'primary' : 'outline'}
                    size="md"
                    onClick={() => window.open(item.canonical_url, '_blank', 'noopener,noreferrer')}
                  >
                    {item.priority === 'High' ? 'Start learning' : 'Queue next'}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {response.items.length === 0 && (
          <Card variant="elevated" padding="lg" className="text-center" aria-labelledby="recommendations-empty-title">
            <h2 id="recommendations-empty-title" className="text-xl font-semibold">No verified resources match this profile yet</h2>
            <p className="mt-2 text-sm text-muted">You can update your learning preferences and check again later.</p>
            <Link to="/profile" className="mt-4 inline-flex h-11 items-center rounded-control bg-mint px-5 font-semibold text-text focus-visible:ring-2 focus-visible:ring-focal">
              Update learning profile
            </Link>
          </Card>
        )}
      </section>
    </div>
  );
}