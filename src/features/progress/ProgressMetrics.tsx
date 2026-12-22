import { Card } from '../../components/ui/Card';

export interface ProgressMetric {
  label: string;
  value: string;
  description: string;
  highlight?: boolean;
}

export interface ProgressMetricsProps {
  metrics: ProgressMetric[];
}

export function ProgressMetrics({ metrics }: ProgressMetricsProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" aria-label="Progress metrics">
      {metrics.map((metric, index) => (
        <Card
          key={index}
          variant={metric.highlight ? 'highlight' : 'elevated'}
          padding="md"
          className="flex flex-col gap-1.5"
        >
          <span className="text-label-sm font-semibold uppercase tracking-[0.12em] text-muted">
            {metric.label}
          </span>
          <span className="text-headline-lg font-bold tabular-nums text-text">
            {metric.value}
          </span>
          <span className="text-body-sm text-muted">{metric.description}</span>
        </Card>
      ))}
    </section>
  );
}