import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/api/supabase";
import { useAuth } from "./AuthProvider";
import { useNetwork } from "./NetworkProvider";
import { permissionService } from "@/permissions/PermissionService";
import { loadCurrentUser } from "@/features/auth/services/loadCurrentUser";
import { classifySessionError, SessionError } from "@/features/auth/services/errors";
import type {
  CompanySettings,
  FinancialYear,
  HydratedAssignment,
  OrganizationSummary,
  SessionAppUser,
  SessionAssignment,
  SessionCompanyProfile,
  SessionRole,
  SessionSnapshot,
} from "@/features/auth/types/session";

export type SessionLifecycleState =
  | "idle"
  | "loading"
  | "ready"
  | "refreshing"
  | "expired"
  | "offline"
  | "error";

export interface SessionState {
  /* Identity ─────────────────────────────────────────────────────────── */
  session: Session | null;
  authUser: Session["user"] | null;
  appUser: SessionAppUser | null;
  role: SessionRole | null;
  isAuthenticated: boolean;

  /* Authorization ────────────────────────────────────────────────────── */
  permissions: Set<string>;
  hasPermission: (key: string) => boolean;
  hasAnyPermission: (keys: string[]) => boolean;

  /* Assignment context ───────────────────────────────────────────────── */
  assignments: SessionAssignment[];
  primaryAssignment: SessionAssignment | null;
  hydratedAssignment: HydratedAssignment | null;
  hydratedAssignments: HydratedAssignment[];

  /* Organization / configuration ─────────────────────────────────────── */
  organization: OrganizationSummary | null;
  companyProfile: SessionCompanyProfile | null;
  companySettings: CompanySettings | null;
  financialYear: FinancialYear | null;
  locale: string;
  timezone: string;
  currency: string;

  /* Lifecycle ────────────────────────────────────────────────────────── */
  status: SessionLifecycleState;
  isLoading: boolean;
  isReady: boolean;
  refreshInProgress: boolean;
  sessionExpired: boolean;
  lastRefreshAt: string | null;
  error: string | null;
  errorCode: string | null;

  refresh: () => Promise<void>;
  snapshot: () => SessionSnapshot | null;
}

const SessionContext = createContext<SessionState | null>(null);

interface InternalState {
  status: SessionLifecycleState;
  error: string | null;
  errorCode: string | null;
  appUser: SessionAppUser | null;
  role: SessionRole | null;
  permissions: Set<string>;
  assignments: SessionAssignment[];
  primaryAssignment: SessionAssignment | null;
  hydratedAssignment: HydratedAssignment | null;
  hydratedAssignments: HydratedAssignment[];
  organization: OrganizationSummary | null;
  companyProfile: SessionCompanyProfile | null;
  companySettings: CompanySettings | null;
  financialYear: FinancialYear | null;
  lastRefreshAt: string | null;
}

const EMPTY: InternalState = {
  status: "loading",
  error: null,
  errorCode: null,
  appUser: null,
  role: null,
  permissions: new Set(),
  assignments: [],
  primaryAssignment: null,
  hydratedAssignment: null,
  hydratedAssignments: [],
  organization: null,
  companyProfile: null,
  companySettings: null,
  financialYear: null,
  lastRefreshAt: null,
};

