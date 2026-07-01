import { Link, Stack } from "expo-router";
import { View, Text, StyleSheet } from "react-native";

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: "Not Found" }} />
      <View style={styles.root}>
        <Text style={styles.title}>404</Text>
        <Text style={styles.body}>This screen does not exist.</Text>
        <Link href="/" style={styles.link}>
          Go home
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  title: { fontSize: 48, fontWeight: "800" },
  body: { opacity: 0.7 },
  link: { color: "#0F766E", fontWeight: "600", marginTop: 8 },
});
