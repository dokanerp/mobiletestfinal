# EPIC M002 / M002.1 — Authentication, Session & HydratedAssignment

The Mobile client reuses the Web ERP authentication, RBAC and session
platform. No duplicate auth, users, permissions, or session logic exist on
mobile. M002.1 hardens the platform for production: it adds the
`HydratedAssignment` contract, full Company Settings integration, typed
session errors, and lifecycle helpers.

## Authentication Flow

```
Splash (app/index.tsx)
  └─ AuthProvider
       ├─ supabase.auth.getSession()   // restore from Secure Store
       └─ supabase.auth.getUser()      // server-verified revalidation
            ├─ no session  → /(auth) Login
            └─ verified    → /(app) protected stack
```

`AuthProvider` owns Supabase identity ONLY. If `getUser()` fails on
bootstrap it clears platform caches and forces a fresh sign-in.

## Session Bootstrap

`SessionProvider` mirrors `src/core/session/SessionProvider.tsx` from the
Web ERP. On every auth change it calls `loadCurrentUser(authUser)`:

1. `supabase.auth.getUser()` — server-verified identity.
2. `app_users` — enforce `deleted_at IS NULL`, `is_active`, `status='active'`.
3. `app_roles` — enforce `is_active`.
4. `role_permissions ⨝ app_permissions` — load permission keys dynamically.
5. `user_assignments` — active assignments ordered by primary.
6. `organizations` — org metadata.
7. `company_profiles` + `company_settings` — fiscal year, timezone,
   locale, currency, date/time format, week start, decimal precision,
   number format and `business_preferences`.
8. Hydrate assignments:
   - `territories` by id
   - `beats` by id
   - `route_templates` by beat id
   - `app_users` by `reporting_manager_id`
9. Compute the current financial year from `companySettings`.

## Session Lifecycle

```
idle ──signed-in──▶ loading ──ok──▶ ready ◀──refresh──▶ refreshing
                       │                │
                       │                └──network lost──▶ offline
                       │
                       ├──expired──▶ expired  ──▶ /(auth)
                       └──error────▶ error
```

`status` is a strongly typed `SessionLifecycleState`:
`idle | loading | ready | refreshing | expired | offline | error`.

## SessionProvider API

| Field | Purpose |
|-------|---------|
| `session`, `authUser` | Raw Supabase session and auth user |
| `appUser`, `role` | Business identity from `app_users` / `app_roles` |
| `permissions` + `hasPermission()` / `hasAnyPermission()` | RBAC |
| `assignments`, `primaryAssignment` | Raw assignment rows |
| `hydratedAssignment`, `hydratedAssignments` | **HydratedAssignment** contract |
| `organization`, `companyProfile`, `companySettings` | Org + config |
| `financialYear`, `locale`, `timezone`, `currency` | Derived config |
| `status`, `isLoading`, `isReady`, `refreshInProgress`, `sessionExpired` | Lifecycle |
| `lastRefreshAt`, `error`, `errorCode` | Diagnostics |
| `refresh()`, `snapshot()` | Imperative API |

## HydratedAssignment Contract

```ts
HydratedAssignment = {
  assignment: SessionAssignment;
  isPrimary: boolean;
  territory: { id; code; name } | null;
  beat:      { id; code; name } | null;
  routeTemplate: { id; name } | null;
  reportingManager: { id; employeeCode; fullName; designation } | null;
}
```

Every future Mobile feature (Dashboard, Today's Route, Visit Execution,
Retailers, Orders, Collections, Attendance, Notifications, Analytics, AI,
Offline Sync) MUST consume this contract — never re-query the underlying
tables.

## Permission Loading

Permissions are loaded from `role_permissions ⨝ app_permissions`. The
`permissionService` singleton is hydrated by `SessionProvider` and
cleared via `clearPlatformCaches()`. UI must consume permissions via the
session, never hardcode.

## Company Settings Integration

`companySettings` is sourced from the backend `company_settings` table.
The Mobile app NEVER hardcodes fiscal year, timezone, locale, currency,
date/time format, week start, decimal precision or number format. The
current financial year is derived from `companySettings.fiscalYearStartMonth`.

## Error Classification

Typed `SessionError` with `SessionErrorCode`:
`INVALID_CREDENTIALS · SESSION_EXPIRED · USER_DISABLED · USER_ARCHIVED ·
USER_NOT_PROVISIONED · ROLE_DISABLED · ROLE_MISSING · ASSIGNMENT_MISSING ·
ORGANIZATION_MISSING · COMPANY_SETTINGS_MISSING · NETWORK_ERROR · UNKNOWN`.

`classifySessionError(err)` normalizes any thrown error into this taxonomy.

## Network-Aware Revalidation

When the device returns online after being offline, `SessionProvider`
automatically calls `refresh()` to revalidate the session and reload
hydrated data. No offline sync is performed (deferred to a later EPIC).

## Logout Hardening

`signOut()` runs `clearPlatformCaches()` before calling
`supabase.auth.signOut()`. `clearPlatformCaches()` clears the permission
cache and invokes every registered clear hook (Secure Store entries,
TanStack Query cache, future SQLite caches). The home screen additionally
cancels in-flight queries and clears the React Query cache before
redirecting to `/(auth)`.

## Forbidden

- No mobile-side authentication implementation.
- No mobile-side user, role, or permission tables.
- No duplicate session bootstrap logic in features.
- No direct queries against `territories`, `beats`, `route_templates`,
  `organizations`, `company_settings`, `app_users` (reporting manager) or
  `role_permissions` from feature code.
- No hardcoded fiscal year, currency, timezone, locale, or date format.
