import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { WidgetCard } from "../components/WidgetCard";
import type { WidgetContext } from "../types/widget";

interface Action {
  id: string;
  label: string;
  hint: string;
}

const ACTIONS: Action[] = [
  { id: "start-day", label: "Start Day", hint: "Check-in & begin route" },
  { id: "todays-route", label: "Today's Route", hint: "Planned visits" },
  { id: "new-visit", label: "New Visit", hint: "Ad-hoc retailer visit" },
  { id: "notifications", label: "Notifications", hint: "Latest updates" },
];

/** Placeholder hub — future EPICs will wire these to real flows. */
export function QuickActionsWidget(_: { context: WidgetContext }) {
  return (
    <WidgetCard title="Quick Actions" subtitle="Common field tasks">
      <View style={styles.grid}>
        {ACTIONS.map((a) => (
          <TouchableOpacity key={a.id} style={styles.tile} activeOpacity={0.85}>
            <Text style={styles.tileLabel}>{a.label}</Text>
            <Text style={styles.tileHint} numberOfLines={1}>
              {a.hint}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </WidgetCard>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: {
    flexGrow: 1,
    flexBasis: "47%",
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 12,
    gap: 2,
  },
  tileLabel: { fontWeight: "700", color: "#0F172A", fontSize: 13 },
  tileHint: { color: "#64748B", fontSize: 11 },
});
