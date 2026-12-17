import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

describe("HomePage (KŌRA Storefront Shell)", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/categories")) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          items: [],
          meta: { page: 1, limit: 8, totalItems: 0, totalPages: 1 },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the editorial hero, wordmark, value strip, and catalog sections", () => {
    renderWithQuery(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /form reduced to essence\./i })
    ).toBeInTheDocument();
    expect(screen.getAllByText("KŌRA").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/curated objects/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /curated categories/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /featured objects/i })
    ).toBeInTheDocument();
  });

  it("toggles the interactive object specification sheet on the hero caption", async () => {
    const user = userEvent.setup();
    renderWithQuery(<HomePage />);

    const captionButton = screen.getByRole("button", {
      name: /fig\. 01 — monolith lamp — \$420/i,
    });
    expect(screen.queryByText(/object specification/i)).not.toBeInTheDocument();

    await user.click(captionButton);
    expect(screen.getByText(/object specification/i)).toBeInTheDocument();
    expect(screen.getByText(/340 × 180 mm/i)).toBeInTheDocument();
  });
});
