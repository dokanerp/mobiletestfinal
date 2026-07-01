import { DashboardScreen } from "@/features/dashboard/screens/DashboardScreen";

/**
 * Mobile Home renders the Widget-Based Dashboard Platform (EPIC M003).
 * The screen is intentionally thin — composition is driven by the
 * Dashboard Widget Registry + LayoutEngine.
 */
export default function AppHome() {
  return <DashboardScreen />;
}
