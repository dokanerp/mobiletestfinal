import { registerWidget } from "../WidgetRegistry";
import { QuickActionsWidget } from "../../widgets/QuickActionsWidget";

registerWidget({
  id: "quick-actions",
  title: "Quick Actions",
  category: "actions",
  component: QuickActionsWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  enabledByDefault: true,
});
