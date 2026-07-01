# FMDS Mobile — AI Agent Rules

- Never create new database tables.
- Never implement business logic locally.
- Never hardcode permissions.
- Reuse the Session API.
- Reuse existing backend endpoints.
- Never modify `/src` (web) or anything outside `/mobile`.
- Always place new feature code under `src/features/<name>/`.
- Always route sync through `SyncService`; never call sync engines directly.
- Always validate input using Zod schemas in the feature's `validation/` folder.
- Keep components under 250 lines and functions under 50 lines.

## Session Platform Contract (M002.1 — MANDATORY for every future EPIC)

Before generating any feature code, the AI agent MUST:

1. Consume the current user context through `useSession()` from
   `@/providers/SessionProvider`.
2. Use the `HydratedAssignment` contract (`territory`, `beat`,
   `routeTemplate`, `reportingManager`) — DO NOT re-query these entities.
3. Read fiscal year, currency, timezone, locale, date format and number
   format from `companySettings` / `financialYear` — never hardcode them.
4. Check permissions with `hasPermission` / `hasAnyPermission` — never
   read RBAC tables directly.
5. Route every cache reset through `clearPlatformCaches()` (logout,
   session expiry, hard reset).
6. Use typed `SessionError` codes (`INVALID_CREDENTIALS`,
   `SESSION_EXPIRED`, `USER_DISABLED`, `USER_ARCHIVED`, `ROLE_DISABLED`,
   `ASSIGNMENT_MISSING`, `ORGANIZATION_MISSING`,
   `COMPANY_SETTINGS_MISSING`, `NETWORK_ERROR`) instead of raw strings.
7. Never duplicate `loadCurrentUser` logic — extend `SessionProvider`
   instead of re-implementing session bootstrap inside a feature.

A pull request that violates any of the above MUST be rejected.

## Dashboard Platform Rules (M003.1)

- Resolve layouts through `DashboardLayoutResolutionEngine` only.
- Register widgets through Manifests with the complete contract
  (version, displayOrder, defaultVisibility, refreshStrategy,
  cacheStrategy, featureFlag).
- Reuse `WidgetState` for Loading / Empty / Error / Success.
- Reuse the Generic Journey Engine for all progress / achievement UI.
- DashboardService is the single read-only façade for widget data.
