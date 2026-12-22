import { describe, expect, it } from 'vitest';
import type { RecommendationItem } from './types';
import { buildReasonLines } from './present';

const item: RecommendationItem = {
  id: 'resource-1',
  title: 'Intro to data',
  provider: 'Example provider',
  canonical_url: 'https://example.com/data',
  level: 'beginner',
  format: 'course',
  is_free: true,
  estimated_hours: 5,
  score: 65,
  breakdown: {
    goal: 25,
    skill_gap: 0,
    level: 10,
    time: 15,
    format: 0,
    budget: 5,
  },
  reasons: [
    'Matches your Data Analyst goal',
    'Covers no unmet skill',
    'One level away from your beginner level',
    'Fits within your weekly time budget',
    'Free resource',
  ],
};

describe('buildReasonLines', () => {
  it('returns positive breakdown reasons in weight order, skips zero-point reasons, and preserves backend text', () => {
    expect(buildReasonLines(item)).toEqual([
      'Matches your Data Analyst goal',
      'One level away from your beginner level',
      'Fits within your weekly time budget',
      'Free resource',
    ]);
  });
});
