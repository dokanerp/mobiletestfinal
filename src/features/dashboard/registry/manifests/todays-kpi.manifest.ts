import { registerWidget } from "../WidgetRegistry";
import { TodaysKPIWidget } from "../../widgets/TodaysKPIWidget";

registerWidget({
  id: "todays-kpi",
  title: "Today's KPIs",
  subtitle: "Real-time performance metrics",
  category: "analytics",
  component: TodaysKPIWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  version: "1.0.0",
  displayOrder: 20,
  defaultVisibility: true,
  enabledByDefault: true,
  refreshStrategy: "interval",
  refreshIntervalMs: 120_000,
  cacheStrategy: "swr",
});
