import { apiClient, type QueryParamValue } from "@/lib/api";
import type {
  Category,
  PaginatedResponse,
  Product,
  QueryProductsParams,
} from "@/types/api";

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isValidObjectId(value: string | undefined | null): boolean {
  return Boolean(value && OBJECT_ID_REGEX.test(value));
}

export function sanitizeProductQueryParams(
  params: QueryProductsParams = {}
): Record<string, QueryParamValue> {
  const clean: Record<string, QueryParamValue> = {};

  if (
    typeof params.page === "number" &&
    Number.isInteger(params.page) &&
    params.page >= 1
  ) {
    clean.page = params.page;
  }
  if (
    typeof params.limit === "number" &&
    Number.isInteger(params.limit) &&
    params.limit >= 1 &&
    params.limit <= 100
  ) {
    clean.limit = params.limit;
  }
  if (params.categoryId && isValidObjectId(params.categoryId)) {
    clean.categoryId = params.categoryId;
  }
  if (
    typeof params.minPriceCents === "number" &&
    Number.isInteger(params.minPriceCents) &&
    params.minPriceCents >= 0
  ) {
    clean.minPriceCents = params.minPriceCents;
  }
  if (
    typeof params.maxPriceCents === "number" &&
    Number.isInteger(params.maxPriceCents) &&
    params.maxPriceCents >= 0
  ) {
    clean.maxPriceCents = params.maxPriceCents;
  }
  if (typeof params.inStock === "boolean") {
    clean.inStock = params.inStock;
  }
  if (params.search && params.search.trim().length > 0) {
    clean.search = params.search.trim().slice(0, 200);
  }
  if (
    params.sort === "newest" ||
    params.sort === "price_asc" ||
    params.sort === "price_desc"
  ) {
    clean.sort = params.sort;
  }

  return clean;
}

export function listCategories(): Promise<Category[]> {
  return apiClient.get<Category[]>("/categories", {
    skipAuth: true,
    skipRefresh: true,
  });
}

export function getCategory(idOrSlug: string): Promise<Category> {
  return apiClient.get<Category>(
    `/categories/${encodeURIComponent(idOrSlug)}`,
    { skipAuth: true, skipRefresh: true }
  );
}

export function listProducts(
  params: QueryProductsParams = {}
): Promise<PaginatedResponse<Product>> {
  return apiClient.get<PaginatedResponse<Product>>("/products", {
    params: sanitizeProductQueryParams(params),
    skipAuth: true,
    skipRefresh: true,
  });
}

export function getProduct(idOrSlug: string): Promise<Product> {
  return apiClient.get<Product>(`/products/${encodeURIComponent(idOrSlug)}`, {
    skipAuth: true,
    skipRefresh: true,
  });
}
