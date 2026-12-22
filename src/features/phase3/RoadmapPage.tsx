import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import { AsyncErrorState } from './AsyncErrorState';
import { RoadmapTimeline, RoadmapHeader } from './RoadmapTimeline';
import type { ProgressStatus, RoadmapResponse, RoadmapStep } from './roadmap.types';

interface StageData extends RoadmapStep {
  objective: string;
  skills: string[];
  resource: string;
  progress: number;
}

export function RoadmapPage({ title = 'Roadmap' }: { title?: string }) {
  const { getAccessToken } = useAuth();
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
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

  const completeStage = (stepId: string) => {
    setRoadmap((current) => {
      if (!current) return current;
      const steps = current.steps.map((step) =>
        step.id === stepId ? { ...step, status: 'completed' as ProgressStatus } : step,
      );
      const completed = steps.filter((step) => step.status === 'completed').length;
      const next = steps.find((step) => step.status !== 'completed');
      return {
        ...current,
        steps,
        completion_percentage: Math.round((completed / steps.length) * 100),
        next_action: next ? { id: next.id, title: next.title, sequence_no: next.sequence_no } : null,
      };
    });
  };

  const completedCount = roadmap?.steps.filter((step) => step.status === 'completed').length ?? 0;
  const totalStages = roadmap?.steps.length ?? 0;
  const allComplete = Boolean(totalStages) && completedCount === totalStages;

  // Find current stage index (first not completed, or last if all complete)
  const currentStageIndex = roadmap?.steps.findIndex((step) => step.status !== 'completed') ?? (allComplete ? totalStages - 1 : 0);

  // Enrich steps with additional data for the timeline
  const enrichedStages: StageData[] = roadmap?.steps.map((step) => ({
    ...step,
    objective: '',
    skills: [],
    resource: '',
    progress: step.status === 'completed' ? 100 : 0,
  })) ?? [];

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <p role="status" aria-live="polite" aria-busy="true" className="py-4 text-muted">
          Loading your roadmap…
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <AsyncErrorState title="Could not load your roadmap" message={loadError} onRetry={() => setReload((value) => value + 1)} />
      </div>
    );
  }

  if (!roadmap || roadmap.steps.length === 0) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Your learning path</p>
          <h1 className="text-3xl font-bold sm:text-4xl">{title === 'Progress' ? 'Progress' : 'Learning Roadmap'}</h1>
          <p className="max-w-2xl text-sm text-muted">Mark each milestone as you complete it. Your progress is saved to your account.</p>
        </header>
        <section className="rounded-card border border-border bg-surface p-6" aria-labelledby="roadmap-empty-title">
          <h2 id="roadmap-empty-title" className="text-xl font-semibold">No roadmap is available yet</h2>
          <p className="mt-2 text-sm text-muted">Save your learning profile to select a roadmap for your goal.</p>
          <Link to="/profile" className="mt-5 inline-flex h-11 items-center rounded-control bg-mint px-5 font-semibold focus-visible:ring-2 focus-visible:ring-focal">
            Set up learning profile
          </Link>
        </section>
      </div>
    );
  }

  const nextActionText = roadmap.next_action
    ? String(roadmap.next_action.sequence_no)
    : allComplete
    ? null
    : String(currentStageIndex + 1);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <RoadmapHeader
        templateTitle={roadmap.template?.title ?? 'Learning Roadmap'}
        completionPercentage={roadmap.completion_percentage}
        nextAction={nextActionText}
        completedStages={completedCount}
        totalStages={totalStages}
      />

      <RoadmapTimeline
        stages={enrichedStages}
        currentStageIndex={allComplete ? totalStages - 1 : currentStageIndex}
        onContinueStage={(stage) => completeStage(stage.id)}
      />
    </div>
  );
}