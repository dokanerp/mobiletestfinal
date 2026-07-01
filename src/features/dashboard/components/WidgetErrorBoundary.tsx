import { Component, type ErrorInfo, type ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";
import { logger } from "@/services/logger";

interface Props {
  widgetId: string;
  children: ReactNode;
}
interface State {
  hasError: boolean;
  message?: string;
}

export class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error(`[widget:${this.props.widgetId}] ${error.message}`, { stack: error.stack, info });
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <View style={styles.box}>
        <Text style={styles.title}>Widget unavailable</Text>
        <Text style={styles.msg} numberOfLines={2}>
          {this.state.message ?? "Unknown error"}
        </Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  title: { fontWeight: "700", color: "#B91C1C", fontSize: 13 },
  msg: { color: "#7F1D1D", fontSize: 12 },
});
