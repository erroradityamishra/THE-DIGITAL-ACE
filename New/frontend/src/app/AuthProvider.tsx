import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useMockApi } from '../lib/apiClient';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configError: string | null;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  getAccessToken(): Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CONFIG_ERROR =
  'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.';
const MOCK_SESSION_KEY = 'digital-ace:mock-user-email';
const DEMO_EMAIL = 'student@digitalace.edu';

function createMockSession(email: string): Session {
  const user = {
    id: 'mock-user-1',
    email,
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: {},
    user_metadata: {},
    created_at: new Date().toISOString(),
  } as User;
  return {
    access_token: 'mock-access-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: 'mock-refresh-token',
    user,
  } as Session;
}

function getMockSession(): Session | null {
  try {
    const saved = localStorage.getItem(MOCK_SESSION_KEY);
    return createMockSession(saved ?? DEMO_EMAIL);
  } catch {
    return createMockSession(DEMO_EMAIL);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() =>
    supabase ? null : useMockApi ? getMockSession() : null,
  );
  const [loading, setLoading] = useState(() => Boolean(supabase));
  const [configError, setConfigError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setConfigError(useMockApi ? null : CONFIG_ERROR);
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setConfigError(error.message);
      else setSession(data.session);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const requireClient = useCallback(() => {
    if (!supabase) throw new Error(configError ?? CONFIG_ERROR);
    return supabase;
  }, [configError]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase && useMockApi) {
        if (!email.includes('@') || password.length < 6) throw new Error('Enter a valid email and a password of at least 6 characters.');
        localStorage.setItem(MOCK_SESSION_KEY, email);
        setSession(createMockSession(email));
        return;
      }
      const { error } = await requireClient().auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },
    [requireClient],
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      if (!supabase && useMockApi) return signIn(email, password);
      const { error } = await requireClient().auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/login` },
      });
      if (error) throw new Error(error.message);
    },
    [requireClient, signIn],
  );

  const signOut = useCallback(async () => {
    if (!supabase && useMockApi) {
      localStorage.removeItem(MOCK_SESSION_KEY);
      setSession(null);
      return;
    }
    const { error } = await requireClient().auth.signOut();
    if (error) throw new Error(error.message);
  }, [requireClient]);

  const getAccessToken = useCallback(async () => {
    if (!supabase && useMockApi) return session ? 'mock-access-token' : null;
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  }, [session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      configError,
      signIn,
      signUp,
      signOut,
      getAccessToken,
    }),
    [session, loading, configError, signIn, signUp, signOut, getAccessToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
