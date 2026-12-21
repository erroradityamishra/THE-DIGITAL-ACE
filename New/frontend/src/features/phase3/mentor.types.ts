export interface MentorSource {
  title: string;
  provider?: string;
  url: string;
}

export interface MentorResponse {
  answer: string;
  sources: MentorSource[];
  confidence: string | number;
}
