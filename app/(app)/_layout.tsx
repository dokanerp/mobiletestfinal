import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { useAuth } from "@/providers/AuthProvider";
import { useSession } from "@/providers/SessionProvider";

/**
 * Protected application stack. Redirects unauthenticated users to /(auth)
 * and surfaces session bootstrap errors (inactive user, disabled role, etc.).
 */
export default function AppLayout() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isLoading: sessionLoading, isReady, error, sessionExpired } = useSession();

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || sessionExpired) router.replace("/(auth)");
  }, [authLoading, isAuthenticated, sessionExpired, router]);

  if (authLoading || !isAuthenticated || sessionLoading || !isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.txt}>Loading session…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Sign in problem</Text>
        <Text style={styles.body}>{error}</Text>
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  txt: { fontSize: 14, opacity: 0.7 },
  title: { fontSize: 18, fontWeight: "700", color: "#DC2626" },
  body: { textAlign: "center", color: "#475569" },
});
