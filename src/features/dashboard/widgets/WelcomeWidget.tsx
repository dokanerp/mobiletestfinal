import { View, Text, StyleSheet } from "react-native";
import { WidgetCard } from "../components/WidgetCard";
import { useSession } from "@/providers/SessionProvider";
import type { WidgetContext } from "../types/widget";

export function WelcomeWidget(_: { context: WidgetContext }) {
  const { appUser, role, organization, financialYear } = useSession();
  return (
    <WidgetCard title={`Hello, ${appUser?.fullName ?? "there"}`} subtitle={role?.displayName ?? role?.name ?? ""}>
      <View style={styles.row}>
        <Text style={styles.label}>{organization?.name ?? "—"}</Text>
        <Text style={styles.value}>FY {financialYear?.label ?? "—"}</Text>
      </View>
    </WidgetCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between" },
  label: { fontSize: 13, color: "#475569" },
  value: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
});
