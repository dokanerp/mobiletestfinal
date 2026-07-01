import { DashboardWidgetRegistry } from "../registry/WidgetRegistry";
import { LayoutEngine } from "../layout/LayoutEngine";
import type {
  MobileDashboardRole,
  ResolvedWidget,
  WidgetContext,
  WidgetManifest,
} from "../types/widget";
import type { LayoutResolutionContext } from "../types/layout";

/** Read-only orchestration façade over the Registry + LayoutEngine. */
export const DashboardWidgetService = {
  list(): WidgetManifest[] {
    return DashboardWidgetRegistry.all();
  },
  resolve(
    role: MobileDashboardRole,
    ctx: WidgetContext,
    resolutionCtx: LayoutResolutionContext,
  ): ResolvedWidget[] {
    return LayoutEngine.resolveWidgets(role, ctx, resolutionCtx);
  },
};
