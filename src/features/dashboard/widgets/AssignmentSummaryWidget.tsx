import { View, Text, StyleSheet } from "react-native";
import { WidgetCard } from "../components/WidgetCard";
import { useSession } from "@/providers/SessionProvider";
import type { WidgetContext } from "../types/widget";

/** Presentation-only — consumes `HydratedAssignment` from SessionProvider. */
export function AssignmentSummaryWidget(_: { context: WidgetContext }) {
  const { hydratedAssignment } = useSession();

  return (
    <WidgetCard title="Today's Assignment" subtitle="Primary territory & beat">
      <Row label="Territory" value={hydratedAssignment?.territory?.name ?? "—"} />
      <Row label="Beat" value={hydratedAssignment?.beat?.name ?? "—"} />
      <Row label="Route" value={hydratedAssignment?.routeTemplate?.name ?? "—"} />
      <Row label="Reports to" value={hydratedAssignment?.reportingManager?.fullName ?? "—"} />
    </WidgetCard>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, gap: 12 },
  label: { fontSize: 12, color: "#64748B", fontWeight: "600" },
  value: { fontSize: 13, fontWeight: "700", color: "#0F172A", flexShrink: 1, textAlign: "right" },
});
