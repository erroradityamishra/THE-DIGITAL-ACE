import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { AuthForm } from './AuthForm';
import { resolveAuthRedirect, type AuthRedirectState } from './redirect';
import type { AuthMode } from './validation';

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, user } = useAuth();
  const mode: AuthMode = location.pathname === '/register' ? 'register' : 'login';

  useEffect(() => {
    if (!loading && user) {
      navigate(resolveAuthRedirect(location.state as AuthRedirectState | null), { replace: true });
    }
  }, [loading, user, navigate, location.state]);

  return (
    <main id="main-content" className="min-h-screen bg-[#F7F7F2] text-[#101114]">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 lg:grid-cols-2">
        <section className="space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#565A63]">Digital ACE</p>
          <h1 className="max-w-xl text-4xl font-bold leading-tight sm:text-5xl">
            Find your next step. Learn with direction.
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-[#565A63]">
            Sign in to see your learning path, trusted resources and mentor explanations based on your own profile.
          </p>
          <p className="text-sm text-[#565A63]">
            {mode === 'register' ? 'Already have an account?' : 'New to Digital ACE?'}{' '}
            <Link className="font-semibold underline underline-offset-4" to={mode === 'register' ? '/login' : '/register'}>
              {mode === 'register' ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </section>

        <section
          aria-labelledby="auth-card-title"
          className="rounded-[20px] border border-[#101114] bg-[#101114] p-6 text-[#F7F7F2] sm:p-8"
        >
          <h2 id="auth-card-title" className="mb-6 text-2xl font-semibold">
            {mode === 'register' ? 'Create your account' : 'Welcome back'}
          </h2>
          {loading ? (
            <p role="status" aria-live="polite" className="text-sm text-[#B4B8C2]">
              Checking your session…
            </p>
          ) : (
            <AuthForm mode={mode} />
          )}
        </section>
      </div>
    </main>
  );
}
