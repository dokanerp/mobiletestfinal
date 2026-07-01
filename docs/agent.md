# Mobile Agent Rules

## Architect Rule
- Mobile is a client only.
- No business rules.
- Backend is source of truth.
- Offline data is cache.
- SyncService is the only synchronization entry point.
- Never duplicate validation.
- Never duplicate RBAC.

## AI Agent Rules
- Never create new database tables.
- Never implement business logic locally.
- Never hardcode permissions.
- Reuse Session API.
- Reuse existing endpoints.
- Never modify `/src` (web) outside `/mobile`.

## Coding Standards
- Expo Router
- React Native
- TypeScript Strict
- TanStack Query
- Expo SQLite
- Secure Store
- Feature-based folder structure
- Service layer
- Repository pattern (if used)
