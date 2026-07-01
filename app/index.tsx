import { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";

/** Splash route — bootstraps Supabase session and routes accordingly. */
export default function Index() {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    router.replace(isAuthenticated ? "/(app)" : "/(auth)");
  }, [isLoading, isAuthenticated, router]);

  return (
    <View style={styles.root}>
      <ActivityIndicator size="large" />
      <Text style={styles.txt}>FMDS Mobile</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  txt: { fontSize: 16, opacity: 0.7 },
});
