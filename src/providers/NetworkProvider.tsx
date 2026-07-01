import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as Network from "expo-network";

export type NetworkStatus = "online" | "offline" | "unknown";

interface NetworkState {
  status: NetworkStatus;
  isOnline: boolean;
  refresh: () => Promise<void>;
}

const NetworkContext = createContext<NetworkState | null>(null);

async function probe(): Promise<NetworkStatus> {
  try {
    const s = await Network.getNetworkStateAsync();
    if (s.isConnected && s.isInternetReachable !== false) return "online";
    return "offline";
  } catch {
    return "unknown";
  }
}

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<NetworkStatus>("unknown");

  const refresh = async () => setStatus(await probe());

  useEffect(() => {
    void refresh();
    const i = setInterval(() => void refresh(), 15_000);
    return () => clearInterval(i);
  }, []);

  return (
    <NetworkContext.Provider value={{ status, isOnline: status === "online", refresh }}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork(): NetworkState {
  const ctx = useContext(NetworkContext);
  if (!ctx) throw new Error("useNetwork must be used inside <NetworkProvider>");
  return ctx;
}
