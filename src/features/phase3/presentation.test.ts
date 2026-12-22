import { describe, expect, it } from 'vitest';
import {
  buildResourcePath,
  isApprovedResourceUrl,
  validateMentorMessage,
} from './presentation';

describe('buildResourcePath', () => {
  it('encodes only the supplied non-empty filters', () => {
    expect(buildResourcePath({
      topic: ' data_analyst ',
      skill: 'python-data-analysis',
      level: '',
      format: 'interactive',
      cost: 'free',
    })).toBe('/api/resources?topic=data_analyst&skill=python-data-analysis&format=interactive&cost=free');
  });

  it('leaves the catalogue path clean when no filters are selected', () => {
    expect(buildResourcePath({ topic: ' ', skill: '', level: '', format: '', cost: '' }))
      .toBe('/api/resources');
  });
});

describe('validateMentorMessage', () => {
  it('requires a non-blank question and enforces the message limit', () => {
    expect(validateMentorMessage('  ')).toBe('Enter a question for the AI Mentor.');
    expect(validateMentorMessage('x'.repeat(1001))).toBe('Keep your question to 1,000 characters or fewer.');
    expect(validateMentorMessage('  How do I join two tables?  ')).toBeNull();
  });
});

describe('isApprovedResourceUrl', () => {
  it('allows valid HTTPS URLs and rejects invalid or non-HTTPS links', () => {
    expect(isApprovedResourceUrl('https://sqlbolt.com/')).toBe(true);
    expect(isApprovedResourceUrl('https://sqlbolt.com/?redirect=elsewhere')).toBe(true);
    expect(isApprovedResourceUrl('javascript:alert(1)')).toBe(false);
    expect(isApprovedResourceUrl('http://example.com/learn')).toBe(false);
    expect(isApprovedResourceUrl('not-a-url')).toBe(false);
  });
});
