import { registerWidget } from "../WidgetRegistry";
import { PerformanceJourneyWidget } from "../../widgets/PerformanceJourneyWidget";

/**
 * The Performance Journey is registered through the Generic Journey
 * Engine. The journey type, title, unit, and visualization are supplied
 * by manifest config — never hardcoded inside the widget.
 *
 * Additional journey instances (Collection, Visits, Route Completion,
 * SKU Coverage, Strike Rate, Attendance, Incentive, KPI, AI Prediction)
 * MUST be added as additional manifest registrations that reuse the
 * same PerformanceJourneyWidget — never as new widget components.
 */
registerWidget({
  id: "performance-journey",
  title: "Performance Journey",
  subtitle: "Your progress this period",
  category: "journey",
  component: PerformanceJourneyWidget,
  supportedRoles: ["owner", "admin", "sales_head", "regional_manager", "area_manager", "sr"],
  enabledByDefault: true,
  visualization: "linear",
  config: {
    journeyType: "kpi",
    title: "Performance Journey",
    subtitle: "Your progress this period",
    unit: "",
    visualization: "linear",
  },
});
