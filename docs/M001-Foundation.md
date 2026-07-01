# Foundation EPIC (M001)

This EPIC establishes the mobile platform foundation only. No business
modules are implemented here.

## Platform Client Principle

The mobile application is a platform client, not a business system. It may
orchestrate user interactions but must never own business rules,
authorization decisions, synchronization policies, pricing logic, workflow
logic, or domain calculations. All business behavior belongs to the shared
backend platform and must be consumed through well-defined APIs and platform
services.


## What ships

- Expo + Expo Router + TypeScript strict
- Path aliases (`@/*` → `src/*`)
- ESLint + Prettier
- Providers: Theme, Network, Query, Auth, Session, Sync, ErrorBoundary
- API: Supabase client + ApiClient (auth-injection, retry, timeout)
- Storage: SecureStore wrapper, SQLite + migration framework, in-memory cache
- Services: logger, permission service, device wrapper stubs
- Sync: foundation only (`SyncService.bootstrap`); engine in a later EPIC
- Theme: light/dark with system follow
- Routes: splash (`/`), `(auth)`, `(app)`, `+not-found`
- Home screen shows App Version, Environment, Network, current user

## What does NOT ship

Retailers, Routes, Visits, Orders, Collections, Attendance, GPS workflow,
Dashboard, Analytics, AI, offline sync engine, notifications, login UI.
