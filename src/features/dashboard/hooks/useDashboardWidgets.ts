import { useMemo } from "react";
import { useWindowDimensions, Platform } from "react-native";
import { useSession } from "@/providers/SessionProvider";
import { useNetwork } from "@/providers/NetworkProvider";
import { DashboardWidgetService } from "../services/dashboardWidget.service";
import type { MobileDashboardRole, ResolvedWidget, WidgetContext } from "../types/widget";
import type {
  DevicePlatform,
  DeviceType,
  LayoutResolutionContext,
  Orientation,
} from "../types/layout";

const ROLE_MAP: Record<string, MobileDashboardRole> = {
  owner: "owner",
  admin: "admin",
  super_admin: "admin",
  sales_head: "sales_head",
  regional_manager: "regional_manager",
  area_manager: "area_manager",
  sales_rep: "sr",
  sr: "sr",
};

function detectPlatform(): DevicePlatform {
  if (Platform.OS === "ios") return "ios";
  if (Platform.OS === "android") return "android";
  return "web";
}

function detectDeviceType(width: number): DeviceType {
  if (width >= 1200) return "desktop";
  if (width >= 600) return "tablet";
  return "phone";
}

export function useDashboardWidgets(): {
  role: MobileDashboardRole;
  widgets: ResolvedWidget[];
  context: WidgetContext | null;
} {
  const { role, appUser, permissions, primaryAssignment, organization } = useSession();
  const dims = useWindowDimensions();
  // NetworkProvider isn't used for resolution today but reserved for
  // future "offline-friendly layouts" extension point.
  useNetwork();

  const dashboardRole: MobileDashboardRole = useMemo(() => {
    if (!role) return "sr";
    return ROLE_MAP[role.name] ?? "sr";
  }, [role]);

  const context = useMemo<WidgetContext | null>(() => {
    if (!appUser) return null;
    return {
      userId: appUser.id,
      role: dashboardRole,
      organizationId: organization?.id ?? null,
      permissions,
      primaryTerritoryId: primaryAssignment?.territoryId ?? null,
      primaryBeatId: primaryAssignment?.beatId ?? null,
    };
  }, [appUser, dashboardRole, organization, permissions, primaryAssignment]);

  const resolutionCtx = useMemo<LayoutResolutionContext | null>(() => {
    if (!context) return null;
    const orientation: Orientation = dims.width >= dims.height ? "landscape" : "portrait";
    return {
      role: dashboardRole,
      organizationId: context.organizationId,
      dealerId: null,
      tenantId: null,
      featureFlags: new Set<string>(),
      platform: detectPlatform(),
      deviceType: detectDeviceType(dims.width),
      orientation,
      screenWidth: dims.width,
      screenHeight: dims.height,
    };
  }, [context, dashboardRole, dims.width, dims.height]);

  const widgets = useMemo<ResolvedWidget[]>(() => {
    if (!context || !resolutionCtx) return [];
    return DashboardWidgetService.resolve(dashboardRole, context, resolutionCtx);
  }, [dashboardRole, context, resolutionCtx]);

  return { role: dashboardRole, widgets, context };
}
