# FMDS Mobile — State Management

## Layers

1. **AuthProvider** — Supabase identity only. Restores the persisted
   session, revalidates it with `supabase.auth.getUser()`, and exposes
   `signIn` / `signOut`.
2. **SessionProvider** — The single Current User Context. Hydrates
   `appUser`, `role`, `permissions`, `assignments`, `hydratedAssignment`,
   `organization`, `companyProfile`, `companySettings`, `financialYear`,
   plus a typed lifecycle (`idle | loading | ready | refreshing | expired
   | offline | error`). Every feature reads from here.
3. **PermissionService** — In-memory permission set, hydrated by
   `SessionProvider`, cleared by `clearPlatformCaches()`.
4. **TanStack Query** — Server cache for feature data. Keys are owned by
   each feature.
5. **NetworkProvider** — Online/offline status. `SessionProvider`
   subscribes to it for automatic revalidation on network restore.
6. **Future SQLite caches** — Register a cleanup with
   `registerClearHook()` in `@/session/clearCaches` so logout wipes them
   atomically.

## Rules

- Features consume `useSession()`; they never call `loadCurrentUser` or
  re-query session data.
- Features consume `HydratedAssignment`; they never re-fetch territory,
  beat, route template, or reporting manager.
- Features consume `companySettings` / `financialYear`; they never
  hardcode fiscal year, timezone, locale, currency or date format.
- Logout flows through `signOut()` → `clearPlatformCaches()` →
  `supabase.auth.signOut()`. Do not call `permissionService.clear()`
  directly from a screen.
- Typed errors use `SessionError` + `SessionErrorCode`. UI maps codes to
  human messages; never compare on error strings.
