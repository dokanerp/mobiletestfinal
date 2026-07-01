import { permissionService } from "@/permissions/PermissionService";

/**
 * Central platform cache reset. Called on logout and on hard session
 * invalidation. Prepares the Mobile Platform for future Offline / SQLite
 * cache modules — register additional clear hooks here, never inline.
 */
const clearHooks: Array<() => Promise<void> | void> = [];

export function registerClearHook(fn: () => Promise<void> | void): void {
  clearHooks.push(fn);
}

export async function clearPlatformCaches(): Promise<void> {
  permissionService.clear();
  for (const fn of clearHooks) {
    try {
      await fn();
    } catch {
      // Hooks are best-effort; never block sign-out on a cache failure.
    }
  }
}