/**
 * SessionProvider — the single Current User Context for the Mobile
 * Platform. Every feature MUST consume session data through this
 * provider and the `HydratedAssignment` contract; no feature may
 * re-query organization, territory, beat, route template or reporting
 * manager.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { session, user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { isOnline } = useNetwork();
  const [state, setState] = useState<InternalState>(EMPTY);
  const reloadToken = useRef(0);
  const wasOffline = useRef(false);

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (!isAuthenticated || !user) {
        permissionService.clear();
        setState({ ...EMPTY, status: "idle" });
        return;
      }

      const token = ++reloadToken.current;
      setState((s) => ({
        ...s,
        status: mode === "refresh" && s.appUser ? "refreshing" : "loading",
        error: null,
        errorCode: null,
      }));

      try {
        const { data: verified, error: verifyErr } = await supabase.auth.getUser();
        if (verifyErr || !verified.user) {
          throw new SessionError(
            "SESSION_EXPIRED",
            "Your session could not be verified. Please sign in again.",
            verifyErr,
          );
        }

        const loaded = await loadCurrentUser(verified.user);
        if (token !== reloadToken.current) return;

        permissionService.set(Array.from(loaded.permissions));

        setState({
          status: "ready",
          error: null,
          errorCode: null,
          appUser: loaded.appUser,
          role: loaded.role,
          permissions: loaded.permissions,
          assignments: loaded.assignments,
          primaryAssignment: loaded.primaryAssignment,
          hydratedAssignment: loaded.hydratedAssignment,
          hydratedAssignments: loaded.hydratedAssignments,
          organization: loaded.organization,
          companyProfile: loaded.companyProfile,
          companySettings: loaded.companySettings,
          financialYear: loaded.financialYear,
          lastRefreshAt: new Date().toISOString(),
        });
      } catch (err) {
        if (token !== reloadToken.current) return;
        const classified = classifySessionError(err);
        permissionService.clear();
        setState({
          ...EMPTY,
          status: classified.code === "SESSION_EXPIRED" ? "expired" : "error",
          error: classified.message,
          errorCode: classified.code,
        });
      }
    },
    [isAuthenticated, user],
  );

  useEffect(() => {
    if (authLoading) return;
    void load("initial");
  }, [authLoading, load]);

  // Network-aware session revalidation: on network restore, refresh.
  useEffect(() => {
    if (!isOnline) {
      wasOffline.current = true;
      return;
    }
    if (wasOffline.current && isAuthenticated) {
      wasOffline.current = false;
      void load("refresh");
    }
  }, [isOnline, isAuthenticated, load]);

  const refresh = useCallback(() => load("refresh"), [load]);

  const value = useMemo<SessionState>(() => {
    const permissions = state.permissions;
    return {
      session,
      authUser: user,
      appUser: state.appUser,
      role: state.role,
      isAuthenticated,

      permissions,
      hasPermission: (key) => permissions.has(key),
      hasAnyPermission: (keys) => keys.some((k) => permissions.has(k)),

      assignments: state.assignments,
      primaryAssignment: state.primaryAssignment,
      hydratedAssignment: state.hydratedAssignment,
      hydratedAssignments: state.hydratedAssignments,

      organization: state.organization,
      companyProfile: state.companyProfile,
      companySettings: state.companySettings,
      financialYear: state.financialYear,
      locale: state.companySettings?.locale ?? "en",
      timezone: state.companySettings?.timezone ?? "UTC",
      currency: state.companySettings?.currency ?? "INR",

      status: !isOnline && state.status !== "ready" ? "offline" : state.status,
      isLoading: state.status === "loading",
      isReady: state.status === "ready" || state.status === "refreshing",
      refreshInProgress: state.status === "refreshing",
      sessionExpired: state.status === "expired",
      lastRefreshAt: state.lastRefreshAt,
      error: state.error,
      errorCode: state.errorCode,

      refresh,
      snapshot: () => {
        if (!state.appUser || !state.role || !state.financialYear) return null;
        return {
          appUser: state.appUser,
          role: state.role,
          organization: state.organization,
          companyProfile: state.companyProfile,
          companySettings: state.companySettings,
          financialYear: state.financialYear,
          permissions: Array.from(state.permissions),
          assignments: state.assignments,
          primaryAssignment: state.primaryAssignment,
          hydratedAssignment: state.hydratedAssignment,
          loadedAt: state.lastRefreshAt ?? new Date().toISOString(),
        };
      },
    };
  }, [state, session, user, isAuthenticated, isOnline, refresh]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}
