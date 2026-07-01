import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/api/supabase";
import { logger } from "@/services/logger";
import { clearPlatformCaches } from "@/session/clearCaches";

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isVerifying: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

/**
 * AuthProvider — owns the Supabase auth identity ONLY. Business session
 * hydration lives in `SessionProvider`. On bootstrap we restore the
 * persisted session AND re-validate it with `auth.getUser()` so a stale
 * token cannot grant access offline.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted.current) return;
        if (!data.session) {
          setSession(null);
          setIsLoading(false);
          return;
        }
        setIsVerifying(true);
        const { data: verified, error } = await supabase.auth.getUser();
        if (!mounted.current) return;
        if (error || !verified?.user) {
          logger.warn("Initial getUser() failed; clearing session");
          await clearPlatformCaches();
          await supabase.auth.signOut().catch(() => undefined);
          setSession(null);
        } else {
          setSession(data.session);
        }
      } catch (e) {
        logger.error("Auth bootstrap failed", e);
        if (mounted.current) setSession(null);
      } finally {
        if (mounted.current) {
          setIsVerifying(false);
          setIsLoading(false);
        }
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => {
      mounted.current = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user: session?.user ?? null,
      session,
      isLoading,
      isVerifying,
      isAuthenticated: !!session,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      },
      signOut: async () => {
        await clearPlatformCaches();
        await supabase.auth.signOut();
      },
    }),
    [session, isLoading, isVerifying],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
