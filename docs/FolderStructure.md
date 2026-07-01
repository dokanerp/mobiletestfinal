# Folder Structure

See `README.md` for the full tree.

## Conventions

- One feature per folder under `src/features/`.
- Each feature is self-contained: `components/`, `hooks/`, `screens/`, `services/`, `validation/`, `types/`, `utils/`.
- No cross-feature imports — lift shared code to `src/components/`, `src/hooks/`, or `src/utils/`.
- Routes in `app/` are thin and delegate to feature `screens/`.
- Platform services in `src/services/` are singletons consumed via providers.
