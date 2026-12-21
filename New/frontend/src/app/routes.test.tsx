import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from './AuthProvider';
import { AppRoutes } from './routes';

vi.mock('./AuthProvider', () => ({ useAuth: vi.fn() }));

function renderRoute(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('phase 3 release routes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: { email: 'student@example.com' } as never,
      loading: false,
      configError: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getAccessToken: vi.fn(),
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it.each(['/mentor', '/roadmap', '/progress'])('%s remains an honest deferred placeholder', (path) => {
    const html = renderRoute(path);
    expect(html).toContain('Planned for Phase 4');
    expect(html).toContain('This screen is not built yet');
  });

  it('/resources remains the real Resource Library page', () => {
    expect(renderRoute('/resources')).toContain('Resource Library');
  });
});
