import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_STORAGE_KEY, bindApiAuthStore, useAuthStore } from "./auth.store";
import type { AuthSessionResponse } from "@/types/api";

const sampleSession: AuthSessionResponse = {
  accessToken: "secret-access-token",
  refreshToken: "persisted-refresh-token",
  user: {
    id: "user-1",
    email: "atelier@kora.test",
    firstName: "Amina",
    lastName: "Kora",
    role: "ADMIN",
  },
};

describe("useAuthStore (hybrid token persistence)", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    localStorage.clear();
    useAuthStore.getState().clearSession();
    bindApiAuthStore();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps accessToken in memory and persists only user + refreshToken to localStorage", () => {
    useAuthStore.getState().setSession(sampleSession);

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe("secret-access-token");
    expect(state.refreshToken).toBe("persisted-refresh-token");
    expect(state.user?.email).toBe("atelier@kora.test");

    const rawStored = localStorage.getItem(AUTH_STORAGE_KEY);
    expect(rawStored).toBeTruthy();

    const parsed = JSON.parse(rawStored as string) as {
      state: Record<string, unknown>;
    };
    expect(parsed.state.refreshToken).toBe("persisted-refresh-token");
    expect(parsed.state.user).toEqual(sampleSession.user);
    expect(parsed.state).not.toHaveProperty("accessToken");
  });

  it("silently refreshes accessToken on hydrateSession when refreshToken exists", async () => {
    useAuthStore.setState({
      user: sampleSession.user,
      refreshToken: "persisted-refresh-token",
      accessToken: null,
    });

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          accessToken: "restored-access-token",
          refreshToken: "rotated-refresh-token",
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    const restored = await useAuthStore.getState().hydrateSession();
    expect(restored).toBe(true);
    expect(useAuthStore.getState().accessToken).toBe("restored-access-token");
    expect(useAuthStore.getState().refreshToken).toBe("rotated-refresh-token");
    expect(useAuthStore.getState().user).toEqual(sampleSession.user);
  });

  it("clears session when hydrateSession refresh fails", async () => {
    useAuthStore.setState({
      user: sampleSession.user,
      refreshToken: "expired-refresh-token",
      accessToken: null,
    });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: "Invalid refresh token" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })
    );

    const restored = await useAuthStore.getState().hydrateSession();
    expect(restored).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().refreshToken).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });
});
