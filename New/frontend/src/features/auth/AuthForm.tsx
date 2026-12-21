import { useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { resolveAuthRedirect, type AuthRedirectState } from './redirect';
import { normalizeCredentials, validateCredentials, type AuthMode } from './validation';

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, configError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSuccess(null);

    const fieldErrors = validateCredentials(mode, email, password);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const credentials = normalizeCredentials(email, password);
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await signUp(credentials.email, credentials.password);
        setSuccess('Account created. Check your email to confirm your address, then sign in.');
      } else {
        await signIn(credentials.email, credentials.password);
        navigate(resolveAuthRedirect(location.state as AuthRedirectState | null), { replace: true });
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to continue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasFieldErrors = Object.keys(errors).length > 0;

  return (
    <div className="space-y-5">
      {configError ? (
        <div role="alert" className="rounded-2xl border border-[#FF8A80] bg-[#B42318] p-4 text-sm text-white">
          {configError}
        </div>
      ) : null}

      {hasFieldErrors ? (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="auth-error-title"
          className="rounded-2xl border border-[#FF8A80] bg-[#B42318] p-4 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <h2 id="auth-error-title" className="font-semibold">
            There is a problem
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {Object.entries(errors).map(([field, message]) => (
              <li key={field}>
                <a className="underline" href={`#auth-${field}`}>
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {submitError ? (
        <div role="alert" className="rounded-2xl border border-[#FF8A80] bg-[#B42318] p-4 text-sm text-white">
          {submitError}
        </div>
      ) : null}

      {success ? (
        <div role="status" aria-live="polite" className="rounded-2xl bg-[#7CFFB2] p-4 text-sm font-semibold text-[#101114]">
          {success}
        </div>
      ) : null}

      <form noValidate onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="auth-email" className="block text-sm font-semibold">
            Email address
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'auth-email-error' : undefined}
            placeholder="you@example.com"
            className="mt-2 h-12 w-full rounded-full border border-white/20 bg-white px-5 text-[#101114] focus-visible:ring-2 focus-visible:ring-[#7CFFB2]"
          />
          {errors.email ? (
            <p id="auth-email-error" className="mt-2 text-sm text-[#FF8A80]">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-sm font-semibold">
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'auth-password-error' : undefined}
            placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
            className="mt-2 h-12 w-full rounded-full border border-white/20 bg-white px-5 text-[#101114] focus-visible:ring-2 focus-visible:ring-[#7CFFB2]"
          />
          {errors.password ? (
            <p id="auth-password-error" className="mt-2 text-sm text-[#FF8A80]">
              {errors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting || Boolean(configError)}
          className="h-12 w-full rounded-full bg-[#7CFFB2] px-6 font-semibold text-[#101114] transition-colors hover:bg-[#5cf09f] focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
