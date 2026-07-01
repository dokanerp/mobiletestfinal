import type { User } from "@supabase/supabase-js";
import { supabase } from "@/api/supabase";
import { SessionError } from "./errors";
import type {
  BeatSummary,
  CompanySettings,
  FinancialYear,
  HydratedAssignment,
  LoadedSession,
  OrganizationSummary,
  ReportingManagerSummary,
  RouteTemplateSummary,
  SessionAppUser,
  SessionAssignment,
  SessionCompanyProfile,
  SessionRole,
  TerritorySummary,
} from "../types/session";

function computeFinancialYear(startMonth: number, today = new Date()): FinancialYear {
  const safe = Math.min(12, Math.max(1, startMonth || 4));
  const y = today.getFullYear();
  const m = today.getMonth() + 1;
  const startYear = m >= safe ? y : y - 1;
  const endYear = startYear + 1;
  const mm = String(safe).padStart(2, "0");
  const endMonth = safe === 1 ? 12 : safe - 1;
  const emm = String(endMonth).padStart(2, "0");
  const endDay = new Date(endYear, endMonth, 0).getDate();
  return {
    startDate: `${startYear}-${mm}-01`,
    endDate: `${endYear}-${emm}-${String(endDay).padStart(2, "0")}`,
    label: `FY ${startYear}-${String(endYear).slice(-2)}`,
  };
}

function uniq<T>(xs: (T | null | undefined)[]): T[] {
  return Array.from(new Set(xs.filter((x): x is T => !!x)));
}

/**
 * Load the complete business session for an authenticated Supabase user.
 * Mirrors the Web ERP `loadCurrentUser` sequence — never duplicate business
 * rules. All hydration happens here so the rest of the Mobile Platform can
 * consume `HydratedAssignment` without any further lookups.
 */
