/**
 * Default Layout Strategies — configuration-driven layouts registered
 * with the Dashboard Layout Resolution Engine. Adding a new layout is
 * a new strategy file; no DashboardScreen changes required.
 */
import { DashboardLayoutResolutionEngine } from "./LayoutResolutionEngine";
import type {
  DashboardLayoutModel,
  LayoutResolutionContext,
  LayoutStrategy,
} from "../types/layout";
import type { MobileDashboardRole, WidgetLayoutEntry } from "../types/widget";

const COMMON_WIDGETS: WidgetLayoutEntry[] = [
  { widgetId: "welcome", order: 10 },
  { widgetId: "todays-summary", order: 15 },
  { widgetId: "todays-kpi", order: 20 },
  { widgetId: "performance-journey", order: 30 },
  { widgetId: "assignment-summary", order: 40 },
  { widgetId: "notification-preview", order: 50 },
  { widgetId: "quick-actions", order: 60 },
  { widgetId: "system-status", order: 90 },
];

const LEADERSHIP_ROLES: MobileDashboardRole[] = [
  "owner",
  "admin",
  "sales_head",
  "regional_manager",
  "area_manager",
];

function build(
  id: string,
  name: string,
  roles: MobileDashboardRole[],
  columns: number,
  widgets: WidgetLayoutEntry[],
): DashboardLayoutModel {
  return {
    id,
    name,
    version: "1.0.0",
    widgets,
    grid: {
      columns,
      gap: 12,
      breakpoints: [
        { minWidth: 0, columns: 1 },
        { minWidth: 600, columns: 2 },
        { minWidth: 900, columns: columns },
      ],
    },
    roleMapping: roles,
  };
}

/* ───────────── Strategies ───────────── */

const TabletStrategy: LayoutStrategy = {
  id: "layout.tablet",
  priority: 80,
  matches: (ctx) => ctx.deviceType === "tablet",
  build: (ctx) =>
    build("tablet", "Tablet Layout", [ctx.role], 2, COMMON_WIDGETS),
};

const CompactStrategy: LayoutStrategy = {
  id: "layout.compact",
  priority: 70,
  matches: (ctx) => ctx.screenWidth > 0 && ctx.screenWidth < 360,
  build: (ctx) =>
    build("compact", "Compact Layout", [ctx.role], 1, COMMON_WIDGETS),
};

const ExecutiveStrategy: LayoutStrategy = {
  id: "layout.executive",
  priority: 60,
  matches: (ctx) => ctx.role === "owner" || ctx.role === "admin",
  build: (ctx) =>
    build("executive", "Executive Layout", [ctx.role], 1, COMMON_WIDGETS),
};

const ManagerStrategy: LayoutStrategy = {
  id: "layout.manager",
  priority: 50,
  matches: (ctx) =>
    ctx.role === "sales_head" ||
    ctx.role === "regional_manager" ||
    ctx.role === "area_manager",
  build: (ctx) =>
    build("manager", "Manager Layout", LEADERSHIP_ROLES, 1, COMMON_WIDGETS),
};

const SRStrategy: LayoutStrategy = {
  id: "layout.sr",
  priority: 40,
  matches: (ctx) => ctx.role === "sr",
  build: () => build("sr-standard", "Standard SR Layout", ["sr"], 1, COMMON_WIDGETS),
};

const FallbackStrategy: LayoutStrategy = {
  id: "layout.fallback",
  priority: 0,
  matches: (_ctx: LayoutResolutionContext) => true,
  build: (ctx) => build("fallback", "Fallback Layout", [ctx.role], 1, COMMON_WIDGETS),
};

/* Register on import — side-effect, like the widget registry. */
DashboardLayoutResolutionEngine.register(TabletStrategy);
DashboardLayoutResolutionEngine.register(CompactStrategy);
DashboardLayoutResolutionEngine.register(ExecutiveStrategy);
DashboardLayoutResolutionEngine.register(ManagerStrategy);
DashboardLayoutResolutionEngine.register(SRStrategy);
DashboardLayoutResolutionEngine.register(FallbackStrategy);
