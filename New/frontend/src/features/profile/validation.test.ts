import { describe, expect, it } from 'vitest';
import type { PreferenceDraft, ProfileOptions } from './types';
import { validateProfile } from './validation';

const options: ProfileOptions = {
  goals: ['data_analyst', 'web_developer'],
  levels: ['beginner', 'intermediate', 'advanced'],
  formats: ['video', 'article', 'course', 'interactive', 'any'],
  languages: ['en', 'hi'],
  budgets: ['free_only', 'free_or_paid'],
  skills_by_goal: {
    data_analyst: ['spreadsheets', 'sql'],
    web_developer: ['html_css', 'javascript'],
  },
};

const validDraft: PreferenceDraft = {
  goal: 'data_analyst',
  current_level: 'beginner',
  known_skills: ['sql'],
  weekly_hours: 5,
  format: 'video',
  language: 'en',
  budget: 'free_only',
};

describe('validateProfile', () => {
  it('requires goal, level, format, language, and budget', () => {
    const errors = validateProfile(
      { ...validDraft, goal: '', current_level: '', format: '', language: '', budget: '' },
      options,
    );

    expect(errors).toHaveProperty('goal');
    expect(errors).toHaveProperty('current_level');
    expect(errors).toHaveProperty('format');
    expect(errors).toHaveProperty('language');
    expect(errors).toHaveProperty('budget');
  });

  it.each([0, 41, 1.5, Number.NaN])('rejects invalid weekly_hours: %s', (weekly_hours) => {
    expect(validateProfile({ ...validDraft, weekly_hours }, options)).toHaveProperty('weekly_hours');
  });

  it('rejects known skill keys not offered for the selected goal', () => {
    expect(validateProfile({ ...validDraft, known_skills: ['javascript'] }, options)).toHaveProperty('known_skills');
  });

  it('accepts known skill keys offered for the selected goal', () => {
    expect(validateProfile({ ...validDraft, known_skills: ['spreadsheets', 'sql'] }, options)).not.toHaveProperty(
      'known_skills',
    );
  });

  it('returns no errors for a valid draft', () => {
    expect(validateProfile(validDraft, options)).toEqual({});
  });
});
