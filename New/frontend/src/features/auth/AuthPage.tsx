import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { AuthForm } from './AuthForm';
import { resolveAuthRedirect, type AuthRedirectState } from './redirect';
import type { AuthMode } from './validation';
import { Button } from '../../components/ui/Button';

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, user } = useAuth();
  const mode: AuthMode = location.pathname === '/register' ? 'register' : 'login';
  const [activeTab, setActiveTab] = useState<AuthMode>(mode);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate(resolveAuthRedirect(location.state as AuthRedirectState | null), { replace: true });
    }
  }, [loading, user, navigate, location.state]);

  useEffect(() => {
    setActiveTab(mode);
  }, [mode]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const switchTab = (tab: AuthMode) => {
    setActiveTab(tab);
    navigate(tab === 'register' ? '/register' : '/login', { replace: true });
  };

  return (
    <main id="main-content" className="min-h-screen bg-bg text-text" style={{ background: isDark ? '#090D0C' : '#FAFAFA' }}>
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        {/* Left Brand Panel - Dark Focal Card */}
        <section className="relative flex flex-col justify-between gap-8 p-8 lg:p-12 bg-focal text-surface overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            <Link to="/" className="inline-flex items-center gap-2.5" aria-label="Digital ACE Home">
              <div className="w-9 h-9 rounded-full bg-mint text-navy flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">explore</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-title-md text-surface tracking-tight">DIGITAL ACE</span>
                <span className="font-label text-label-sm text-mint">Discover Your Potential</span>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle dark mode"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </Button>
          </div>

          <div className="flex flex-col gap-6 max-w-lg relative z-10">
            <div className="rounded-lg overflow-hidden border border-white/15 bg-white/5">
              <div className="w-full h-56 bg-gradient-to-br from-emerald-primary/20 to-emerald-deep/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-[80px] text-emerald-primary/50" aria-hidden="true">explore</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="self-start px-3 py-1 rounded-full bg-mint/15 border border-mint/30 text-mint font-mono text-mono-sm">
                AI-POWERED · STUDENT FIRST
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-surface text-balance">
                Your future starts with the right direction.
              </h1>
              <p className="font-body text-body-lg text-white/75 text-pretty">
                Digital ACE understands where you are, identifies where you want to go, and guides you with
                structured learning roadmaps and AI-assisted academic mentorship.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2.5 pt-1">
              <li className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 flex items-center gap-2">
                <span className="material-symbols-outlined text-mint text-[16px]" aria-hidden="true">route</span>
                <span className="font-label text-label-md text-surface">Personalized Learning</span>
              </li>
              <li className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 flex items-center gap-2">
                <span className="material-symbols-outlined text-mint text-[16px]" aria-hidden="true">auto_awesome</span>
                <span className="font-label text-label-md text-surface">Smart Recommendations</span>
              </li>
              <li className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 flex items-center gap-2">
                <span className="material-symbols-outlined text-mint text-[16px]" aria-hidden="true">work_outline</span>
                <span className="font-label text-label-md text-surface">Career Direction</span>
              </li>
            </ul>
          </div>

          <p className="font-body text-body-sm text-white/60 relative z-10">
            Built for undergraduate &amp; postgraduate students in technology, analytics, and AI.
          </p>
        </section>

        {/* Right Form Panel */}
        <section className="flex items-center justify-center p-6 sm:p-12 bg-bg">
          <div className="w-full max-w-md flex flex-col gap-6">
            {/* Auth Mode Switcher */}
            <div className="inline-flex p-1 rounded-full bg-surface dark:bg-surface-container border border-border dark:border-outline-variant self-start" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'login'}
                onClick={() => switchTab('login')}
                className={`px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                  activeTab === 'login'
                    ? 'bg-focal text-surface'
                    : 'text-muted hover:text-text'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                onClick={() => switchTab('register')}
                className={`px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                  activeTab === 'register'
                    ? 'bg-focal text-surface'
                    : 'text-muted hover:text-text'
                }`}
              >
                Create account
              </button>
            </div>

            {/* Sign In Panel */}
            {activeTab === 'login' && (
              <section className="flex flex-col gap-6 animate-in fade-in duration-200">
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-headline text-headline-lg text-text">Welcome back</h2>
                  <p className="font-body text-body-md text-muted">
                    Sign in with your university email or student ID to continue your roadmap.
                  </p>
                </div>

                <AuthForm mode="login" />

                <p className="font-body text-body-sm text-muted text-center">
                  New to Digital ACE?{' '}
                  <button type="button" onClick={() => switchTab('register')} className="text-emerald-primary font-label text-label-md hover:underline ml-1">
                    Create a student account
                  </button>
                </p>
              </section>
            )}

            {/* Register Panel */}
            {activeTab === 'register' && (
              <section className="flex flex-col gap-6 animate-in fade-in duration-200" hidden={activeTab !== 'register'}>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-headline text-headline-lg text-text">Create your account</h2>
                  <p className="font-body text-body-md text-muted">
                    Set up your student profile to receive a personalized learning roadmap.
                  </p>
                </div>

                <AuthForm mode="register" />

                <p className="font-body text-body-sm text-muted text-center">
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchTab('login')} className="text-emerald-primary font-label text-label-md hover:underline ml-1">
                    Sign in
                  </button>
                </p>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}