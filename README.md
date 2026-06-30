# FMDS Mobile

Field Mobility client for the **Fresh Market Development System (FMDS)**.

This is a **client-only** React Native (Expo) application. All business rules, validation, authentication policy, RBAC, and synchronization logic remain on the backend. The mobile app consumes platform services.

---

## Purpose

Provide field users (Sales Reps, Area Managers) with:

- Authentication & secure session
- Daily route planning & visit execution
- Retailer, Mason, Engineer, Contractor interactions
- Orders & Collections capture
- Notifications
- Offline-first capture with backend sync

---

## Technology

- React Native + Expo
- Expo Router (file-based routing)
- TypeScript (strict)
- TanStack Query
- Supabase Auth
- Expo SQLite (offline cache)
- Expo Secure Store
- React Hook Form + Zod

---

## Folder Structure

```
mobile/
├── app/                 # Expo Router routes
├── src/
│   ├── assets/          # Images, fonts, icons
│   ├── components/      # Shared UI primitives
│   ├── features/        # Self-contained business features
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── routes/
│   │   ├── retailers/
│   │   ├── visits/
│   │   ├── orders/
│   │   ├── collections/
│   │   ├── notifications/
│   │   ├── profile/
│   │   └── sync/
│   ├── services/        # Platform service boundaries
│   ├── api/             # HTTP / Supabase client wrappers
│   ├── providers/       # React context providers
│   ├── hooks/           # Shared hooks
│   ├── storage/         # SecureStore / SQLite / Cache / Preferences
│   ├── session/         # Session state
│   ├── permissions/     # RBAC consumption (read-only)
│   ├── navigation/      # Navigation helpers
│   ├── constants/       # App-wide constants
│   ├── config/          # Environment & runtime config
│   ├── theme/           # Design tokens
│   ├── types/           # Shared TypeScript types
│   ├── utils/           # Pure utilities
│   └── validation/      # Shared Zod schemas
├── docs/                # Architecture & engineering docs
├── architect.md
├── AGENT.md
├── skills.md
├── app.json
├── package.json
├── tsconfig.json
└── expo-env.d.ts
```

Each `features/<name>/` folder is self-contained with its own `components/`, `hooks/`, `screens/`, `services/`, `validation/`, `types/`, `utils/`.

---

## Development Workflow

1. Pick a feature from `src/features/<name>/`.
2. Implement screens in `screens/`, wire data via `services/` calling backend APIs.
3. Validate input with Zod schemas in `validation/`.
4. Never duplicate backend business logic — call platform services.
5. All sync flows go through `SyncService` only.

---

## Architecture Principles

- **Client only.** Backend is the source of truth.
- **No business logic locally.** Validation, RBAC, and rules live server-side.
- **Offline data is cache.** Never authoritative.
- **Single sync entry point** — `SyncService`.
- **Feature-based** organization. No cross-feature imports.
- **No new database tables.** Reuse existing endpoints and Session API.

See `docs/Architecture.md` and `AGENT.md` for the full ruleset.
# testmobile
# testmobile
# mobiletestworking
# mobiletestworking
# mobiletestworking
