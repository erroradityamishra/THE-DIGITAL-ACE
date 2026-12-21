import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import { AsyncErrorState } from './AsyncErrorState';
import type { ProgressStatus, RoadmapResponse } from './roadmap.types';

export function RoadmapPage({ title = 'Roadmap' }: { title?: string }) {
  const { getAccessToken } = useAuth();
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savingStep, setSavingStep] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    apiFetch<RoadmapResponse>('/api/roadmap', getAccessToken)
      .then((result) => { if (active) setRoadmap(result); })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your roadmap.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [getAccessToken, reload]);

  const updateStep = async (stepId: string, status: ProgressStatus) => {
    setSavingStep(stepId);
    setSaveError(null);
    try {
      const updatedRoadmap = await apiFetch<RoadmapResponse>('/api/progress', getAccessToken, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step_id: stepId, status }),
      });
      setRoadmap(updatedRoadmap);
    } catch (error: unknown) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save roadmap progress.');
    } finally {
      setSavingStep(null);
    }
  };

  const completedCount = roadmap?.steps.filter((step) => step.status === 'completed').length ?? 0;
  const allComplete = Boolean(roadmap?.steps.length) && completedCount === roadmap?.steps.length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Your learning path</p>
        <h1 className="text-3xl font-bold sm:text-4xl">{title === 'Progress' ? 'Progress' : 'Learning Roadmap'}</h1>
        <p className="max-w-2xl text-sm text-muted">Mark each milestone as you complete it. Your progress is saved to your account.</p>
      </header>

      {loading ? <p role="status" aria-live="polite" aria-busy="true" className="py-4 text-muted">Loading your roadmap…</p> : null}
      {!loading && loadError ? <AsyncErrorState title="Could not load your roadmap" message={loadError} onRetry={() => setReload((value) => value + 1)} /> : null}

      {!loading && !loadError && roadmap?.steps.length === 0 ? (
        <section className="rounded-card border border-border bg-surface p-6" aria-labelledby="roadmap-empty-title">
          <h2 id="roadmap-empty-title" className="text-xl font-semibold">No roadmap is available yet</h2>
          <p className="mt-2 text-sm text-muted">Save your learning profile to select a roadmap for your goal.</p>
          <Link to="/profile" className="mt-5 inline-flex h-11 items-center rounded-control bg-mint px-5 font-semibold focus-visible:ring-2 focus-visible:ring-focal">Set up learning profile</Link>
        </section>
      ) : null}

      {!loading && !loadError && roadmap && roadmap.steps.length > 0 ? (
        <>
          <section className="rounded-card border border-border bg-surface p-5 sm:p-6" aria-labelledby="roadmap-title">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Selected pathway</p>
                <h2 id="roadmap-title" className="mt-1 text-2xl font-semibold">{roadmap.template?.title}</h2>
              </div>
              <p className="text-sm font-semibold tabular-nums">{Math.round(roadmap.completion_percentage)}% complete</p>
            </div>
            <progress className="mt-4 h-3 w-full accent-mint" value={roadmap.completion_percentage} max={100} aria-label="Roadmap completion" />
            <p className="mt-3 text-sm text-muted" aria-live="polite">{roadmap.next_action ? `Next action: ${roadmap.next_action.title}` : (allComplete ? 'All roadmap steps are marked complete.' : 'No next action is available yet.')}</p>
          </section>

          {saveError ? <AsyncErrorState title="Could not save your progress" message={saveError} /> : null}

          <section aria-labelledby="roadmap-steps-title">
            <h2 id="roadmap-steps-title" className="text-2xl font-semibold">Roadmap steps</h2>
            <ol className="mt-4 space-y-3">
              {roadmap.steps.map((step) => (
                <li key={step.id} className="rounded-card border border-border bg-surface p-4 sm:p-5">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-sm font-semibold text-text" aria-hidden="true">{step.sequence_no}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{step.title}</h3>
                      <p className="mt-1 text-sm capitalize text-muted">{step.skill_key.replace(/-/g, ' ')} · {step.estimated_hours} estimated {step.estimated_hours === 1 ? 'hour' : 'hours'}</p>
                    </div>
                    <label className="flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={step.status === 'completed'}
                        disabled={savingStep !== null}
                        onChange={(event) => updateStep(step.id, event.target.checked ? 'completed' : 'not_started')}
                        className="h-5 w-5 accent-mint focus-visible:ring-2 focus-visible:ring-focal"
                      />
                      <span>{step.status === 'completed' ? 'Complete' : 'Mark complete'}<span className="sr-only">: {step.title}</span></span>
                    </label>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          {savingStep ? <p role="status" aria-live="polite" aria-busy="true" className="text-sm text-muted">Saving your progress…</p> : null}
        </>
      ) : null}
    </div>
  );
}
