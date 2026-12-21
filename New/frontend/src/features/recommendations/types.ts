export interface RecommendationBreakdown {
  goal: number;
  skill_gap: number;
  level: number;
  time: number;
  format: number;
  budget: number;
}

export interface RecommendationItem {
  id: string;
  title: string;
  provider: string;
  canonical_url: string;
  level: string;
  format: string;
  is_free: boolean;
  estimated_hours: number;
  score: number;
  breakdown: RecommendationBreakdown;
  reasons: string[];
}

export interface RecommendationTemplateStep {
  id: string;
  title: string;
  sequence_no: number;
}

export interface RecommendationResponse {
  goal: string;
  template: {
    id: string;
    title: string;
    steps: RecommendationTemplateStep[];
  };
  items: RecommendationItem[];
  generated_at: string;
}
