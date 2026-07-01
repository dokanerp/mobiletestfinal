/**
 * DashboardService — read-only façade for Mobile Dashboard widgets.
 *
 * Widgets MUST consume data from this service (or future Analytics read
 * models / AI services). The service NEVER performs business
 * calculations — it only orchestrates platform read models supplied by
 * the backend. Until downstream read models are wired, methods return
 * inert empty shapes so the widget platform remains testable and
 * presentation-only.
 */
import type { JourneyModel, JourneyType } from "../types/journey";
import type { WidgetContext } from "../types/widget";

export interface DashboardSummary {
  visitsToday: number | null;
  pendingApprovals: number | null;
  notifications: number | null;
  lastUpdated: string;
}

export interface DashboardKpi {
  id: string;
  label: string;
  value: number | null;
  unit?: string;
  trend?: "up" | "down" | "flat";
  deltaPct?: number | null;
}

export interface DashboardKpiOverview {
  kpis: DashboardKpi[];
  lastUpdated: string;
}

export interface DashboardNotification {
  id: string;
  title: string;
  body?: string;
  category?: string;
  createdAt: string;
  read: boolean;
}

export interface DashboardNotificationPreview {
  items: DashboardNotification[];
  unreadCount: number;
  lastUpdated: string;
}

export const DashboardService = {
  async getJourney(
    type: JourneyType,
    _ctx: WidgetContext,
    config?: { title?: string; subtitle?: string; unit?: string },
  ): Promise<JourneyModel> {
    return {
      id: `journey:${type}`,
      type,
      title: config?.title ?? "Performance Journey",
      subtitle: config?.subtitle,
      unit: config?.unit ?? "",
      targetValue: 0,
      currentValue: 0,
      remainingValue: 0,
      progressPct: 0,
      milestones: [],
      trend: "flat",
      status: "on_track",
      visualization: "linear",
      lastUpdated: new Date().toISOString(),
    };
  },

  async getSummary(_ctx: WidgetContext): Promise<DashboardSummary> {
    return {
      visitsToday: null,
      pendingApprovals: null,
      notifications: null,
      lastUpdated: new Date().toISOString(),
    };
  },

  async getKpiOverview(_ctx: WidgetContext): Promise<DashboardKpiOverview> {
    return { kpis: [], lastUpdated: new Date().toISOString() };
  },

  async getNotificationPreview(_ctx: WidgetContext): Promise<DashboardNotificationPreview> {
    return { items: [], unreadCount: 0, lastUpdated: new Date().toISOString() };
  },
};
