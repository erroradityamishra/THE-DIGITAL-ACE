import { Badge, Chip } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Progress } from '../../components/ui/Progress';
import type { RoadmapStep } from './roadmap.types';

export interface StageData extends RoadmapStep {
  objective: string;
  skills: string[];
  resource: string;
  progress: number;
}

interface RoadmapTimelineProps {
  stages: StageData[];
  currentStageIndex: number;
  onContinueStage?: (stage: StageData) => void;
  className?: string;
}

const STAGE_OBJECTIVES: Record<string, string> = {
  'spreadsheet-fundamentals': 'Clean tabular data, build pivot tables, and automate summaries with XLOOKUP and conditional formulas.',
  'sql': 'Query multi-table relational databases using INNER/LEFT joins, GROUP BY aggregations, CTEs, and window functions.',
  'python-data-analysis': 'Manipulate DataFrames with Pandas, compute summary statistics in NumPy, and automate data cleaning scripts.',
  'dashboarding': 'Design clear charts with Matplotlib and Seaborn, and apply visual storytelling principles for stakeholder reports.',
  'portfolio-project': 'Complete 2 end-to-end portfolio case studies (E-Commerce Sales SQL+Power BI & Student Retention Python EDA) ready for GitHub and resume review.',
};

const STAGE_SKILLS: Record<string, string[]> = {
  'spreadsheet-fundamentals': ['Pivot Tables', 'Data Cleaning'],
  'sql': ['Joins & Subqueries', 'Window Functions'],
  'python-data-analysis': ['Pandas', 'NumPy'],
  'dashboarding': ['Matplotlib', 'Seaborn'],
  'portfolio-project': ['Power Query', 'DAX Measures'],
};

const STAGE_RESOURCES: Record<string, string> = {
  'spreadsheet-fundamentals': 'ExcelIsFun',
  'sql': 'SQLBolt + Mode',
  'python-data-analysis': 'Kaggle Learn',
  'dashboarding': 'Storytelling with Data',
  'portfolio-project': 'Microsoft Learn',
};

function getStageStatus(index: number, currentIndex: number): 'completed' | 'current' | 'upcoming' {
  if (index < currentIndex) return 'completed';
  if (index === currentIndex) return 'current';
  return 'upcoming';
}

function StatusDot({ status }: { status: 'completed' | 'current' | 'upcoming' }) {
  switch (status) {
    case 'completed':
      return (
        <span className="absolute -left-[35px] top-6 w-5 h-5 rounded-full bg-mint text-text flex items-center justify-center ring-4 ring-surface dark:ring-surface dark:bg-emerald-primary dark:text-white" aria-hidden="true">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
      );
    case 'current':
      return (
        <span className="absolute -left-[35px] top-6 w-5 h-5 rounded-full bg-mint text-text flex items-center justify-center ring-4 ring-surface dark:ring-surface" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-text dark:bg-white" aria-hidden="true" />
        </span>
      );
    case 'upcoming':
      return (
        <span className="absolute -left-[35px] top-6 w-5 h-5 rounded-full bg-surface-container-lowest dark:bg-surface-container border-2 border-outline-variant dark:border-outline ring-4 ring-surface dark:ring-surface" aria-hidden="true" />
      );
  }
}

