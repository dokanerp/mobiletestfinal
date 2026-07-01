/**
 * Typed Session / Auth errors — reusable across the Mobile Platform.
 * Future modules MUST consume these instead of raw strings.
 */

export type SessionErrorCode =
  | "INVALID_CREDENTIALS"
  | "SESSION_EXPIRED"
  | "USER_DISABLED"
  | "USER_ARCHIVED"
  | "USER_NOT_PROVISIONED"
  | "ROLE_DISABLED"
  | "ROLE_MISSING"
  | "ASSIGNMENT_MISSING"
  | "ORGANIZATION_MISSING"
  | "COMPANY_SETTINGS_MISSING"
  | "NETWORK_ERROR"
  | "UNKNOWN";

export class SessionError extends Error {
  readonly code: SessionErrorCode;
  readonly cause?: unknown;

  constructor(code: SessionErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = "SessionError";
    this.code = code;
    this.cause = cause;
  }
}

/** Classify an arbitrary error caught during session bootstrap. */
export function classifySessionError(err: unknown): SessionError {
  if (err instanceof SessionError) return err;
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  if (lower.includes("invalid login") || lower.includes("invalid credentials")) {
    return new SessionError("INVALID_CREDENTIALS", message, err);
  }
  if (lower.includes("network") || lower.includes("fetch")) {
    return new SessionError("NETWORK_ERROR", "Network unavailable. Check your connection.", err);
  }
  if (lower.includes("jwt") || lower.includes("expired")) {
    return new SessionError("SESSION_EXPIRED", "Your session has expired. Please sign in again.", err);
  }
  return new SessionError("UNKNOWN", message || "Unexpected error", err);
}
