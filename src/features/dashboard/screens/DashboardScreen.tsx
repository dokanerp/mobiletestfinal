import { ScrollView, StyleSheet, View, Text, RefreshControl, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useCallback } from "react";
import { useDashboardWidgets } from "../hooks/useDashboardWidgets";
import { WidgetErrorBoundary } from "../components/WidgetErrorBoundary";
import { useAuth } from "@/providers/AuthProvider";

/* Side-effect import — ensures every widget manifest is registered
 * before the layout engine resolves widgets. */
import "../registry";

export function DashboardScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { signOut } = useAuth();
  const { widgets, context, role } = useDashboardWidgets();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    setRefreshing(false);
  }, [queryClient]);

  const onSignOut = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await queryClient.cancelQueries();
          queryClient.clear();
          await signOut();
          router.replace("/(auth)");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Dashboard</Text>
          <Text style={styles.role}>{role.replace(/_/g, " ").toUpperCase()}</Text>
        </View>
        <TouchableOpacity onPress={onSignOut} activeOpacity={0.8} style={styles.signOutBtn}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {!context ? (
          <Text style={styles.empty}>Session loading…</Text>
        ) : widgets.length === 0 ? (
          <Text style={styles.empty}>
            No widgets available for this role. Configure widgets in the manifest registry.
          </Text>
        ) : (
          widgets.map(({ manifest }) => {
            const Component = manifest.component;
            return (
              <WidgetErrorBoundary key={manifest.id} widgetId={manifest.id}>
                {/* All widgets receive the same WidgetContext from the engine. */}
                <Component context={context} {...({ config: manifest.config } as object)} />
              </WidgetErrorBoundary>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrow: { fontSize: 11, color: "#64748B", letterSpacing: 1, textTransform: "uppercase" },
  role: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  signOutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
  },
  signOutText: { color: "#B91C1C", fontWeight: "700", fontSize: 12 },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  empty: { color: "#64748B", textAlign: "center", padding: 24 },
});
