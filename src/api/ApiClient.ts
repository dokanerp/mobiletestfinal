import { config } from "@/config";
import { supabase } from "./supabase";
import { logger } from "@/services/logger";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  retries?: number;
}

/**
 * Reusable HTTP client. Injects Supabase bearer token, applies
 * timeout + retry, and normalizes errors. Business endpoints will be
 * added later by feature services.
 */
class ApiClient {
  async request<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
    const { method = "GET", body, headers = {}, signal, retries = config.api.maxRetries } = opts;
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    const url = path.startsWith("http") ? path : `${config.supabase.url}${path}`;

    const init: RequestInit = {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    };

    let lastErr: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), config.api.timeoutMs);
        const res = await fetch(url, {
          ...init,
          signal: signal ?? controller.signal,
        });
        clearTimeout(t);
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new ApiError(`HTTP ${res.status}`, res.status, text);
        }
        if (res.status === 204) return undefined as T;
        return (await res.json()) as T;
      } catch (err) {
        lastErr = err;
        const status = err instanceof ApiError ? err.status : 0;
        const retryable = status === 0 || status >= 500;
        if (!retryable || attempt === retries) break;
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
        logger.warn("api retry", { path, attempt: attempt + 1 });
      }
    }
    throw lastErr;
  }
}

export const apiClient = new ApiClient();
