/**
 * Mobile Platform Session Contracts (M002.1)
 *
 * These types are the permanent Current User Context of the Mobile
 * Platform. Every future feature MUST consume them through
 * `SessionProvider` — never re-query the backend for the same data.
 */

export interface SessionAppUser {
  id: string;
  authUserId: string;
  employeeCode: string | null;
  fullName: string | null;
  email: string | null;
  mobile: string | null;
  designation: string | null;
  organizationId: string | null;
  reportingManagerId: string | null;
  status: string;
  isActive: boolean;
}

export interface SessionRole {
  id: string;
  name: string;
  displayName: string | null;
  isActive: boolean;
}

export interface SessionAssignment {
  id: string;
  territoryId: string | null;
  beatId: string | null;
  isPrimary: boolean;
  startedAt: string | null;
  endedAt: string | null;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  code: string | null;
}

/** Backwards-compat alias kept for existing imports. */
export type SessionOrganization = OrganizationSummary;

export interface SessionCompanyProfile {
  id: string;
  organizationId: string;
  legalName: string | null;
  fiscalYearStartMonth: number;
}

/**
 * Company Settings — sourced from the backend `company_settings` table.
 * Mobile MUST NOT hardcode any of these values.
 */
export interface CompanySettings {
  id: string;
  organizationId: string;
  companyName: string | null;
  shortName: string | null;
  legalName: string | null;
  fiscalYearStartMonth: number;
  timezone: string;
  locale: string;          // e.g. "en-IN"
  language: string;        // e.g. "en"
  currency: string;        // ISO 4217 code, e.g. "INR"
  currencySymbol: string;
  dateFormat: string;
  timeFormat: string;
  weekStartDay: number;    // 0=Sunday, 1=Monday, …
  decimalPrecision: number;
  numberFormat: string;
  preferences: Record<string, unknown>;
}

export interface FinancialYear {
  startDate: string;
  endDate: string;
  label: string;
}

/* ─── HydratedAssignment platform contract ────────────────────────────── */

export interface TerritorySummary {
  id: string;
  code: string | null;
  name: string | null;
}

export interface BeatSummary {
  id: string;
  code: string | null;
  name: string | null;
}

export interface RouteTemplateSummary {
  id: string;
  name: string | null;
}

export interface ReportingManagerSummary {
  id: string;
  employeeCode: string | null;
  fullName: string | null;
  designation: string | null;
}

/**
 * HydratedAssignment — the permanent Current User Context contract.
 *
 * Every future Mobile feature (Dashboard, Today's Route, Visit Execution,
 * Retailers, Orders, Collections, Attendance, etc.) MUST consume this
 * contract instead of executing additional lookup queries.
 */
export interface HydratedAssignment {
  assignment: SessionAssignment;
  isPrimary: boolean;
  territory: TerritorySummary | null;
  beat: BeatSummary | null;
  routeTemplate: RouteTemplateSummary | null;
  reportingManager: ReportingManagerSummary | null;
}

/**
 * Read-only snapshot of the loaded session. Useful for diagnostics,
 * logging and offline persistence (future EPICs).
 */
export interface SessionSnapshot {
  appUser: SessionAppUser;
  role: SessionRole;
  organization: OrganizationSummary | null;
  companyProfile: SessionCompanyProfile | null;
  companySettings: CompanySettings | null;
  financialYear: FinancialYear;
  permissions: string[];
  assignments: SessionAssignment[];
  primaryAssignment: SessionAssignment | null;
  hydratedAssignment: HydratedAssignment | null;
  loadedAt: string;
}

export interface LoadedSession {
  appUser: SessionAppUser;
  role: SessionRole;
  permissions: Set<string>;
  assignments: SessionAssignment[];
  primaryAssignment: SessionAssignment | null;
  hydratedAssignments: HydratedAssignment[];
  hydratedAssignment: HydratedAssignment | null;
  organization: OrganizationSummary | null;
  companyProfile: SessionCompanyProfile | null;
  companySettings: CompanySettings | null;
  financialYear: FinancialYear;
}
