/**
 * Dashboard Layout Resolution Engine — Contracts.
 *
 * See `mobile/docs/Dashboard-Layout.md`.
 * The Engine is responsible ONLY for selecting and shaping the layout.
 * It MUST NOT load business data, resolve permissions, query dashboard
 * services or calculate KPIs.
 */
import type { MobileDashboardRole, WidgetLayoutEntry } from "./widget";

export type DevicePlatform = "ios" | "android" | "web";
export type DeviceType = "phone" | "tablet" | "desktop";
export type Orientation = "portrait" | "landscape";

export interface LayoutResolutionContext {
  role: MobileDashboardRole;
  organizationId: string | null;
  dealerId?: string | null;
  tenantId?: string | null;
  featureFlags: Set<string>;
  platform: DevicePlatform;
  deviceType: DeviceType;
  orientation: Orientation;
  screenWidth: number;
  screenHeight: number;
}

export interface LayoutBreakpoint {
  /** Min width (px). */
  minWidth: number;
  columns: number;
}

export interface LayoutGridDefinition {
  columns: number;
  gap: number;
  breakpoints?: LayoutBreakpoint[];
}

export interface DashboardLayoutModel {
  id: string;
  name: string;
  version: string;
  widgets: WidgetLayoutEntry[];
  widgetConfig?: Record<string, Record<string, unknown>>;
  grid: LayoutGridDefinition;
  featureFlags?: string[];
  roleMapping: MobileDashboardRole[];
  metadata?: Record<string, unknown>;
}

/**
 * A LayoutStrategy decides whether it can serve a given resolution
 * context. The Resolution Engine evaluates strategies in priority order
 * and returns the first match.
 */
export interface LayoutStrategy {
  id: string;
  priority: number;
  matches(ctx: LayoutResolutionContext): boolean;
  build(ctx: LayoutResolutionContext): DashboardLayoutModel;
}
