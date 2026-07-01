import { View, Text, StyleSheet } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { WidgetCard } from "../components/WidgetCard";
import { WidgetState } from "../components/WidgetState";
import { DashboardService } from "../services/dashboard.service";
import type { WidgetContext } from "../types/widget";

export function NotificationPreviewWidget({ context }: { context: WidgetContext }) {
  const q = useQuery({
    queryKey: ["dashboard", "notification-preview", context.userId],
    queryFn: () => DashboardService.getNotificationPreview(context),
  });

  const status = q.isLoading
    ? "loading"
    : q.error
      ? "error"
      : !q.data || q.data.items.length === 0
        ? "empty"
        : "success";

  return (
    <WidgetCard
      title="Notifications"
      subtitle={q.data?.unreadCount ? `${q.data.unreadCount} unread` : "All caught up"}
    >
      <WidgetState
        status={status}
        message={status === "empty" ? "You're all caught up." : undefined}
        onRetry={() => q.refetch()}
      >
        <View style={styles.list}>
          {q.data?.items.slice(0, 5).map((n) => (
            <View key={n.id} style={styles.item}>
              <View style={[styles.dot, { backgroundColor: n.read ? "#CBD5E1" : "#2563EB" }]} />
              <View style={styles.body}>
                <Text style={styles.title} numberOfLines={1}>
                  {n.title}
                </Text>
                {n.body ? (
                  <Text style={styles.meta} numberOfLines={1}>
                    {n.body}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      </WidgetState>
    </WidgetCard>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  item: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 999 },
  body: { flex: 1 },
  title: { fontSize: 13, fontWeight: "600", color: "#0F172A" },
  meta: { fontSize: 11, color: "#64748B" },
});
