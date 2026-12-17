import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore, useUiStore } from "@/stores";
import { Navbar } from "./navbar";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe("Navbar", () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
    useUiStore.getState().closeAllOverlays();
  });

  it("shows Sign In and Create Account in account menu for guests", async () => {
    const user = userEvent.setup();
    render(<Navbar cartItemCount={2} />);

    await user.click(screen.getByRole("button", { name: /account menu/i }));

    expect(
      screen.getByRole("menuitem", { name: /sign in/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /create account/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: /admin console/i })
    ).not.toBeInTheDocument();
  });

  it("hides Admin Console for CUSTOMER users", async () => {
    const user = userEvent.setup();
    useAuthStore.getState().setSession({
      accessToken: "token",
      refreshToken: "refresh",
      user: {
        id: "u1",
        email: "customer@kora.test",
        firstName: "Elena",
        lastName: "Vance",
        role: "CUSTOMER",
      },
    });

    render(<Navbar />);
    await user.click(screen.getByRole("button", { name: /account menu/i }));

    expect(screen.getByText("customer@kora.test")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /profile/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: /admin console/i })
    ).not.toBeInTheDocument();
  });

  it("shows Admin Console with STAFF badge for ADMIN users", async () => {
    const user = userEvent.setup();
    useAuthStore.getState().setSession({
      accessToken: "token",
      refreshToken: "refresh",
      user: {
        id: "u2",
        email: "elena@kora-atelier.com",
        firstName: "Elena",
        lastName: "Vance",
        role: "ADMIN",
      },
    });

    render(<Navbar />);
    await user.click(screen.getByRole("button", { name: /account menu/i }));

    expect(
      screen.getByRole("menuitem", { name: /admin console/i })
    ).toBeInTheDocument();
    expect(screen.getByText("STAFF")).toBeInTheDocument();
  });

  it("opens the interactive search overlay when Search button is clicked", async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole("button", { name: /search catalog/i }));

    expect(
      screen.getByRole("dialog", { name: /search catalog/i })
    ).toBeInTheDocument();
  });
});
