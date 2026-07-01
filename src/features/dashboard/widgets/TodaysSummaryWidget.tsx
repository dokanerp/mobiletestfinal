import { View, Text, StyleSheet } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { WidgetCard } from "../components/WidgetCard";
import { WidgetState } from "../components/WidgetState";
import { DashboardService } from "../services/dashboard.service";
import type { WidgetContext } from "../types/widget";

export function TodaysSummaryWidget({ context }: { context: WidgetContext }) {
  const q = useQuery({
    queryKey: ["dashboard", "summary", context.userId],
    queryFn: () => DashboardService.getSummary(context),
  });

  const status = q.isLoading
    ? "loading"
    : q.error
      ? "error"
      : !q.data
        ? "empty"
        : "success";

  return (
    <WidgetCard title="Today's Summary" subtitle="At-a-glance view of your day">
      <WidgetState status={status} onRetry={() => q.refetch()}>
        <View style={styles.row}>
          <Cell label="Visits" value={q.data?.visitsToday} />
          <Cell label="Approvals" value={q.data?.pendingApprovals} />
          <Cell label="Alerts" value={q.data?.notifications} />
        </View>
      </WidgetState>
    </WidgetCard>
  );
}

function Cell({ label, value }: { label: string; value: number | null | undefined }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.value}>{value == null ? "—" : value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  cell: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
  },
  value: { fontSize: 20, fontWeight: "800", color: "#0F172A" },
  label: { fontSize: 11, color: "#64748B", marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 },
});
