export interface ResourceFilters {
  topic: string;
  skill: string;
  level: string;
  format: string;
  cost: string;
}

export const MAX_MENTOR_MESSAGE_LENGTH = 1000;

const APPROVED_RESOURCE_URLS = new Set([
  'https://docs.python.org/3/tutorial/',
  'https://sqlbolt.com/',
  'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/',
  'https://support.microsoft.com/en-us/excel',
  'https://react.dev/learn',
  'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
  'https://developer.mozilla.org/en-US/docs/Learn',
]);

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
  return APPROVED_RESOURCE_URLS.has(url);
}
