import type { ApiErrorPayload, AuthSessionResponse } from "@/types/api";
import { ApiError } from "./errors";
import { createCorrelationId } from "./headers";

const DEFAULT_API_BASE_URL = "http://localhost:3000/api/v1";

export interface ApiAuthHandlers {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  onTokenRefreshed: (session: AuthSessionResponse) => void;
  onAuthFailure: () => void;
}

export type QueryParamValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions extends Omit<
  RequestInit,
  "body" | "method"
> {
  params?: Record<string, QueryParamValue>;
  body?: unknown;
  idempotencyKey?: string;
  correlationId?: string;
  skipAuth?: boolean;
  skipRefresh?: boolean;
}

let authHandlers: ApiAuthHandlers | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export function configureApiAuth(handlers: ApiAuthHandlers): void {
  authHandlers = handlers;
}

export function resetApiAuthState(): void {
  authHandlers = null;
  refreshInFlight = null;
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  return (configured || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}

function buildUrl(
  path: string,
  params?: Record<string, QueryParamValue>
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${getApiBaseUrl()}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const rawText = await response.text();

  if (!rawText) {
    return undefined;
  }

  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(rawText) as unknown;
    } catch {
      return rawText;
    }
  }

  return rawText;
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string" && payload.trim().length > 0) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const record = payload as ApiErrorPayload;
    if (Array.isArray(record.message) && record.message.length > 0) {
      return record.message.join(", ");
    }
    if (
      typeof record.message === "string" &&
      record.message.trim().length > 0
    ) {
      return record.message;
    }
    if (typeof record.error === "string" && record.error.trim().length > 0) {
      return record.error;
    }
  }

  return fallback;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!authHandlers) {
    return null;
  }

  const refreshToken = authHandlers.getRefreshToken();
  if (!refreshToken) {
    authHandlers.onAuthFailure();
    return null;
  }

  if (refreshInFlight) {
    return refreshInFlight;
  }

  const currentHandlers = authHandlers;
  refreshInFlight = (async () => {
    try {
      const correlationId = createCorrelationId();
      const response = await fetch(buildUrl("/auth/refresh"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-correlation-id": correlationId,
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        currentHandlers.onAuthFailure();
        return null;
      }

      const data = (await parseResponseBody(response)) as AuthSessionResponse;
      if (!data?.accessToken) {
        currentHandlers.onAuthFailure();
        return null;
      }

      currentHandlers.onTokenRefreshed(data);
      return data.accessToken;
    } catch {
      currentHandlers.onAuthFailure();
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function executeRequest<T>(
  method: string,
  path: string,
  options: ApiRequestOptions = {},
  isRetry = false
): Promise<T> {
  const {
    params,
    body,
    idempotencyKey,
    correlationId = createCorrelationId(),
    skipAuth = false,
    skipRefresh = false,
    headers: customHeaders,
    ...restInit
  } = options;

  const headers = new Headers(customHeaders);
  headers.set("Accept", "application/json");
  headers.set("x-correlation-id", correlationId);

  if (idempotencyKey) {
    headers.set("Idempotency-Key", idempotencyKey);
  }

  if (!skipAuth && authHandlers) {
    const token = authHandlers.getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let serializedBody: BodyInit | undefined;
  if (body !== undefined) {
    if (
      body instanceof FormData ||
      body instanceof Blob ||
      body instanceof URLSearchParams ||
      typeof body === "string"
    ) {
      serializedBody = body;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      serializedBody = JSON.stringify(body);
    }
  }

  const response = await fetch(buildUrl(path, params), {
    ...restInit,
    method,
    headers,
    body: serializedBody,
    credentials: "include",
  });

  if (
    response.status === 401 &&
    !isRetry &&
    !skipAuth &&
    !skipRefresh &&
    authHandlers
  ) {
    const nextAccessToken = await refreshAccessToken();
    if (nextAccessToken) {
      return executeRequest<T>(method, path, options, true);
    }
  }

  const parsedBody = await parseResponseBody(response);

  if (!response.ok) {
    const echoedCorrelationId =
      response.headers.get("x-correlation-id") ?? correlationId;
    const payloadObj =
      parsedBody && typeof parsedBody === "object"
        ? (parsedBody as ApiErrorPayload)
        : undefined;

    throw new ApiError({
      status: response.status,
      message: extractErrorMessage(
        parsedBody,
        response.statusText || `Request failed with status ${response.status}`
      ),
      code: payloadObj?.code,
      details: payloadObj?.details ?? parsedBody,
      correlationId: echoedCorrelationId,
    });
  }

  return parsedBody as T;
}

export const apiClient = {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return executeRequest<T>("GET", path, options);
  },
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "body">
  ): Promise<T> {
    return executeRequest<T>("POST", path, { ...options, body });
  },
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "body">
  ): Promise<T> {
    return executeRequest<T>("PATCH", path, { ...options, body });
  },
  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "body">
  ): Promise<T> {
    return executeRequest<T>("PUT", path, { ...options, body });
  },
  delete<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return executeRequest<T>("DELETE", path, options);
  },
};
