import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import { secureStorage } from "@/storage/secureStorage";
import { config } from "@/config";

const adapter = {
  getItem: (key: string) => secureStorage.get(key),
  setItem: (key: string, value: string) => secureStorage.set(key, value),
  removeItem: (key: string) => secureStorage.remove(key),
};

export const supabase = createClient(config.supabase.url, config.supabase.publishableKey, {
  auth: {
    storage: adapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
