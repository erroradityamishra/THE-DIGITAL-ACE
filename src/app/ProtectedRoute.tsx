import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { loading, configError, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main id="main-content" className="mx-auto max-w-xl px-6 py-16">
        <p role="status" aria-live="polite" className="text-muted">
          Checking your session…
        </p>
      </main>
    );
  }

  if (configError) {
    return (
      <main id="main-content" className="mx-auto max-w-xl px-6 py-16">
        <div role="alert" className="rounded-card border border-border bg-surface p-6">
          <h1 className="text-xl font-semibold">Setup needed</h1>
          <p className="mt-2 text-muted">{configError}</p>
          <Link className="mt-4 inline-block font-semibold underline" to="/login">
            Back to sign in
          </Link>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
