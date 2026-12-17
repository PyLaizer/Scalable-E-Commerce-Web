"use client";

import { useQuery } from "@tanstack/react-query";
import type { QueryProductsParams } from "@/types/api";
import { getProduct, listCategories, listProducts } from "./catalog.api";

export const catalogKeys = {
  all: ["catalog"] as const,
  categories: () => [...catalogKeys.all, "categories"] as const,
  products: (params: QueryProductsParams) =>
    [...catalogKeys.all, "products", params] as const,
  product: (idOrSlug: string) =>
    [...catalogKeys.all, "product", idOrSlug] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: listCategories,
    staleTime: 5 * 60_000,
  });
}

export function useProducts(params: QueryProductsParams = {}) {
  return useQuery({
    queryKey: catalogKeys.products(params),
    queryFn: () => listProducts(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useProduct(idOrSlug: string) {
  return useQuery({
    queryKey: catalogKeys.product(idOrSlug),
    queryFn: () => getProduct(idOrSlug),
    enabled: Boolean(idOrSlug),
  });
}
