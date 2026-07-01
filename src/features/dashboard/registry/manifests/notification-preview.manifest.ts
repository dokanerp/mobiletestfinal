import { registerWidget } from "../WidgetRegistry";
import { NotificationPreviewWidget } from "../../widgets/NotificationPreviewWidget";

registerWidget({
  id: "notification-preview",
  title: "Notifications",
  category: "notifications",
  component: NotificationPreviewWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  version: "1.0.0",
  displayOrder: 50,
  defaultVisibility: true,
  enabledByDefault: true,
  refreshStrategy: "interval",
  refreshIntervalMs: 60_000,
  cacheStrategy: "swr",
});
