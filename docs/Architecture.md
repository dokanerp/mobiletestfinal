# Architecture

FMDS Mobile is a thin client over the FMDS backend.

## Layers

```
app/                Expo Router screens (thin)
  ↓
src/features/*      Feature modules (screens, hooks, services)
  ↓
src/services/*      Platform service facades (Auth, Sync, Notification, Device, Location)
  ↓
src/api/            Backend client (Supabase / REST)
  ↓
Backend (FMDS)      Source of truth
```

## Rules

- Backend owns business rules, validation, RBAC, sync policy.
- Mobile owns UX, capture flows, offline cache, device integration.
- All writes that need durability go through `SyncService`.
- Auth state flows from `AuthProvider` → `SessionProvider` → features.

## Session Platform (M002.1)

`SessionProvider` is the single Current User Context. It hydrates and
exposes:

- Supabase `session` + `authUser`
- `appUser`, `role`, `permissions`
- `assignments`, `primaryAssignment`, `hydratedAssignment[]`
- `organization`, `companyProfile`, `companySettings`
- `financialYear`, `locale`, `timezone`, `currency`
- Lifecycle: `status`, `isLoading`, `isReady`, `refreshInProgress`,
  `sessionExpired`, `lastRefreshAt`, `error`, `errorCode`
- API: `refresh()`, `snapshot()`, `hasPermission()`, `hasAnyPermission()`

`HydratedAssignment` is the **permanent Current User Context contract**:

```
HydratedAssignment
├── assignment        (raw row)
├── isPrimary
├── territory         { id, code, name }
├── beat              { id, code, name }
├── routeTemplate     { id, name }
└── reportingManager  { id, employeeCode, fullName, designation }
```

Every Mobile EPIC (Dashboard, Today's Route, Visit Execution, Retailers,
Orders, Collections, Attendance, Notifications, Analytics, AI, Offline
Sync) MUST consume `HydratedAssignment` instead of running additional
queries.

## Diagrams

```
AuthProvider          SessionProvider          Feature
─────────────         ───────────────          ──────────
getSession()  ──┐
getUser()    ───┼──▶  loadCurrentUser()  ──▶  useSession()
                │       ├── app_users          ├── hydratedAssignment
                │       ├── app_roles          ├── companySettings
                │       ├── role_perms         ├── financialYear
                │       ├── user_assignments   ├── permissions
                │       ├── organizations      └── role
                │       ├── company_profiles
                │       ├── company_settings
                │       ├── territories
                │       ├── beats
                │       ├── route_templates
                │       └── app_users (mgr)
                ▼
            permissionService.set()
```

