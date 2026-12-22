import { describe, expect, it } from 'vitest';
import { resolveAuthRedirect } from './redirect';

describe('resolveAuthRedirect', () => {
  it('returns dashboard when no protected path was requested', () => {
    expect(resolveAuthRedirect(null)).toBe('/dashboard');
  });

  it('returns the requested protected path', () => {
    expect(resolveAuthRedirect({ from: '/roadmap' })).toBe('/roadmap');
  });

  it('ignores unsafe redirect targets', () => {
    expect(resolveAuthRedirect({ from: 'https://evil.example' })).toBe('/dashboard');
    expect(resolveAuthRedirect({ from: '/login' })).toBe('/dashboard');
  });
});
