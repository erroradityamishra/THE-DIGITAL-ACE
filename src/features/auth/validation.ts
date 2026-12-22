export type AuthMode = 'login' | 'register';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeCredentials(email: string, password: string): { email: string; password: string } {
  return { email: email.trim(), password };
}

export function validateCredentials(mode: AuthMode, email: string, password: string): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Enter your password.';
  } else if (mode === 'register' && password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }

  return errors;
}
