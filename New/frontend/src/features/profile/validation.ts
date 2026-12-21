import type { PreferenceDraft, ProfileOptions } from './types';

export function validateProfile(draft: PreferenceDraft, options: ProfileOptions): Record<string, string> {
  const errors: Record<string, string> = {};
  const requiredChoices = [
    ['goal', draft.goal, options.goals],
    ['current_level', draft.current_level, options.levels],
    ['format', draft.format, options.formats],
    ['language', draft.language, options.languages],
    ['budget', draft.budget, options.budgets],
  ] as const;

  for (const [field, value, allowed] of requiredChoices) {
    if (!value) errors[field] = 'Choose an option.';
    else if (!allowed.includes(value)) errors[field] = 'Choose a valid option.';
  }

  if (!Number.isInteger(draft.weekly_hours) || draft.weekly_hours < 1 || draft.weekly_hours > 40) {
    errors.weekly_hours = 'Enter a whole number from 1 to 40.';
  }

  const validSkills = options.skills_by_goal[draft.goal] ?? [];
  if (draft.known_skills.some((skill) => !validSkills.includes(skill))) {
    errors.known_skills = 'Remove skills that are not available for the selected goal.';
  }

  return errors;
}
