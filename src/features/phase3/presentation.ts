export interface ResourceFilters {
  topic: string;
  skill: string;
  level: string;
  format: string;
  cost: string;
}

export const MAX_MENTOR_MESSAGE_LENGTH = 1000;

export function buildResourcePath(filters: ResourceFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const normalized = value.trim();
    if (normalized) params.set(key, normalized);
  }
  const query = params.toString();
  return query ? `/api/resources?${query}` : '/api/resources';
}

export function validateMentorMessage(message: string): string | null {
  const normalized = message.trim();
  if (!normalized) return 'Enter a question for the AI Mentor.';
  if (normalized.length > MAX_MENTOR_MESSAGE_LENGTH) {
    return 'Keep your question to 1,000 characters or fewer.';
  }
  return null;
}

export function isApprovedResourceUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.length > 0;
  } catch {
    return false;
  }
}
