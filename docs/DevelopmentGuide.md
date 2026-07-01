# Development Guide

## Prerequisites
- Node 20+
- Expo CLI
- iOS Simulator / Android Emulator

## Start
```
npm install
npm run start
```

## Adding a feature
1. Create `src/features/<name>/` with the standard subfolders.
2. Add screen(s) under `screens/`.
3. Register routes under `app/` that re-export from the feature.
4. Add hooks for data access; call services in `src/services/`.
5. Add Zod schemas in `validation/`.
