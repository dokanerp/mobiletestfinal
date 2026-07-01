import Constants from "expo-constants";

export type AppEnv = "development" | "staging" | "production";

const env = (process.env.EXPO_PUBLIC_ENV as AppEnv | undefined) ?? "development";

export const config = {
  env,
  appVersion: process.env.EXPO_PUBLIC_APP_VERSION ?? "0.0.0",
  buildVersion: Constants.expoConfig?.version ?? "0.0.0",
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
    publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  },
  api: {
    timeoutMs: 30_000,
    maxRetries: 3,
  },
} as const;

export const isProd = env === "production";
export const isDev = env === "development";
