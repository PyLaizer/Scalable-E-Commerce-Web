import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { evaluatePasswordStrength } from "./schemas";
import { sanitizeRedirectPath } from "./use-auth";

const replaceMock = vi.fn();
const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: pushMock }),
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

describe("Stage 2 Auth utilities & forms", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    replaceMock.mockReset();
    pushMock.mockReset();
    useAuthStore.getState().clearSession();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("evaluates password strength progressively", () => {
    expect(evaluatePasswordStrength("").score).toBe(0);
    expect(evaluatePasswordStrength("abc").tone).toBe("destructive");
    expect(evaluatePasswordStrength("MediumPass1").tone).toBe("warning");
    expect(evaluatePasswordStrength("Kora-Atelier#2026")).toMatchObject({
      score: 4,
      tone: "success",
    });
  });

  it("sanitizes redirect paths to prevent open redirects", () => {
    expect(sanitizeRedirectPath("/account/addresses")).toBe(
      "/account/addresses"
    );
    expect(sanitizeRedirectPath("https://evil.com")).toBe("/account");
    expect(sanitizeRedirectPath("//evil.com")).toBe("/account");
    expect(sanitizeRedirectPath(null)).toBe("/account");
  });

  it("validates LoginForm inputs and submits credentials on success", async () => {
    const user = userEvent.setup();
    renderWithQuery(<LoginForm />);

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(
      await screen.findByText(/enter a valid email address/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          accessToken: "jwt-access",
          refreshToken: "jwt-refresh",
          user: {
            id: "u1",
            email: "elena@kora.test",
            firstName: "Elena",
            lastName: "Vance",
            role: "CUSTOMER",
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    await user.type(screen.getByLabelText(/email address/i), "elena@kora.test");
    await user.type(screen.getByLabelText(/^password$/i), "KoraPass#2026");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().accessToken).toBe("jwt-access");
    });
    expect(replaceMock).toHaveBeenCalledWith("/account");
  });

  it("updates live password strength meter on RegisterForm and registers user", async () => {
    const user = userEvent.setup();
    renderWithQuery(<RegisterForm />);

    const passwordInput = screen.getByLabelText(/^password$/i);
    await user.type(passwordInput, "Kora-Atelier#2026");
    expect(screen.getByTestId("password-strength-label")).toHaveTextContent(
      /strong/i
    );

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          accessToken: "reg-access",
          refreshToken: "reg-refresh",
          user: {
            id: "u2",
            email: "new@kora.test",
            firstName: "Elena",
            lastName: "Vance",
            role: "CUSTOMER",
          },
        }),
        { status: 201, headers: { "content-type": "application/json" } }
      )
    );

    await user.type(screen.getByLabelText(/first name/i), "Elena");
    await user.type(screen.getByLabelText(/last name/i), "Vance");
    await user.type(screen.getByLabelText(/email address/i), "new@kora.test");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().user?.email).toBe("new@kora.test");
    });
    expect(replaceMock).toHaveBeenCalledWith("/account?welcome=1");
  });
});
