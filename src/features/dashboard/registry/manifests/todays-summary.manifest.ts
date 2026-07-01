import { registerWidget } from "../WidgetRegistry";
import { TodaysSummaryWidget } from "../../widgets/TodaysSummaryWidget";

registerWidget({
  id: "todays-summary",
  title: "Today's Summary",
  subtitle: "At-a-glance view of your day",
  category: "summary",
  component: TodaysSummaryWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  version: "1.0.0",
  displayOrder: 15,
  defaultVisibility: true,
  enabledByDefault: true,
  refreshStrategy: "on-focus",
  refreshIntervalMs: 60_000,
  cacheStrategy: "swr",
});
