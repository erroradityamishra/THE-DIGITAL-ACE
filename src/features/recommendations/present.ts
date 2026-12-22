import type { RecommendationItem } from './types';

const WEIGHTS = ['goal', 'skill_gap', 'level', 'time', 'format', 'budget'] as const;

export function buildReasonLines(item: RecommendationItem): string[] {
  const reasons = item.reasons.filter((reason) => reason !== 'Covers no unmet skill');

  const positiveKeys = WEIGHTS.filter((key) => item.breakdown[key] > 0);
  return positiveKeys.flatMap((_, index) => reasons[index] === undefined ? [] : [reasons[index]]);
}
