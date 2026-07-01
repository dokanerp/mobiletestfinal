/**
 * Mobile Dashboard — Widget Platform Contracts (EPIC M003 / M003.1).
 *
 * Widgets are registered declaratively through Manifests and resolved
 * per-context by the Dashboard Layout Resolution Engine. Widgets MUST
 * be presentation-only — they consume data from `DashboardService`
 * and never perform business calculations.
 */
import type { ComponentType } from "react";

export type MobileDashboardRole =
  | "owner"
  | "admin"
  | "sales_head"
  | "regional_manager"
  | "area_manager"
  | "sr";

export type WidgetCategory =
  | "summary"
  | "journey"
  | "activity"
  | "route"
  | "actions"
  | "notifications"
  | "analytics"
  | "system";

export type WidgetVisualization =
  | "linear"
  | "circular"
  | "timeline"
  | "gauge"
  | "ladder"
  | "milestone";

/** How a widget refreshes its data. Configuration-driven; no logic here. */
export type RefreshStrategy =
  | "on-mount"
  | "interval"
  | "manual"
  | "on-focus"
  | "realtime";

/** How a widget caches its read model. */
export type CacheStrategy = "none" | "memory" | "persistent" | "swr";

export interface WidgetContext {
  userId: string;
  role: MobileDashboardRole;
  organizationId: string | null;
  permissions: Set<string>;
  primaryTerritoryId: string | null;
  primaryBeatId: string | null;
}

export interface WidgetManifest {
  id: string;
  title: string;
  subtitle?: string;
  category: WidgetCategory;
  component: ComponentType<{ context: WidgetContext }>;
  supportedRoles: MobileDashboardRole[];
  requiredPermission?: string;

  /** Complete Manifest Contract (M003.1) */
  version: string;
  displayOrder: number;
  defaultVisibility: boolean;
  enabledByDefault: boolean;
  refreshStrategy: RefreshStrategy;
  refreshIntervalMs?: number;
  cacheStrategy: CacheStrategy;
  featureFlag?: string;

  /** Optional manifest-driven configuration consumed by the widget. */
  config?: Record<string, unknown>;
  /** Used only by Journey-type widgets. */
  visualization?: WidgetVisualization;
}

export interface WidgetLayoutEntry {
  widgetId: string;
  order: number;
  hidden?: boolean;
}

export interface ResolvedWidget {
  manifest: WidgetManifest;
  layout: WidgetLayoutEntry;
}
