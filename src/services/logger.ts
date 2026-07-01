import { isDev } from "@/config";

type Level = "debug" | "info" | "warn" | "error";

function emit(level: Level, msg: string, ctx?: unknown) {
  if (!isDev && level === "debug") return;
  const ts = new Date().toISOString();
  const line = `[${ts}] [${level.toUpperCase()}] ${msg}`;
  // eslint-disable-next-line no-console
  (console[level === "debug" ? "log" : level] ?? console.log)(line, ctx ?? "");
}

export const logger = {
  debug: (m: string, c?: unknown) => emit("debug", m, c),
  info: (m: string, c?: unknown) => emit("info", m, c),
  warn: (m: string, c?: unknown) => emit("warn", m, c),
  error: (m: string, c?: unknown) => emit("error", m, c),
};
