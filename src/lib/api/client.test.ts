import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  apiClient,
  configureApiAuth,
  createIdempotencyKey,
  resetApiAuthState,
} from "./index";

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
  });
}

describe("apiClient", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    resetApiAuthState();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetApiAuthState();
  });

  it("attaches x-correlation-id, Authorization, Idempotency-Key, and query params", async () => {
    configureApiAuth({
      getAccessToken: () => "token-abc",
      getRefreshToken: () => "refresh-xyz",
      onTokenRefreshed: vi.fn(),
      onAuthFailure: vi.fn(),
    });

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }));
    const idempotencyKey = createIdempotencyKey();

    const result = await apiClient.post<{ ok: boolean }>(
      "/orders",
      { addressId: "addr-1" },
      {
        params: { expand: "items", empty: "", skip: undefined },
        idempotencyKey,
      }
    );

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3000/api/v1/orders?expand=items");
    expect(init?.method).toBe("POST");
    expect(init?.credentials).toBe("include");

    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBe("Bearer token-abc");
    expect(headers.get("Idempotency-Key")).toBe(idempotencyKey);
    expect(headers.get("x-correlation-id")).toBeTruthy();
  });

  it("throws normalized ApiError with joined validation messages and echoed correlation ID", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: ["email must be valid", "password is too short"] },
        400,
        { "x-correlation-id": "corr-from-gateway" }
      )
    );

    await expect(
      apiClient.post("/auth/register", { email: "bad" }, { skipAuth: true })
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      message: "email must be valid, password is too short",
      correlationId: "corr-from-gateway",
    });
  });

  it("deduplicates concurrent 401 token refreshes (single-flight) and replays requests", async () => {
    let currentAccessToken = "expired-token";
    const onTokenRefreshed = vi.fn((session) => {
      currentAccessToken = session.accessToken;
    });
    const onAuthFailure = vi.fn();

    configureApiAuth({
      getAccessToken: () => currentAccessToken,
      getRefreshToken: () => "valid-refresh-token",
      onTokenRefreshed,
      onAuthFailure,
    });

    let refreshCallCount = 0;
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      const headers = new Headers(init?.headers);

      if (url.endsWith("/auth/refresh")) {
        refreshCallCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 15));
        return jsonResponse({
          accessToken: "fresh-token",
          refreshToken: "fresh-refresh-token",
          user: { id: "u1", email: "user@kora.test", role: "CUSTOMER" },
        });
      }

      if (headers.get("Authorization") === "Bearer expired-token") {
        return jsonResponse({ message: "Token expired" }, 401);
      }

      return jsonResponse({ endpoint: url, ok: true });
    });

    const [profile, orders] = await Promise.all([
      apiClient.get<{ endpoint: string; ok: boolean }>("/users/me"),
      apiClient.get<{ endpoint: string; ok: boolean }>("/orders"),
    ]);

    expect(refreshCallCount).toBe(1);
    expect(onTokenRefreshed).toHaveBeenCalledTimes(1);
    expect(onAuthFailure).not.toHaveBeenCalled();
    expect(profile.ok).toBe(true);
    expect(orders.ok).toBe(true);
  });

  it("calls onAuthFailure and throws 401 ApiError when token refresh fails", async () => {
    const onAuthFailure = vi.fn();
    configureApiAuth({
      getAccessToken: () => "expired-token",
      getRefreshToken: () => "revoked-refresh-token",
      onTokenRefreshed: vi.fn(),
      onAuthFailure,
    });

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: "Unauthorized" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({ message: "Invalid refresh token" }, 401)
      );

    await expect(apiClient.get("/users/me")).rejects.toBeInstanceOf(ApiError);
    expect(onAuthFailure).toHaveBeenCalledTimes(1);
  });
});
