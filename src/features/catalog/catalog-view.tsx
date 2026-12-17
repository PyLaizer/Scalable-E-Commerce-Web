"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPriceCents } from "@/lib/format";
import type { ProductSortOption, QueryProductsParams } from "@/types/api";
import { isValidObjectId } from "./catalog.api";
import { ProductCard } from "./product-card";
import { useCategories, useProducts } from "./use-catalog";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];
const PAGE_LIMIT = 12;

function parseSort(value: string | null): ProductSortOption {
  if (value === "price_asc" || value === "price_desc" || value === "newest") {
    return value;
  }
  return "newest";
}

function parsePositiveInt(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

export function CatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: categories = [] } = useCategories();

  // Read URL params
  const urlCategoryId = searchParams.get("categoryId");
  const urlCategorySlug = searchParams.get("category");
  const urlSearch = searchParams.get("search") ?? "";
  const urlMinPriceCents = parsePositiveInt(searchParams.get("minPriceCents"));
  const urlMaxPriceCents = parsePositiveInt(searchParams.get("maxPriceCents"));
  const urlInStock = searchParams.get("inStock") === "true";
  const urlSort = parseSort(searchParams.get("sort"));
  const urlPage = Math.max(1, parsePositiveInt(searchParams.get("page")) ?? 1);

  // Resolve category slug (e.g. from navbar links) to MongoDB ObjectId
  const activeCategory = useMemo(() => {
    if (urlCategoryId && isValidObjectId(urlCategoryId)) {
      return categories.find((c) => c.id === urlCategoryId) ?? null;
    }
    if (urlCategorySlug) {
      return (
        categories.find(
          (c) => c.slug.toLowerCase() === urlCategorySlug.toLowerCase()
        ) ?? null
      );
    }
    return null;
  }, [categories, urlCategoryId, urlCategorySlug]);

  const resolvedCategoryId =
    activeCategory?.id ??
    (urlCategoryId && isValidObjectId(urlCategoryId)
      ? urlCategoryId
      : undefined);

  // Draft inputs (null falls back to live URL value, eliminating useEffect sync)
  const [searchDraft, setSearchDraft] = useState<string | null>(null);
  const [minDollarsDraft, setMinDollarsDraft] = useState<string | null>(null);
  const [maxDollarsDraft, setMaxDollarsDraft] = useState<string | null>(null);

  const searchInput = searchDraft ?? urlSearch;
  const minDollarsInput =
    minDollarsDraft ??
    (urlMinPriceCents !== undefined
      ? String(Math.floor(urlMinPriceCents / 100))
      : "");
  const maxDollarsInput =
    maxDollarsDraft ??
    (urlMaxPriceCents !== undefined
      ? String(Math.floor(urlMaxPriceCents / 100))
      : "");

  const queryParams: QueryProductsParams = useMemo(
    () => ({
      page: urlPage,
      limit: PAGE_LIMIT,
      categoryId: resolvedCategoryId,
      minPriceCents: urlMinPriceCents,
      maxPriceCents: urlMaxPriceCents,
      inStock: urlInStock ? true : undefined,
      search: urlSearch.trim() || undefined,
      sort: urlSort,
    }),
    [
      urlPage,
      resolvedCategoryId,
      urlMinPriceCents,
      urlMaxPriceCents,
      urlInStock,
      urlSearch,
      urlSort,
    ]
  );

  const {
    data: productsData,
    isLoading,
    isFetching,
  } = useProducts(queryParams);
  const products = productsData?.items ?? [];
  const meta = productsData?.meta;

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categories]);

  const updateUrlParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    // Clear legacy slug param whenever categoryId is explicitly updated
    if ("categoryId" in updates) {
      next.delete("category");
    }
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    const qs = next.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setSearchDraft(null);
    updateUrlParams({
      search: trimmed || null,
      page: "1",
    });
  };

  const handleApplyPriceRange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const minVal = minDollarsInput.trim()
      ? Math.max(0, Math.round(Number.parseFloat(minDollarsInput) * 100))
      : null;
    const maxVal = maxDollarsInput.trim()
      ? Math.max(0, Math.round(Number.parseFloat(maxDollarsInput) * 100))
      : null;

    setMinDollarsDraft(null);
    setMaxDollarsDraft(null);
    updateUrlParams({
      minPriceCents:
        minVal !== null && Number.isFinite(minVal) ? String(minVal) : null,
      maxPriceCents:
        maxVal !== null && Number.isFinite(maxVal) ? String(maxVal) : null,
      page: "1",
    });
  };

  const handleClearAllFilters = () => {
    setSearchDraft(null);
    setMinDollarsDraft(null);
    setMaxDollarsDraft(null);
    router.replace("/products", { scroll: false });
  };

  // Active filter chips
  const activeChips: { key: string; label: string; onRemove: () => void }[] =
    [];

  if (activeCategory) {
    activeChips.push({
      key: "category",
      label: `CATEGORY: ${activeCategory.name.toUpperCase()}`,
      onRemove: () => updateUrlParams({ categoryId: null, page: "1" }),
    });
  }
  if (urlSearch.trim()) {
    activeChips.push({
      key: "search",
      label: `SEARCH: ${urlSearch.trim().toUpperCase()}`,
      onRemove: () => {
        setSearchDraft(null);
        updateUrlParams({ search: null, page: "1" });
      },
    });
  }
  if (urlInStock) {
    activeChips.push({
      key: "inStock",
      label: "IN STOCK ONLY",
      onRemove: () => updateUrlParams({ inStock: null, page: "1" }),
    });
  }
  if (urlMinPriceCents !== undefined || urlMaxPriceCents !== undefined) {
    const minStr =
      urlMinPriceCents !== undefined
        ? formatPriceCents(urlMinPriceCents)
        : "$0.00";
    const maxStr =
      urlMaxPriceCents !== undefined
        ? formatPriceCents(urlMaxPriceCents)
        : "MAX";
    activeChips.push({
      key: "price",
      label: `${minStr} – ${maxStr}`,
      onRemove: () => {
        setMinDollarsDraft(null);
        setMaxDollarsDraft(null);
        updateUrlParams({
          minPriceCents: null,
          maxPriceCents: null,
          page: "1",
        });
      },
    });
  }

  const totalItems = meta?.totalItems ?? products.length;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const currentPage = Math.min(urlPage, totalPages);

  return (
    <StorefrontShell>
      {/* 1. Catalog Header Band */}
      <section className="border-border bg-background w-full border-b">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-8 sm:px-8 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
              CATALOG /{" "}
              {activeCategory
                ? activeCategory.name.toUpperCase()
                : "ALL OBJECTS"}
            </span>
            <div className="flex flex-wrap items-baseline gap-4">
              <h1 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
                Collection Index
              </h1>
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
                {totalItems} {totalItems === 1 ? "OBJECT" : "OBJECTS"}
              </span>
            </div>
          </div>

          {/* Inline Search + Sort Dropdown */}
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex w-full items-center sm:w-64"
            >
              <Search
                aria-hidden="true"
                className="text-muted-foreground pointer-events-none absolute left-3 h-4 w-4 stroke-[1.5]"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Filter by name or SKU..."
                aria-label="Filter by name or SKU"
                className="border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary h-10 w-full rounded-sm border pr-3 pl-9 text-sm focus:ring-1 focus:outline-none"
              />
            </form>

            <select
              aria-label="Sort products"
              value={urlSort}
              onChange={(e) =>
                updateUrlParams({
                  sort: e.target.value,
                  page: "1",
                })
              }
              className="border-input bg-background text-foreground focus:border-primary focus:ring-primary h-10 cursor-pointer rounded-sm border px-3 text-sm focus:ring-1 focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* 2. Active Filter Bar */}
      <AnimatePresence>
        {activeChips.length > 0 ? (
          <motion.section
            key="active-filters"
            aria-label="Active filters"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: KORA_EASE }}
            className="border-border bg-card/60 w-full overflow-hidden border-b"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3 sm:px-8">
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="border-border bg-background text-foreground hover:border-primary inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] tracking-[0.06em] uppercase tabular-nums transition-colors duration-150"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3 stroke-[1.5]" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-muted-foreground hover:text-primary cursor-pointer font-mono text-[11px] tracking-[0.08em] uppercase underline underline-offset-4 transition-colors"
              >
                Clear All
              </button>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* 3. 12-Column Architectural Split Body */}
      <div className="border-border w-full flex-1 border-b">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          {/* Left Sticky Filter Rail (3 columns) */}
          <aside className="border-border flex flex-col gap-8 border-b p-6 sm:p-8 lg:col-span-3 lg:border-r lg:border-b-0">
            {/* Section A: Category */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal
                  aria-hidden="true"
                  className="text-muted-foreground h-3.5 w-3.5 stroke-[1.5]"
                />
                <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                  CATEGORY
                </span>
              </div>

              <nav aria-label="Category filter" className="flex flex-col">
                <button
                  type="button"
                  onClick={() =>
                    updateUrlParams({ categoryId: null, page: "1" })
                  }
                  aria-current={!resolvedCategoryId ? "true" : undefined}
                  className={`relative cursor-pointer py-2 pl-4 text-left text-[13px] transition-colors duration-150 ${
                    !resolvedCategoryId
                      ? "text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {!resolvedCategoryId ? (
                    <motion.span
                      layoutId="kora-catalog-cat"
                      transition={{ duration: 0.18, ease: KORA_EASE }}
                      className="bg-primary absolute top-0 bottom-0 left-0 w-[2px]"
                    />
                  ) : null}
                  All Categories
                </button>

                {categories.map((cat) => {
                  const isSelected = resolvedCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        updateUrlParams({ categoryId: cat.id, page: "1" })
                      }
                      aria-current={isSelected ? "true" : undefined}
                      className={`relative cursor-pointer py-2 pl-4 text-left text-[13px] transition-colors duration-150 ${
                        isSelected
                          ? "text-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="kora-catalog-cat"
                          transition={{ duration: 0.18, ease: KORA_EASE }}
                          className="bg-primary absolute top-0 bottom-0 left-0 w-[2px]"
                        />
                      ) : null}
                      {cat.name}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Section B: Price Range */}
            <form
              onSubmit={handleApplyPriceRange}
              className="border-border flex flex-col gap-4 border-t pt-6"
            >
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                PRICE RANGE
              </span>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                    MIN ($)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={minDollarsInput}
                    onChange={(e) => setMinDollarsDraft(e.target.value)}
                    placeholder="0"
                    className="border-input bg-background text-foreground focus:border-primary focus:ring-primary h-9 w-full rounded-sm border px-2.5 font-mono text-xs tabular-nums focus:ring-1 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                    MAX ($)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={maxDollarsInput}
                    onChange={(e) => setMaxDollarsDraft(e.target.value)}
                    placeholder="500"
                    className="border-input bg-background text-foreground focus:border-primary focus:ring-primary h-9 w-full rounded-sm border px-2.5 font-mono text-xs tabular-nums focus:ring-1 focus:outline-none"
                  />
                </label>
              </div>
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                className="w-full"
              >
                Apply
              </Button>
            </form>

            {/* Section C: Availability Toggle */}
            <div className="border-border flex items-center justify-between gap-4 border-t pt-6">
              <span className="text-foreground text-[13px]">In Stock Only</span>
              <button
                type="button"
                role="switch"
                aria-checked={urlInStock}
                aria-label="In Stock Only"
                onClick={() =>
                  updateUrlParams({
                    inStock: urlInStock ? null : "true",
                    page: "1",
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-sm border transition-colors duration-150 ${
                  urlInStock
                    ? "border-primary bg-primary"
                    : "border-border bg-card"
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className={`inline-block h-4 w-4 rounded-[2px] ${
                    urlInStock
                      ? "bg-primary-foreground mr-0.5 ml-auto"
                      : "bg-muted-foreground ml-0.5"
                  }`}
                />
              </button>
            </div>
          </aside>

          {/* Right Product Grid (9 columns) */}
          <div className="flex flex-col justify-between gap-10 p-6 sm:p-8 lg:col-span-9 lg:p-10">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-[4/5] w-full" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="border-border bg-card/50 flex flex-col items-center justify-center rounded-[2px] border px-6 py-20 text-center">
                <h2 className="font-display text-foreground text-3xl">
                  No objects found.
                </h2>
                <p className="text-muted-foreground mt-2 max-w-sm text-sm">
                  Try adjusting your search, category, or price range filters.
                </p>
                {activeChips.length > 0 ? (
                  <Button
                    variant="secondary"
                    onClick={handleClearAllFilters}
                    className="mt-6"
                  >
                    Reset All Filters
                  </Button>
                ) : null}
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 items-stretch gap-6 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 ${
                  isFetching ? "opacity-75" : "opacity-100"
                }`}
              >
                <AnimatePresence mode="popLayout">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      categoryName={categoryMap.get(product.categoryId)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Bottom Hairline Pagination Bar */}
            <div className="border-border flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row">
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
                PAGE {String(currentPage).padStart(2, "0")} OF{" "}
                {String(totalPages).padStart(2, "0")} · {totalItems}{" "}
                {totalItems === 1 ? "ITEM" : "ITEMS"}
              </span>

              <nav
                aria-label="Pagination"
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    updateUrlParams({ page: String(currentPage - 1) })
                  }
                  className="border-border text-foreground hover:bg-card inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-3 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors disabled:pointer-events-none disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>PREV</span>
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const isCurrent = pageNum === currentPage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => updateUrlParams({ page: String(pageNum) })}
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm font-mono text-[11px] tabular-nums transition-colors ${
                        isCurrent
                          ? "bg-foreground text-background"
                          : "border-border text-foreground hover:bg-card border"
                      }`}
                    >
                      {String(pageNum).padStart(2, "0")}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    updateUrlParams({ page: String(currentPage + 1) })
                  }
                  className="border-border text-foreground hover:bg-card inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-3 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors disabled:pointer-events-none disabled:opacity-40"
                >
                  <span>NEXT</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
