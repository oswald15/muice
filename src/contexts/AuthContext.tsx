import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { AppRole } from '../lib/types';
import { supabase } from '../lib/supabase';
import { fetchCurrentRole } from '../lib/api';
import { isDemoMode } from '../lib/env';

interface AppUser { email: string; id?: string; }
interface AuthContextValue {
  user: AppUser | null;
  role: AppRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setUser({ email: 'demo@muice.finance' });
      setRole('super_admin');
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        setUser({ email: data.session.user.email ?? '', id: data.session.user.id });
        setRole(await fetchCurrentRole());
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser({ email: session.user.email ?? '', id: session.user.id });
        setRole(await fetchCurrentRole());
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const value = useMemo(() => ({
    user,
    role,
    loading,
    signIn: async (email: string, password: string) => {
      if (!email || !password) return { error: 'Email et mot de passe requis.' };
      if (isDemoMode) {
        setUser({ email });
        setRole('super_admin');
        return {};
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      setRole(await fetchCurrentRole());
      return {};
    },
    signOut: async () => {
      if (isDemoMode) {
        setUser(null);
        return;
      }
      await supabase.auth.signOut();
      setUser(null);
      setRole(null);
    }
  }), [loading, role, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
