import { registerWidget } from "../WidgetRegistry";
import { SystemStatusWidget } from "../../widgets/SystemStatusWidget";

registerWidget({
  id: "system-status",
  title: "System",
  category: "system",
  component: SystemStatusWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  enabledByDefault: true,
});
