# FMDS Mobile — Architect Rules

- Mobile is a **client only**.
- No business rules in the mobile app.
- Backend is the **source of truth**.
- Offline data is **cache**, never authoritative.
- `SyncService` is the **only** synchronization entry point.
- Never duplicate validation.
- Never duplicate RBAC.
- Feature-based folder structure; no cross-feature imports.
- Providers compose at the root; features consume context, never instantiate it.
- All network calls flow through `src/api/` and `src/services/`.

## Session Platform Contract (M002.1 — PERMANENT)

- `SessionProvider` is the **single source of truth** for the Mobile
  Application's Current User Context. Every feature MUST consume it.
- Features MUST NOT:
  - perform their own assignment lookups,
  - query organization data directly,
  - resolve permissions independently,
  - re-fetch territory, beat, route template or reporting manager,
  - duplicate session information in local state.
- Features MUST consume `HydratedAssignment` from `SessionProvider`
  instead of running additional queries against `territories`, `beats`,
  `route_templates` or `app_users` (reporting manager).
- Company configuration (fiscal year, timezone, locale, currency, date
  format, decimal precision, number format, system preferences) MUST come
  from `companySettings` — never hardcode any of these values.
- `AuthProvider` owns Supabase identity ONLY. Business hydration belongs
  to `SessionProvider`.
- Logout MUST go through `clearPlatformCaches()` so future Offline /
  SQLite caches are cleared atomically with the Supabase sign-out.
- Initial bootstrap MUST call `supabase.auth.getUser()` to revalidate a
  restored session before granting access.

## Dashboard Layout Platform (M003.1 — PERMANENT)

- The Mobile Dashboard MUST resolve its layout through the
  `DashboardLayoutResolutionEngine` (see `mobile/docs/Dashboard-Layout.md`).
- DashboardScreen is a pure renderer — it MUST NOT contain layout
  selection logic, role branching, or widget lists.
- New dashboard variants are introduced as new `LayoutStrategy`
  registrations only.
- Every widget MUST register through a Manifest and supply the full
  contract: `id`, `title`, `category`, `component`, `supportedRoles`,
  `version`, `displayOrder`, `defaultVisibility`, `enabledByDefault`,
  `refreshStrategy`, `cacheStrategy` (+ optional `featureFlag`).
- All widget Loading / Empty / Error / Success states MUST be rendered
  via the shared `WidgetState` component.
- All progress / achievement visualizations MUST reuse the Generic
  Journey Engine and its supported modes: linear, circular, timeline,
  gauge, ladder, milestone.
