import { DashboardWidgetRegistry } from "../registry/WidgetRegistry";
import { DashboardLayoutResolutionEngine } from "./LayoutResolutionEngine";
import type {
  MobileDashboardRole,
  ResolvedWidget,
  WidgetContext,
} from "../types/widget";
import type { LayoutResolutionContext } from "../types/layout";

/**
 * LayoutEngine — thin façade over the Dashboard Layout Resolution
 * Engine + Widget Registry. Produces the ordered, permission-filtered
 * list of widgets to render.
 *
 * Filter rules (mirrors web platform):
 *   1. Widget must be registered.
 *   2. Widget must be `enabledByDefault` and `defaultVisibility`.
 *   3. Role must be in `supportedRoles`.
 *   4. `requiredPermission` must be present (owner/admin bypass).
 *   5. `featureFlag` (if set) must be enabled in the resolution context.
 *   6. Layout entry must not be `hidden`.
 *   7. Sort by `layout.order`.
 */
export const LayoutEngine = {
  resolveWidgets(
    role: MobileDashboardRole,
    ctx: WidgetContext,
    resolutionCtx: LayoutResolutionContext,
  ): ResolvedWidget[] {
    const layout = DashboardLayoutResolutionEngine.resolve(resolutionCtx);
    const bypass = role === "owner" || role === "admin";

    return layout.widgets
      .filter((entry) => !entry.hidden)
      .map((entry) => {
        const manifest = DashboardWidgetRegistry.get(entry.widgetId);
        if (!manifest) return null;
        if (!manifest.enabledByDefault || !manifest.defaultVisibility) return null;
        if (!manifest.supportedRoles.includes(role)) return null;
        if (
          manifest.requiredPermission &&
          !bypass &&
          !ctx.permissions.has(manifest.requiredPermission)
        ) {
          return null;
        }
        if (manifest.featureFlag && !resolutionCtx.featureFlags.has(manifest.featureFlag)) {
          return null;
        }
        return { manifest, layout: entry } as ResolvedWidget;
      })
      .filter((w): w is ResolvedWidget => w !== null)
      .sort((a, b) => a.layout.order - b.layout.order);
  },
};