export async function loadCurrentUser(authUser: User): Promise<LoadedSession> {
  // 1. app_user
  const { data: appUserRow, error: appErr } = await supabase
    .from("app_users")
    .select(
      "id, auth_user_id, employee_code, full_name, email, mobile, designation, organization_id, reporting_manager_id, role_id, status, is_active, deleted_at",
    )
    .eq("auth_user_id", authUser.id)
    .is("deleted_at", null)
    .maybeSingle();
  if (appErr) throw appErr;
  if (!appUserRow) {
    throw new SessionError(
      "USER_NOT_PROVISIONED",
      "No application profile is linked to this account. Contact an administrator.",
    );
  }
  if (!appUserRow.is_active) {
    throw new SessionError("USER_DISABLED", "Your account is not active. Contact an administrator.");
  }
  if (appUserRow.status !== "active") {
    throw new SessionError("USER_ARCHIVED", "Your account is not active. Contact an administrator.");
  }

  // 2. role
  const { data: roleRow, error: roleErr } = await supabase
    .from("app_roles")
    .select("id, name, display_name, is_active")
    .eq("id", appUserRow.role_id)
    .maybeSingle();
  if (roleErr) throw roleErr;
  if (!roleRow) throw new SessionError("ROLE_MISSING", "Assigned role not found.");
  if (!roleRow.is_active) {
    throw new SessionError("ROLE_DISABLED", "Your role has been disabled. Contact an administrator.");
  }

  // 3. permissions
  const { data: permRows, error: permErr } = await supabase
    .from("role_permissions")
    .select("permission_id, app_permissions!inner(permission_key)")
    .eq("role_id", roleRow.id);
  if (permErr) throw permErr;
  const permissions = new Set<string>(
    (permRows ?? [])
      .map((r: { app_permissions: { permission_key: string } | { permission_key: string }[] | null }) => {
        const ap = r.app_permissions;
        if (!ap) return null;
        return Array.isArray(ap) ? ap[0]?.permission_key : ap.permission_key;
      })
      .filter((x): x is string => !!x),
  );

  // 4. assignments
  const { data: assignRows } = await supabase
    .from("user_assignments")
    .select("id, territory_id, beat_id, is_primary, is_active, assigned_at, removed_at")
    .eq("user_id", appUserRow.id)
    .eq("is_active", true)
    .is("removed_at", null)
    .order("is_primary", { ascending: false });
  const assignments: SessionAssignment[] = (assignRows ?? []).map((a) => ({
    id: a.id,
    territoryId: a.territory_id,
    beatId: a.beat_id,
    isPrimary: a.is_primary,
    startedAt: a.assigned_at,
    endedAt: a.removed_at,
  }));

  // 5. organization
  let organization: OrganizationSummary | null = null;
  if (appUserRow.organization_id) {
    const { data: orgRow } = await supabase
      .from("organizations")
      .select("id, organization_name, organization_code")
      .eq("id", appUserRow.organization_id)
      .maybeSingle();
    if (orgRow) {
      organization = {
        id: orgRow.id,
        name: orgRow.organization_name,
        code: orgRow.organization_code,
      };
    }
  }

  // 6. company profile + company settings
  let companyProfile: SessionCompanyProfile | null = null;
  let companySettings: CompanySettings | null = null;
  if (organization) {
    const [{ data: cp }, { data: cs }] = await Promise.all([
      supabase
        .from("company_profiles")
        .select("id, organization_id, company_name")
        .eq("organization_id", organization.id)
        .is("deleted_at", null)
        .maybeSingle(),
      supabase
        .from("company_settings")
        .select(
          "id, organization_id, company_name, short_name, legal_name, fiscal_year_start_month, timezone, language, default_currency, currency_symbol, date_format, time_format, week_start_day, business_preferences",
        )
        .eq("organization_id", organization.id)
        .maybeSingle(),
    ]);

    if (cp) {
      companyProfile = {
        id: cp.id,
        organizationId: cp.organization_id,
        legalName: cp.company_name,
        fiscalYearStartMonth: cs?.fiscal_year_start_month ?? 4,
      };
    }

    if (cs) {
      const prefs = (cs.business_preferences ?? {}) as Record<string, unknown>;
      companySettings = {
        id: cs.id,
        organizationId: cs.organization_id,
        companyName: cs.company_name ?? null,
        shortName: cs.short_name ?? null,
        legalName: cs.legal_name ?? null,
        fiscalYearStartMonth: cs.fiscal_year_start_month ?? 4,
        timezone: cs.timezone ?? "UTC",
        locale: cs.language ?? "en",
        language: cs.language ?? "en",
        currency: cs.default_currency ?? "INR",
        currencySymbol: cs.currency_symbol ?? "₹",
        dateFormat: cs.date_format ?? "YYYY-MM-DD",
        timeFormat: cs.time_format ?? "HH:mm",
        weekStartDay: cs.week_start_day ?? 1,
        decimalPrecision: Number(prefs.decimal_precision ?? 2),
        numberFormat: String(prefs.number_format ?? "1,234.56"),
        preferences: prefs,
      };
    }
  }

  const financialYear = computeFinancialYear(companySettings?.fiscalYearStartMonth ?? 4);

  // 7. Hydrate assignments (territory / beat / route template / reporting manager)
  const territoryIds = uniq(assignments.map((a) => a.territoryId));
  const beatIds = uniq(assignments.map((a) => a.beatId));

  const [territoryRes, beatRes, routeRes, managerRes] = await Promise.all([
    territoryIds.length
      ? supabase
          .from("territories")
          .select("id, territory_code, territory_name")
          .in("id", territoryIds)
      : Promise.resolve({ data: [] as { id: string; territory_code: string | null; territory_name: string | null }[], error: null }),
    beatIds.length
      ? supabase.from("beats").select("id, beat_code, beat_name").in("id", beatIds)
      : Promise.resolve({ data: [] as { id: string; beat_code: string | null; beat_name: string | null }[], error: null }),
    beatIds.length
      ? supabase
          .from("route_templates")
          .select("id, beat_id, template_name")
          .in("beat_id", beatIds)
          .is("deleted_at", null)
      : Promise.resolve({ data: [] as { id: string; beat_id: string; template_name: string | null }[], error: null }),
    appUserRow.reporting_manager_id
      ? supabase
          .from("app_users")
          .select("id, employee_code, full_name, designation")
          .eq("id", appUserRow.reporting_manager_id)
          .maybeSingle()
      : Promise.resolve({ data: null as { id: string; employee_code: string | null; full_name: string | null; designation: string | null } | null, error: null }),
  ]);

  const territoryById = new Map<string, TerritorySummary>(
    (territoryRes.data ?? []).map((t) => [
      t.id,
      { id: t.id, code: t.territory_code, name: t.territory_name },
    ]),
  );
  const beatById = new Map<string, BeatSummary>(
    (beatRes.data ?? []).map((b) => [b.id, { id: b.id, code: b.beat_code, name: b.beat_name }]),
  );
  const routeByBeatId = new Map<string, RouteTemplateSummary>();
  for (const r of routeRes.data ?? []) {
    if (!routeByBeatId.has(r.beat_id)) {
      routeByBeatId.set(r.beat_id, { id: r.id, name: r.template_name });
    }
  }
  const reportingManager: ReportingManagerSummary | null = managerRes.data
    ? {
        id: managerRes.data.id,
        employeeCode: managerRes.data.employee_code,
        fullName: managerRes.data.full_name,
        designation: managerRes.data.designation,
      }
    : null;

  const hydratedAssignments: HydratedAssignment[] = assignments.map((a) => ({
    assignment: a,
    isPrimary: a.isPrimary,
    territory: a.territoryId ? territoryById.get(a.territoryId) ?? null : null,
    beat: a.beatId ? beatById.get(a.beatId) ?? null : null,
    routeTemplate: a.beatId ? routeByBeatId.get(a.beatId) ?? null : null,
    reportingManager,
  }));

  const primaryAssignment = assignments.find((a) => a.isPrimary) ?? null;
  const hydratedAssignment =
    hydratedAssignments.find((h) => h.isPrimary) ?? hydratedAssignments[0] ?? null;

  const appUser: SessionAppUser = {
    id: appUserRow.id,
    authUserId: appUserRow.auth_user_id!,
    employeeCode: appUserRow.employee_code,
    fullName: appUserRow.full_name,
    email: appUserRow.email,
    mobile: appUserRow.mobile,
    designation: appUserRow.designation,
    organizationId: appUserRow.organization_id,
    reportingManagerId: appUserRow.reporting_manager_id,
    status: appUserRow.status,
    isActive: appUserRow.is_active,
  };

  const role: SessionRole = {
    id: roleRow.id,
    name: roleRow.name,
    displayName: roleRow.display_name,
    isActive: roleRow.is_active,
  };

  return {
    appUser,
    role,
    permissions,
    assignments,
    primaryAssignment,
    hydratedAssignments,
    hydratedAssignment,
    organization,
    companyProfile,
    companySettings,
    financialYear,
  };
}
