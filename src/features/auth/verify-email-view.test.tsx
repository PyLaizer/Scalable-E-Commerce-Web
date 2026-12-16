import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores";
import { VerifyEmailView } from "./verify-email-view";

let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

describe("VerifyEmailView", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    mockSearchParams = new URLSearchParams();
    useAuthStore.getState().clearSession();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows an error state when token query parameter is missing", () => {
    renderWithQuery(<VerifyEmailView />);

    expect(screen.getByText(/link invalid or expired\./i)).toBeInTheDocument();
    expect(screen.getByText(/missing verification token/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("verifies token via POST /auth/verify-email and updates logged-in user state", async () => {
    mockSearchParams = new URLSearchParams("token=valid-raw-token");
    useAuthStore.getState().setSession({
      accessToken: "jwt-token",
      refreshToken: "refresh-token",
      user: {
        id: "u1",
        email: "elena@kora.test",
        firstName: "Elena",
        lastName: "Vance",
        emailVerified: false,
        emailVerifiedAt: null,
        role: "CUSTOMER",
      },
    });

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          message: "Email verified successfully",
          emailVerified: true,
          emailVerifiedAt: "2026-12-16T12:00:00.000Z",
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    renderWithQuery(<VerifyEmailView />);

    expect(
      await screen.findByRole("heading", { name: /email verified\./i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(useAuthStore.getState().user?.emailVerified).toBe(true);
      expect(useAuthStore.getState().user?.emailVerifiedAt).toBe(
        "2026-12-16T12:00:00.000Z"
      );
    });
  });

  it("shows expired token error state when backend returns 400", async () => {
    mockSearchParams = new URLSearchParams("token=expired-token");
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ message: "Invalid or expired verification token" }),
        { status: 400, headers: { "content-type": "application/json" } }
      )
    );

    renderWithQuery(<VerifyEmailView />);

    expect(
      await screen.findByRole("heading", { name: /link invalid or expired\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/invalid or expired verification token/i)
    ).toBeInTheDocument();
  });
});
