import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../app/AuthProvider';
import { ThemeProvider } from '../../app/ThemeProvider';
import { AuthPage } from './AuthPage';

describe('AuthPage', () => {
  beforeAll(() => {
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => { storage.set(key, value); },
      removeItem: (key: string) => { storage.delete(key); },
    });
    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      location: { origin: 'http://localhost' },
    });
  });

  afterAll(() => vi.unstubAllGlobals());

  const render = (path: string) => renderToStaticMarkup(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <AuthPage />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

  it('renders the Gemini-style sign-in card with working form controls', () => {
    const html = render('/login');
    expect(html).toContain('auth-gemini__card');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('id="auth-email"');
    expect(html).toContain('id="auth-password"');
    expect(html).toContain('aria-label="Toggle dark mode"');
    expect(html).toContain('Sign in to Digital ACE');
  });

  it('renders registration mode from the route', () => {
    const html = render('/register');
    expect(html).toContain('Create student account');
    expect(html).toContain('Start your');
  });
});
