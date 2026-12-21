import { describe, expect, it } from 'vitest';
import type { PreferenceDraft } from './types';
import { profileFormReducer } from './profileFormState';

const draft: PreferenceDraft = {
  goal: 'data_analyst',
  current_level: 'beginner',
  known_skills: ['sql'],
  weekly_hours: 5,
  format: 'video',
  language: 'en',
  budget: 'free_only',
};

describe('ProfilePage save/edit state', () => {
  it('hides the saved recommendations affordance after editing a field', () => {
    const savedState = profileFormReducer({ draft, saved: false }, { type: 'saved', draft });
    expect(savedState.saved).toBe(true);

    const editedState = profileFormReducer(savedState, {
      type: 'edit',
      update: (current) => ({ ...current, weekly_hours: 8 }),
    });

    expect(editedState.draft.weekly_hours).toBe(8);
    expect(editedState.saved).toBe(false);
  });
});
