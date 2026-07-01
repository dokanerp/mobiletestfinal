# Offline Strategy

- Offline data is **cache**, never source of truth.
- Reads: TanStack Query backed by SQLite cache for offline.
- Writes: enqueued via `SyncService` only; never written directly to remote APIs from feature code.
- Conflict resolution is decided by the backend Sync Engine.
- Mobile never implements business validation; rejected writes surface as sync errors.
