/**
 * Widget Registry + Layout Strategy bootstrap.
 *
 * Importing this module side-effect-registers every Widget Manifest
 * AND every Dashboard Layout Strategy. Adding a future widget is a
 * single new manifest file plus a line here; the Dashboard screen
 * does not change. Same rule applies to layouts.
 */
import "./manifests/welcome.manifest";
import "./manifests/todays-summary.manifest";
import "./manifests/todays-kpi.manifest";
import "./manifests/performance-journey.manifest";
import "./manifests/assignment-summary.manifest";
import "./manifests/notification-preview.manifest";
import "./manifests/quick-actions.manifest";
import "./manifests/system-status.manifest";

import "../layout/defaultStrategies";

export { DashboardWidgetRegistry, registerWidget } from "./WidgetRegistry";
export { DashboardLayoutResolutionEngine } from "../layout/LayoutResolutionEngine";
