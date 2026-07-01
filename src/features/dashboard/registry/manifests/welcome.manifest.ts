import { registerWidget } from "../WidgetRegistry";
import { WelcomeWidget } from "../../widgets/WelcomeWidget";

registerWidget({
  id: "welcome",
  title: "Welcome",
  category: "summary",
  component: WelcomeWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  enabledByDefault: true,
});
