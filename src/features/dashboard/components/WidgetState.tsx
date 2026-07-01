import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from "react-native";
import type { ReactNode } from "react";

/**
 * Shared Widget State — every dashboard widget MUST reuse this for
 * its Loading / Empty / Error / Success states. No widget should ship
 * its own bespoke loading or error UI.
 */
export type WidgetStatus = "loading" | "empty" | "error" | "success";

interface Props {
  status: WidgetStatus;
  message?: string;
  onRetry?: () => void;
  children?: ReactNode;
}

export function WidgetState({ status, message, onRetry, children }: Props) {
  if (status === "success") return <>{children}</>;

  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        {message ? <Text style={styles.muted}>{message}</Text> : null}
      </View>
    );
  }

  if (status === "empty") {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{message ?? "No data yet."}</Text>
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <Text style={styles.error}>{message ?? "Something went wrong."}</Text>
      {onRetry ? (
        <TouchableOpacity onPress={onRetry} style={styles.retryBtn} activeOpacity={0.8}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", paddingVertical: 16, gap: 8 },
  muted: { color: "#64748B", fontSize: 12 },
  error: { color: "#B91C1C", fontSize: 12, fontWeight: "600" },
  retryBtn: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
  },
  retryText: { color: "#1E40AF", fontWeight: "700", fontSize: 12 },
});
