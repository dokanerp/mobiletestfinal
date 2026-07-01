type CacheEntry<T> = { value: T; expiresAt: number };

const store = new Map<string, CacheEntry<unknown>>();

export const cache = {
  get<T>(key: string): T | null {
    const e = store.get(key);
    if (!e) return null;
    if (Date.now() > e.expiresAt) {
      store.delete(key);
      return null;
    }
    return e.value as T;
  },
  set<T>(key: string, value: T, ttlMs = 5 * 60_000): void {
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
  },
  remove(key: string): void {
    store.delete(key);
  },
  clear(): void {
    store.clear();
  },
};
