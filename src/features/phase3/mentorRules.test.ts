import { describe, expect, it } from 'vitest';
import { MENTOR_RULES, localAnswer } from './mentorRules';

describe('mentorRules', () => {
  it('defines the grounded mentor rules', () => {
    expect(MENTOR_RULES.length).toBeGreaterThanOrEqual(4);
    expect(MENTOR_RULES.join(' ')).toMatch(/approved resource catalogue/i);
  });

  it('references the current roadmap step and cites approved sources', () => {
    const response = localAnswer('Explain SQL joins', 'SQL for Data Analysis');
    expect(response.answer).toContain('SQL for Data Analysis');
    expect(response.sources[0].url).toBe('https://sqlbolt.com');
  });

  it('abstains on placement and grade promises', () => {
    const response = localAnswer('Will I get a placement and high salary?', 'Python for Data Analysis');
    expect(response.confidence).toBe('abstained');
    expect(response.answer).toMatch(/can’t predict or promise/);
  });
});
