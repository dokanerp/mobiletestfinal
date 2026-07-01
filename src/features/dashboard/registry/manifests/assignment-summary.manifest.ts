import { registerWidget } from "../WidgetRegistry";
import { AssignmentSummaryWidget } from "../../widgets/AssignmentSummaryWidget";

registerWidget({
  id: "assignment-summary",
  title: "Today's Assignment",
  category: "summary",
  component: AssignmentSummaryWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  enabledByDefault: true,
});
