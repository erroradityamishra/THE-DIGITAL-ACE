export interface PreferenceDraft {
  goal: string;
  current_level: string;
  known_skills: string[];
  weekly_hours: number;
  format: string;
  language: string;
  budget: string;
}

export interface ProfileOptions {
  goals: string[];
  levels: string[];
  formats: string[];
  languages: string[];
  budgets: string[];
  skills_by_goal: Record<string, string[]>;
}

export interface SavedPreferences extends PreferenceDraft {
  id: string;
  profile_id: string;
}

export interface ProfileResponse {
  profile: {
    id: string;
    auth_user_id: string;
    display_name: string | null;
    course: string | null;
  } | null;
  preferences: SavedPreferences | null;
  options: ProfileOptions;
}
