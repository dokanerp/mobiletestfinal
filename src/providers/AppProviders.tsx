import type { ReactNode } from "react";
import { ThemeProvider } from "./ThemeProvider";
import { NetworkProvider } from "./NetworkProvider";
import { QueryProvider } from "./QueryProvider";
import { AuthProvider } from "./AuthProvider";
import { SessionProvider } from "./SessionProvider";
import { SyncProvider } from "./SyncProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";

/**
 * Provider composition order (outer → inner):
 *   ErrorBoundary → Theme → Network → Query → Auth → Session → Sync
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <NetworkProvider>
          <QueryProvider>
            <AuthProvider>
              <SessionProvider>
                <SyncProvider>{children}</SyncProvider>
              </SessionProvider>
            </AuthProvider>
          </QueryProvider>
        </NetworkProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
