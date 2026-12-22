import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../app/ThemeProvider';
import { AuthForm } from './AuthForm';
import type { AuthMode } from './validation';
import { Button } from '../../components/ui/Button';

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const mode: AuthMode = location.pathname === '/register' ? 'register' : 'login';
  const [activeTab, setActiveTab] = useState<AuthMode>(mode);
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    setActiveTab(mode);
  }, [mode]);

  // shortcut: demo mode starts signed in; /login stays reachable so the sign-in form is usable without signing out
  const switchTab = (tab: AuthMode) => {
    setActiveTab(tab);
    navigate(tab === 'register' ? '/register' : '/login', { replace: true });
  };

  return (
    <main
      id="main-content"
      className="auth-gemini relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6"
    >
      <div className="auth-gemini__aurora" aria-hidden="true">
        <span className="auth-gemini__orb auth-gemini__orb--one" />
        <span className="auth-gemini__orb auth-gemini__orb--two" />
      </div>

      <div className="auth-gemini__card relative z-10 w-full max-w-[440px]">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-full" aria-label="Digital ACE Home">
            <span className="w-9 h-9 rounded-full bg-mint text-text flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">explore</span>
            </span>
            <span className="flex flex-col">
              <span className="font-display text-title-md text-text leading-none tracking-tight">DIGITAL ACE</span>
              <span className="font-label text-label-sm text-muted mt-0.5">Discover Your Potential</span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Toggle dark mode"
            className="w-9 h-9 p-0 rounded-full"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </Button>
        </div>

        <div
          className="auth-gemini__tabs relative mt-8 grid grid-cols-2"
          role="tablist"
          aria-label="Authentication mode"
        >
          <span
            aria-hidden="true"
            className={`auth-gemini__tab-indicator ${activeTab === 'register' ? 'translate-x-full' : ''}`}
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'login'}
            onClick={() => switchTab('login')}
            className={`relative z-10 py-2 rounded-full font-label text-label-md transition-colors duration-surface-enter ${
              activeTab === 'login' ? 'text-surface' : 'text-muted hover:text-text'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'register'}
            onClick={() => switchTab('register')}
            className={`relative z-10 py-2 rounded-full font-label text-label-md transition-colors duration-surface-enter ${
              activeTab === 'register' ? 'text-surface' : 'text-muted hover:text-text'
            }`}
          >
            Create account
          </button>
        </div>

        <section key={activeTab} className="auth-gemini__panel mt-7">
          <div className="flex flex-col gap-3">
            <span className="self-start px-3 py-1 rounded-full border border-border bg-bg/80 font-mono text-mono-sm text-muted">
              AI-POWERED · STUDENT FIRST
            </span>
            <h1 className="font-display text-headline-lg text-text text-balance">
              {activeTab === 'login' ? (
                <>Welcome back to <span className="auth-gemini__accent">Digital ACE</span></>
              ) : (
                <>Start your <span className="auth-gemini__accent">learning path</span></>
              )}
            </h1>
            <p className="font-body text-body-md text-muted text-pretty">
              {activeTab === 'login'
                ? 'Sign in with your university email to continue your roadmap.'
                : 'Set up your student profile to receive a personalized learning roadmap.'}
            </p>
          </div>

          <div className="mt-6">
            <AuthForm mode={activeTab} />
          </div>

          <p className="mt-6 font-body text-body-sm text-muted text-center">
            {activeTab === 'login' ? 'New to Digital ACE?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => switchTab(activeTab === 'login' ? 'register' : 'login')}
              className="text-emerald-primary font-label text-label-md hover:underline"
            >
              {activeTab === 'login' ? 'Create a student account' : 'Sign in'}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
