import * as SecureStore from "expo-secure-store";

/**
 * Thin abstraction over Expo Secure Store. Use only for secrets
 * (tokens, session keys). Never store business data here.
 */
export const secureStorage = {
  async get(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};
