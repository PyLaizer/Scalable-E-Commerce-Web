import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores";
import { RequireAdmin, RequireAuth, RequireGuest } from "./route-guards";

const replaceMock = vi.fn();
let mockPathname = "/account";
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

describe("Route Guards", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    mockPathname = "/account";
    mockSearchParams = new URLSearchParams();
    useAuthStore.getState().clearSession();
    useAuthStore.setState({ isHydrated: true, isRefreshing: false });
  });

  it("RequireAuth redirects unauthenticated visitors to /login?next=...", async () => {
    render(
      <RequireAuth>
        <div>Protected Account</div>
      </RequireAuth>
    );

    expect(screen.queryByText("Protected Account")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/login?next=%2Faccount");
    });
  });

  it("RequireAuth renders children for authenticated users", () => {
    useAuthStore.getState().setSession({
      accessToken: "token",
      refreshToken: "refresh",
      user: {
        id: "u1",
        email: "user@kora.test",
        firstName: "Jane",
        lastName: "Doe",
        role: "CUSTOMER",
      },
    });

    render(
      <RequireAuth>
        <div>Protected Account</div>
      </RequireAuth>
    );

    expect(screen.getByText("Protected Account")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("RequireGuest redirects authenticated users to next path", async () => {
    mockSearchParams = new URLSearchParams("next=/account/addresses");
    useAuthStore.getState().setSession({
      accessToken: "token",
      refreshToken: "refresh",
      user: {
        id: "u1",
        email: "user@kora.test",
        firstName: "Jane",
        lastName: "Doe",
        role: "CUSTOMER",
      },
    });

    render(
      <RequireGuest>
        <div>Login Screen</div>
      </RequireGuest>
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/account/addresses");
    });
  });

  it("RequireAdmin blocks CUSTOMER users and allows ADMIN users", async () => {
    mockPathname = "/admin";
    useAuthStore.getState().setSession({
      accessToken: "token",
      refreshToken: "refresh",
      user: {
        id: "u1",
        email: "user@kora.test",
        firstName: "Jane",
        lastName: "Doe",
        role: "CUSTOMER",
      },
    });

    const { rerender } = render(
      <RequireAdmin>
        <div>Admin Console</div>
      </RequireAdmin>
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/");
    });

    replaceMock.mockReset();
    useAuthStore.getState().setSession({
      accessToken: "admin-token",
      refreshToken: "admin-refresh",
      user: {
        id: "u2",
        email: "admin@kora.test",
        firstName: "Admin",
        lastName: "User",
        role: "ADMIN",
      },
    });

    rerender(
      <RequireAdmin>
        <div>Admin Console</div>
      </RequireAdmin>
    );

    expect(screen.getByText("Admin Console")).toBeInTheDocument();
  });
});
