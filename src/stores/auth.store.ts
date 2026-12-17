import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { apiClient, configureApiAuth } from "@/lib/api";
import type { AuthSessionResponse, AuthUser, TokenPair } from "@/types/api";

export const AUTH_STORAGE_KEY = "kora-auth-storage";

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  isRefreshing: boolean;
  setSession: (session: AuthSessionResponse) => void;
  setTokens: (tokens: TokenPair) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
  setHydrated: (hydrated: boolean) => void;
  hydrateSession: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isHydrated: false,
      isRefreshing: false,

      setSession: (session) =>
        set({
          user: session.user,
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
        }),

      setTokens: (tokens) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        }),

      setUser: (user) => set({ user }),

      clearSession: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isRefreshing: false,
        }),

      setHydrated: (hydrated) => set({ isHydrated: hydrated }),

      hydrateSession: async () => {
        const { accessToken, refreshToken, isRefreshing } = get();
        if (accessToken) {
          return true;
        }
        if (!refreshToken || isRefreshing) {
          return false;
        }

        set({ isRefreshing: true });
        try {
          const tokens = await apiClient.post<TokenPair>(
            "/auth/refresh",
            { refreshToken },
            { skipAuth: true, skipRefresh: true }
          );
          set({
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            isRefreshing: false,
          });
          return true;
        } catch {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isRefreshing: false,
          });
          return false;
        }
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // Hybrid persistence: keep short-lived accessToken in memory only
      partialize: (state) => ({
        user: state.user,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

export function bindApiAuthStore(): void {
  configureApiAuth({
    getAccessToken: () => useAuthStore.getState().accessToken,
    getRefreshToken: () => useAuthStore.getState().refreshToken,
    onTokenRefreshed: (tokens) => useAuthStore.getState().setTokens(tokens),
    onAuthFailure: () => useAuthStore.getState().clearSession(),
  });
}

bindApiAuthStore();
