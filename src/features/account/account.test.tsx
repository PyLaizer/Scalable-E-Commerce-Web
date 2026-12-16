import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores";
import { AddressesPanel } from "./addresses-panel";
import { ProfilePanel } from "./profile-panel";

const replaceMock = vi.fn();
const pushMock = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: pushMock }),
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

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("Stage 2 Account Panels", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    replaceMock.mockReset();
    pushMock.mockReset();
    mockSearchParams = new URLSearchParams();
    useAuthStore.getState().setSession({
      accessToken: "active-token",
      refreshToken: "refresh-token",
      user: {
        id: "u1",
        email: "elena@kora-atelier.com",
        firstName: "Elena",
        lastName: "Vance",
        role: "CUSTOMER",
        createdAt: "2026-01-15T00:00:00Z",
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  it("ProfilePanel reveals UNSAVED CHANGES badge when edited and saves via PATCH /users/me", async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          id: "u1",
          email: "elena@kora-atelier.com",
          firstName: "Elena",
          lastName: "Vance",
          role: "CUSTOMER",
        })
      )
      .mockResolvedValueOnce(
        jsonResponse({
          id: "u1",
          email: "elena@kora-atelier.com",
          firstName: "Clara",
          lastName: "Vance",
          role: "CUSTOMER",
        })
      );

    renderWithQuery(<ProfilePanel />);

    const firstNameInput = await screen.findByLabelText(/first name/i);
    await waitFor(() => expect(firstNameInput).toHaveValue("Elena"));

    await user.clear(firstNameInput);
    await user.type(firstNameInput, "Clara");

    expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().user?.firstName).toBe("Clara");
    });
    expect(screen.queryByText("VERIFIED")).not.toBeInTheDocument();
    expect(screen.getByText("PRIMARY")).toBeInTheDocument();
  });

  it("ProfilePanel displays Account Created welcome banner when welcome=1 is present", async () => {
    mockSearchParams = new URLSearchParams("welcome=1");
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        id: "u1",
        email: "elena@kora-atelier.com",
        emailVerified: false,
        firstName: "Elena",
        lastName: "Vance",
        role: "CUSTOMER",
      })
    );

    renderWithQuery(<ProfilePanel />);

    expect(
      await screen.findByText(/account created successfully/i)
    ).toBeInTheDocument();
    expect(await screen.findByText("UNVERIFIED")).toBeInTheDocument();
  });

  it("ProfilePanel triggers resend verification and displays 429 cooldown countdown", async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          id: "u1",
          email: "elena@kora-atelier.com",
          emailVerified: false,
          emailVerifiedAt: null,
          firstName: "Elena",
          lastName: "Vance",
          role: "CUSTOMER",
        })
      )
      .mockResolvedValueOnce(
        jsonResponse(
          {
            statusCode: 429,
            message: "Please wait before requesting another email",
            retryAfterSeconds: 45,
          },
          429
        )
      );

    renderWithQuery(<ProfilePanel />);

    const resendBtn = await screen.findByRole("button", {
      name: /resend verification email/i,
    });
    await user.click(resendBtn);

    expect(
      await screen.findByRole("button", { name: /resend in 45s/i })
    ).toBeDisabled();
  });

  it("ProfilePanel updates password via PATCH /users/me/password and signs out", async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          id: "u1",
          email: "elena@kora-atelier.com",
          firstName: "Elena",
          lastName: "Vance",
          role: "CUSTOMER",
        })
      )
      .mockResolvedValueOnce(
        jsonResponse({ message: "Password updated successfully" })
      );

    renderWithQuery(<ProfilePanel />);

    await user.type(
      await screen.findByLabelText(/^current password$/i),
      "OldP@ssword123"
    );
    await user.type(
      screen.getByLabelText(/^new password$/i),
      "NewStrongP@ss456"
    );
    await user.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().user).toBeNull();
    });
    expect(pushMock).toHaveBeenCalledWith("/login");
  });

  it("ProfilePanel revokes all sessions via POST /auth/logout-all after inline confirmation", async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          id: "u1",
          email: "elena@kora-atelier.com",
          firstName: "Elena",
          lastName: "Vance",
          role: "CUSTOMER",
        })
      )
      .mockResolvedValueOnce(
        jsonResponse({ message: "All sessions revoked successfully" })
      );

    renderWithQuery(<ProfilePanel />);

    await user.click(
      await screen.findByRole("button", { name: /sign out all devices/i })
    );
    await user.click(
      await screen.findByRole("button", { name: /confirm sign out all/i })
    );

    await waitFor(() => {
      expect(useAuthStore.getState().user).toBeNull();
    });
    expect(pushMock).toHaveBeenCalledWith("/login");
  });

  it("AddressesPanel renders saved addresses and handles inline delete confirmation", async () => {
    const user = userEvent.setup();
    const initialAddresses = [
      {
        id: "addr-1",
        userId: "u1",
        label: "Home",
        fullName: "Elena Vance",
        line1: "412 Mercer Street",
        line2: "Suite 4B",
        city: "New York",
        state: "NY",
        postalCode: "10013",
        country: "US",
        isDefault: true,
      },
    ];

    fetchMock
      .mockResolvedValueOnce(jsonResponse(initialAddresses))
      .mockResolvedValueOnce(
        jsonResponse({ message: "Shipping address deleted successfully" })
      )
      .mockResolvedValueOnce(jsonResponse([]));

    renderWithQuery(<AddressesPanel />);

    expect(await screen.findByText("Elena Vance")).toBeInTheDocument();
    expect(screen.getByText("DEFAULT")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /remove/i }));
    const confirmBtn = await screen.findByRole("button", {
      name: /confirm remove\?/i,
    });
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/no saved destinations yet\./i)
      ).toBeInTheDocument();
    });
  });
});
