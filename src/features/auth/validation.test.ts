import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeCredentials, validateCredentials } from './validation';

afterEach(() => vi.unstubAllEnvs());

describe('validateCredentials', () => {
  it('requires an email and password', () => {
    expect(validateCredentials('login', '', '')).toEqual({
      email: 'Enter your email address.',
      password: 'Enter your password.',
    });
  });

  it('rejects an invalid email', () => {
    expect(validateCredentials('login', 'not-an-email', 'secret').email).toBe('Enter a valid email address.');
  });

  it('requires at least 8 characters when registering', () => {
    expect(validateCredentials('register', 'student@example.com', 'short').password).toBe(
      'Use at least 8 characters.',
    );
  });

  it('allows a non-empty password when logging in', () => {
    expect(validateCredentials('login', 'student@example.com', 'secret')).toEqual({});
  });

  it('returns no errors for a valid registration', () => {
    expect(validateCredentials('register', 'student@example.com', 'longpassword')).toEqual({});
  });

  it('trims email whitespace before submission', () => {
    expect(normalizeCredentials('  student@example.com  ', 'secret')).toEqual({
      email: 'student@example.com',
      password: 'secret',
    });
  });

  it('reports missing Supabase configuration', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    vi.resetModules();
    const { isSupabaseConfigured } = await import('../../lib/supabase');
    expect(isSupabaseConfigured()).toBe(false);
  });
});
