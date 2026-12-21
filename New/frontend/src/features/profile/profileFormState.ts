import type { PreferenceDraft } from './types';

export interface ProfileFormState {
  draft: PreferenceDraft;
  saved: boolean;
}

export type ProfileFormAction =
  | { type: 'edit'; update: (draft: PreferenceDraft) => PreferenceDraft }
  | { type: 'save-started' }
  | { type: 'saved'; draft: PreferenceDraft };

export function profileFormReducer(state: ProfileFormState, action: ProfileFormAction): ProfileFormState {
  switch (action.type) {
    case 'edit':
      return { draft: action.update(state.draft), saved: false };
    case 'save-started':
      return { ...state, saved: false };
    case 'saved':
      return { draft: action.draft, saved: true };
  }
}
