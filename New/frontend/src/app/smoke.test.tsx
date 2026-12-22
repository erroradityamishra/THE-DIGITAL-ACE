import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './AuthProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from '../components/ui/Toast';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { RecommendationsPage } from '../features/recommendations/RecommendationsPage';
import { RoadmapPage } from '../features/phase3/RoadmapPage';
import { ResourceLibraryPage } from '../features/phase3/ResourceLibraryPage';
import { AIMentorPage } from '../features/phase3/AIMentorPage';
import { ProgressPage } from '../features/progress/ProgressPage';
import { CareerGuidancePage } from '../features/career/CareerGuidancePage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AuthPage } from '../features/auth/AuthPage';

const pages = [
  ['auth', <AuthPage />],
  ['dashboard', <DashboardPage />],
  ['profile', <ProfilePage />],
  ['recommendations', <RecommendationsPage />],
  ['roadmap', <RoadmapPage />],
  ['resources', <ResourceLibraryPage />],
  ['mentor', <AIMentorPage />],
  ['progress', <ProgressPage />],
  ['career', <CareerGuidancePage />],
  ['settings', <SettingsPage />],
] as const;

describe('page smoke render', () => {
  const originalError = console.error;

  beforeAll(() => {
    console.error = (message: unknown, ...args: unknown[]) => {
      if (typeof message === 'string' && message.includes('useLayoutEffect does nothing on the server')) return;
      originalError(message, ...args);
    };
    const storage = new Map<string, string>();
    const localStorage = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => { storage.set(key, value); },
      removeItem: (key: string) => { storage.delete(key); },
    };
    vi.stubGlobal('localStorage', localStorage);
    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      location: { origin: 'http://localhost' },
      localStorage,
    });
  });

  afterAll(() => {
    console.error = originalError;
    vi.unstubAllGlobals();
  });

  it.each(pages)('renders %s without throwing', (_name, element) => {
    const html = renderToStaticMarkup(
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter>{element}</MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>,
    );
    expect(html.length).toBeGreaterThan(0);
  });
});
