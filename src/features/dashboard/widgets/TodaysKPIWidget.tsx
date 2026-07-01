import { View, Text, StyleSheet } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { WidgetCard } from "../components/WidgetCard";
import { WidgetState } from "../components/WidgetState";
import { DashboardService, type DashboardKpi } from "../services/dashboard.service";
import type { WidgetContext } from "../types/widget";

export function TodaysKPIWidget({ context }: { context: WidgetContext }) {
  const q = useQuery({
    queryKey: ["dashboard", "kpi-overview", context.userId],
    queryFn: () => DashboardService.getKpiOverview(context),
  });

  const status = q.isLoading
    ? "loading"
    : q.error
      ? "error"
      : !q.data || q.data.kpis.length === 0
        ? "empty"
        : "success";

  return (
    <WidgetCard title="Today's KPIs" subtitle="Real-time performance metrics">
      <WidgetState
        status={status}
        message={status === "empty" ? "KPIs will appear once the platform read model is wired." : undefined}
        onRetry={() => q.refetch()}
      >
        <View style={styles.grid}>
          {q.data?.kpis.map((k) => (
            <KpiCell key={k.id} kpi={k} />
          ))}
        </View>
      </WidgetState>
    </WidgetCard>
  );
}

function KpiCell({ kpi }: { kpi: DashboardKpi }) {
  const arrow = kpi.trend === "up" ? "▲" : kpi.trend === "down" ? "▼" : "▬";
  const tone =
    kpi.trend === "up" ? "#16A34A" : kpi.trend === "down" ? "#DC2626" : "#64748B";
  return (
    <View style={styles.kpi}>
      <Text style={styles.kpiLabel}>{kpi.label}</Text>
      <Text style={styles.kpiValue}>
        {kpi.value == null ? "—" : kpi.value}
        {kpi.unit ? <Text style={styles.kpiUnit}> {kpi.unit}</Text> : null}
      </Text>
      {kpi.deltaPct != null ? (
        <Text style={[styles.kpiDelta, { color: tone }]}>
          {arrow} {Math.abs(kpi.deltaPct).toFixed(1)}%
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  kpi: {
    flexGrow: 1,
    flexBasis: "47%",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 2,
  },
  kpiLabel: { fontSize: 11, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  kpiValue: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  kpiUnit: { fontSize: 11, fontWeight: "500", color: "#64748B" },
  kpiDelta: { fontSize: 11, fontWeight: "700" },
});
