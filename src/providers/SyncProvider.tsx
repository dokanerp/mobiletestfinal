import { useEffect, type ReactNode } from "react";
import { syncService } from "@/features/sync/services/SyncService";
import { useAuth } from "./AuthProvider";

/**
 * Sync foundation provider. Bootstraps the SyncService when a user
 * session exists. Real queue/engine lands in a future EPIC.
 */
export function SyncProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  useEffect(() => {
    syncService.bootstrap({ organizationId: null, userId: user?.id ?? null });
  }, [user?.id]);

  return <>{children}</>;
}
