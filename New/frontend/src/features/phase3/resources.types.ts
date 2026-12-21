export interface ResourceItem {
  id: string;
  title: string;
  provider: string;
  canonical_url: string;
  skill_tags: string[];
  goal_tags: string[];
  level: string;
  format: string;
  cost: 'free' | 'paid';
  estimated_hours: number;
  last_verified_at: string | null;
}

export type ResourceResponse = ResourceItem[];
