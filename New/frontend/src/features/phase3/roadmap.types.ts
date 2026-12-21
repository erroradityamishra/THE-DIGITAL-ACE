export type ProgressStatus = 'not_started' | 'completed';

export interface RoadmapStep {
  id: string;
  title: string;
  skill_key: string;
  sequence_no: number;
  estimated_hours: number;
  status: ProgressStatus;
}

export interface RoadmapResponse {
  goal: string | null;
  template: {
    id: string;
    title: string;
  } | null;
  steps: RoadmapStep[];
  completion_percentage: number;
  next_action: Pick<RoadmapStep, 'id' | 'title' | 'sequence_no'> | null;
}
