import { useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { resolveAuthRedirect, type AuthRedirectState } from './redirect';
import { normalizeCredentials, validateCredentials, type AuthMode } from './validation';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, configError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(mode === 'login');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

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

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
    passwordInputRef.current?.focus();
  };

  const hasFieldErrors = Object.keys(errors).length > 0;

  return (
    <div className="space-y-5">
      {configError ? (
        <div role="alert" className="rounded-card border border-danger bg-danger/10 p-4 text-sm text-danger">
          {configError}
        </div>
      ) : null}

      {hasFieldErrors ? (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="auth-error-title"
          className="rounded-card border border-danger bg-danger/10 p-4 text-sm text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-focal"
        >
          <h2 id="auth-error-title" className="font-semibold">There is a problem</h2>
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
        <div role="alert" className="rounded-card border border-danger bg-danger/10 p-4 text-sm text-danger">
          {submitError}
        </div>
      ) : null}

      {success ? (
        <div role="status" aria-live="polite" className="rounded-card bg-mint p-4 text-sm font-semibold text-text">
          {success}
        </div>
      ) : null}

      <form noValidate onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="auth-email" className="block text-label-md font-semibold text-text">
            Student email or college ID
          </label>
          <Input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@university.edu"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'auth-email-error' : undefined}
            leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">mail</span>}
            error={errors.email}
            className="h-12"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="auth-password" className="block text-label-md font-semibold text-text">
              Password
            </label>
            <a href="#forgot" className="text-label-sm text-emerald-primary hover:underline font-label">
              Forgot password?
            </a>
          </div>
          <Input
            ref={passwordInputRef}
            id="auth-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
            required
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'auth-password-error' : undefined}
            leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>}
            rightIcon={
              <button
                type="button"
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-muted hover:text-text transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            }
            error={errors.password}
            className="h-12"
          />
        </div>

        {mode === 'login' && (
          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded-sm border-border text-emerald-primary focus:ring-emerald-primary h-4 w-4"
              />
              <span className="font-body text-body-sm text-muted">Remember me for 30 days</span>
            </label>
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting || Boolean(configError)}
          fullWidth
          size="lg"
          isLoading={submitting}
        >
          {mode === 'register' ? 'Create student account' : 'Sign in to Digital ACE'}
        </Button>
      </form>
    </div>
  );
}