import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { logger } from "@/services/logger";

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    logger.error("ErrorBoundary caught", { message: error.message, stack: info.componentStack });
  }

  reset = () => this.setState({ error: null });

  override render() {
    if (this.state.error) {
      return (
        <View style={styles.root}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.msg}>{this.state.error.message}</Text>
          <Pressable style={styles.btn} onPress={this.reset}>
            <Text style={styles.btnTxt}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  title: { fontSize: 18, fontWeight: "600" },
  msg: { textAlign: "center", opacity: 0.7 },
  btn: { backgroundColor: "#0F766E", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  btnTxt: { color: "white", fontWeight: "600" },
});
