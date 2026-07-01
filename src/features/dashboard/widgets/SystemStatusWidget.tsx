import { View, Text, StyleSheet } from "react-native";
import { WidgetCard } from "../components/WidgetCard";
import { useNetwork } from "@/providers/NetworkProvider";
import { useSession } from "@/providers/SessionProvider";
import { config } from "@/config";
import type { WidgetContext } from "../types/widget";

export function SystemStatusWidget(_: { context: WidgetContext }) {
  const { status } = useNetwork();
  const { companySettings, lastRefreshAt } = useSession();

  return (
    <WidgetCard title="System" subtitle="Session & connectivity">
      <Row label="Network" value={status} />
      <Row label="Timezone" value={companySettings?.timezone ?? "—"} />
      <Row label="Currency" value={companySettings?.currency ?? "—"} />
      <Row label="Locale" value={companySettings?.locale ?? "—"} />
      <Row label="App" value={`${config.appVersion} · ${config.env}`} />
      {lastRefreshAt ? <Row label="Session" value={new Date(lastRefreshAt).toLocaleTimeString()} /> : null}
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
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  label: { fontSize: 12, color: "#64748B", fontWeight: "600" },
  value: { fontSize: 12, fontWeight: "700", color: "#0F172A" },
});
