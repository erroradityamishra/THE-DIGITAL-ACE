export interface AuthRedirectState {
  from?: unknown;
}

export function resolveAuthRedirect(state: AuthRedirectState | null): string {
  const from = state?.from;
  if (typeof from !== 'string') return '/dashboard';
  if (!from.startsWith('/') || from.startsWith('//')) return '/dashboard';
  if (from === '/login' || from === '/register') return '/dashboard';
  return from;
}