function StageCard({ stage, index, status, isCapstone, onContinue }: { stage: StageData; index: number; status: 'completed' | 'current' | 'upcoming'; isCapstone: boolean; onContinue?: (stage: StageData) => void }) {
  const isCurrent = status === 'current';
  const isCompleted = status === 'completed';

  const badgeText = isCompleted
    ? 'Completed · 100%'
    : isCurrent
    ? `In Progress · ${stage.progress}%`
    : isCapstone
    ? 'Capstone'
    : stage.progress > 0
    ? `Up Next · ${stage.progress}%`
    : 'Not Started';

  const badgeVariant = isCompleted
    ? 'success'
    : isCurrent
    ? 'warning'
    : isCapstone
    ? 'purple'
    : 'default';

  return (
    <article
      className={`relative flex flex-col gap-3 p-5 transition-all duration-state-change ${
        isCurrent
          ? 'border-2 border-mint dark:border-emerald-primary bg-surface-container-lowest'
          : 'border border-border bg-surface-container-lowest dark:bg-surface-container-low'
      } rounded-card`}
    >
      <StatusDot status={status} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className={`font-mono text-mono-sm ${isCurrent ? 'text-mint dark:text-emerald-primary' : isCompleted ? 'text-mint dark:text-emerald-primary' : 'text-muted'}`}>
            Stage {index + 1}{isCurrent && ' · Current Focus'}
          </span>
          <h2 className="mt-0.5 font-title text-title-lg font-semibold">{stage.title}</h2>
        </div>
        <Badge variant={badgeVariant} size="sm">
          {badgeText}
        </Badge>
      </div>

      <p className="font-body text-body-sm text-muted">{stage.objective}</p>

      {isCurrent && <Progress value={stage.progress} max={100} size="sm" variant="mint" />}

      <div className="flex flex-wrap items-center gap-2">
        {stage.skills.map((skill) => (
          <Chip key={skill} variant="default" className="px-2.5 py-1 text-xs">
            {skill}
          </Chip>
        ))}
        <Chip variant="default" className="px-2.5 py-1 text-xs">
          Resource: {stage.resource}
        </Chip>
      </div>

      {isCurrent && (
        <Button variant="primary" size="md" fullWidth className="mt-2" onClick={() => onContinue?.(stage)}>
          Complete Stage {index + 1}
        </Button>
      )}
    </article>
  );
}

export function RoadmapTimeline({ stages, currentStageIndex, onContinueStage, className = '' }: RoadmapTimelineProps) {
  return (
    <section aria-label="Roadmap stages" className={`relative flex flex-col gap-5 pl-6 border-l-2 border-border ml-3 ${className}`}>
      {stages.map((stage, index) => {
        const status = getStageStatus(index, currentStageIndex);
        const isCapstone = index === stages.length - 1;

        return (
          <StageCard
            key={stage.id}
            stage={{
              ...stage,
              objective: stage.objective || STAGE_OBJECTIVES[stage.skill_key] || '',
              skills: stage.skills?.length ? stage.skills : STAGE_SKILLS[stage.skill_key] || [],
              resource: stage.resource || STAGE_RESOURCES[stage.skill_key] || '',
              progress: stage.progress ?? 0,
            }}
            index={index}
            status={status}
            isCapstone={isCapstone}
            onContinue={onContinueStage}
          />
        );
      })}
    </section>
  );
}

export function RoadmapHeader({
  templateTitle,
  completionPercentage,
  nextAction,
  completedStages,
  totalStages,
  hoursPerWeek = 12,
}: {
  templateTitle: string;
  completionPercentage: number;
  nextAction: string | null;
  completedStages: number;
  totalStages: number;
  hoursPerWeek?: number;
}) {
  return (
    <section className="bg-focal text-surface border border-focal rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <Badge variant="mint" size="sm" className="self-start w-fit font-mono text-mono-sm">
          PERSONALIZED PATH · {hoursPerWeek} HRS/WEEK
        </Badge>
        <h1 className="font-headline text-headline-lg">{templateTitle}</h1>
        <p className="font-body text-body-md text-surface/75">
          {totalStages} structured stages from spreadsheet foundations to portfolio-ready analytics projects.
        </p>
      </div>
      <div className="flex flex-col gap-2 w-full min-w-0 md:min-w-[220px] md:w-auto">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm text-surface/75">Overall completion</span>
          <span className="font-mono text-mono-md text-acid-mint tabular-nums">{Math.round(completionPercentage)}%</span>
        </div>
        <Progress
          value={completionPercentage}
          max={100}
          size="sm"
          variant="mint"
          className="w-full [&>div:nth-child(2)]:bg-white/15"
        />
        <span className="font-body text-body-sm text-surface/75">
          {completedStages} of {totalStages} stages completed · {nextAction ? `Stage ${nextAction} active` : 'All stages completed'}
        </span>
      </div>
    </section>
  );
}