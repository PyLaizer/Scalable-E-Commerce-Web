import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatPriceCents, getStockStatus } from "@/lib/format";
import type { Category, Product } from "@/types/api";
import { sanitizeProductQueryParams } from "./catalog.api";
import { CatalogView } from "./catalog-view";
import { ProductDetailView } from "./product-detail-view";

const replaceMock = vi.fn();
const pushMock = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: pushMock }),
  useSearchParams: () => mockSearchParams,
}));

const SAMPLE_CATEGORY: Category = {
  id: "65f1a2b3c4d5e6f7a8b9c0d1",
  name: "Lighting",
  slug: "lighting",
  description: "Architectural task lamps and wall sconces.",
  parentId: null,
  isActive: true,
  createdAt: "2026-12-16T12:00:00.000Z",
  updatedAt: "2026-12-16T12:00:00.000Z",
};

const SAMPLE_PRODUCT: Product = {
  id: "65f1a2b3c4d5e6f7a8b9c0d2",
  sku: "SKU-MN-01",
  name: "Monolith Table Lamp",
  slug: "monolith-table-lamp",
  description: "Brushed aluminum table lamp anchored on raw travertine.",
  priceCents: 42000,
  currency: "USD",
  categoryId: SAMPLE_CATEGORY.id,
  attributes: {
    color: "Brushed Aluminum",
    dimmable: true,
    weightKg: 2.4,
  },
  images: [
    {
      key: "products/65f1a2b3c4d5e6f7a8b9c0d2/front.jpg",
      url: "http://localhost:9000/product-images/front.jpg",
      alt: "Monolith Table Lamp primary view",
      isPrimary: true,
    },
  ],
  stockQuantity: 10,
  reservedQuantity: 2,
  availableQuantity: 8,
  isActive: true,
  createdAt: "2026-12-16T12:00:00.000Z",
  updatedAt: "2026-12-16T12:00:00.000Z",
};

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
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

describe("Stage 3 Catalog utilities & views", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    replaceMock.mockReset();
    pushMock.mockReset();
    mockSearchParams = new URLSearchParams();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("formats priceCents and computes stock status accurately", () => {
    expect(formatPriceCents(34999, "USD")).toBe("$349.99");
    expect(formatPriceCents(42000, "USD")).toBe("$420.00");
    expect(getStockStatus(0)).toMatchObject({
      label: "OUT OF STOCK",
      inStock: false,
    });
    expect(getStockStatus(3)).toMatchObject({
      label: "LOW STOCK",
      inStock: true,
    });
    expect(getStockStatus(20)).toMatchObject({
      label: "IN STOCK",
      inStock: true,
    });
  });

  it("sanitizes product query params strictly against backend validation rules", () => {
    expect(
      sanitizeProductQueryParams({
        page: 2,
        limit: 12,
        categoryId: "not-an-object-id",
        minPriceCents: 10000,
        maxPriceCents: 50000,
        inStock: true,
        search: "  lamp  ",
        sort: "price_asc",
      })
    ).toEqual({
      page: 2,
      limit: 12,
      minPriceCents: 10000,
      maxPriceCents: 50000,
      inStock: true,
      search: "lamp",
      sort: "price_asc",
    });

    expect(
      sanitizeProductQueryParams({ categoryId: SAMPLE_CATEGORY.id })
    ).toEqual({ categoryId: SAMPLE_CATEGORY.id });
  });

  it("CatalogView renders products from API and updates URL when toggling In Stock Only", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/categories")) {
        return jsonResponse([SAMPLE_CATEGORY]);
      }
      return jsonResponse({
        items: [SAMPLE_PRODUCT],
        meta: {
          page: 1,
          limit: 12,
          totalItems: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      });
    });

    renderWithQuery(<CatalogView />);

    expect(await screen.findByText("Monolith Table Lamp")).toBeInTheDocument();
    expect(screen.getByText("$420.00")).toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: /in stock only/i }));
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith(
        "/products?inStock=true&page=1",
        { scroll: false }
      );
    });
  });

  it("ProductDetailView renders primary image, placeholder gallery slots, dynamic attributes, and quantity stepper", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/categories")) {
        return jsonResponse([SAMPLE_CATEGORY]);
      }
      if (url.includes(`/products/${SAMPLE_PRODUCT.slug}`)) {
        return jsonResponse(SAMPLE_PRODUCT);
      }
      return jsonResponse({
        items: [SAMPLE_PRODUCT],
        meta: { page: 1, limit: 5, totalItems: 1, totalPages: 1 },
      });
    });

    renderWithQuery(<ProductDetailView slug={SAMPLE_PRODUCT.slug} />);

    expect(
      await screen.findByRole("heading", { name: /monolith table lamp/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/in stock · 8 available/i)).toBeInTheDocument();
    expect(screen.getByText("BRUSHED ALUMINUM")).toBeInTheDocument();
    expect(screen.getByText("YES")).toBeInTheDocument();

    // Switch to architectural placeholder slot 02 / DETAIL
    await user.click(
      screen.getByRole("button", { name: /view 02 \/ detail/i })
    );
    expect(
      screen.getAllByText(/view 02 \/ detail/i).length
    ).toBeGreaterThanOrEqual(1);

    // Step quantity up to 2 and verify dynamic Add to Bag total
    await user.click(
      screen.getByRole("button", { name: /increase quantity/i })
    );
    expect(screen.getByTestId("pdp-quantity")).toHaveTextContent("2");
    expect(
      screen.getByRole("button", { name: /add to bag — \$840\.00/i })
    ).toBeInTheDocument();
  });
});
