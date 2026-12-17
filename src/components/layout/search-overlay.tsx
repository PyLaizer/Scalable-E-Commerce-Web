"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Loader2, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { listProducts } from "@/features/catalog/catalog.api";
import { formatPriceCents, getStockStatus } from "@/lib/format";
import { useUiStore } from "@/stores";
import type { Product } from "@/types/api";

const QUICK_LINKS = [
  { label: "Browse All Objects", category: "CATALOG", href: "/products" },
  {
    label: "In-Stock Collection",
    category: "AVAILABILITY",
    href: "/products?inStock=true",
  },
  {
    label: "Price: Low to High",
    category: "SORT",
    href: "/products?sort=price_asc",
  },
  {
    label: "Latest Arrivals",
    category: "NEWEST",
    href: "/products?sort=newest",
  },
];

export function SearchOverlay() {
  const router = useRouter();
  const isSearchOpen = useUiStore((state) => state.isSearchOpen);
  const closeSearch = useUiStore((state) => state.closeSearch);
  const toggleSearch = useUiStore((state) => state.toggleSearch);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleSearch();
      } else if (event.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, closeSearch, toggleSearch]);

  useEffect(() => {
    if (isSearchOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await listProducts({ search: trimmed, limit: 6 });
        if (!cancelled) {
          setResults(response.items ?? []);
        }
      } catch {
        if (!cancelled) {
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, isSearchOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    closeSearch();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <AnimatePresence>
      {isSearchOpen ? (
        <motion.div
          key="search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeSearch}
          className="bg-foreground/25 fixed inset-0 z-50 backdrop-blur-[2px]"
        >
          <motion.div
            key="search-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Search catalog"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="border-border bg-background mx-auto w-full border-b"
          >
            <div className="mx-auto max-w-7xl px-6 py-6 sm:px-8">
              <form
                onSubmit={handleSubmit}
                className="border-border focus-within:border-primary flex items-center gap-3 border-b pb-4"
              >
                {isSearching ? (
                  <Loader2 className="text-primary h-[18px] w-[18px] shrink-0 animate-spin stroke-[1.5]" />
                ) : (
                  <Search className="text-muted-foreground h-[18px] w-[18px] shrink-0 stroke-[1.5]" />
                )}
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(event) => {
                    const nextVal = event.target.value;
                    setQuery(nextVal);
                    if (!nextVal.trim()) {
                      setResults([]);
                      setIsSearching(false);
                    }
                  }}
                  placeholder="Search objects, SKU, or descriptions..."
                  className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-base focus:outline-none"
                />
                <kbd className="border-border bg-card text-muted-foreground hidden rounded-[2px] border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase sm:inline-block">
                  ESC
                </kbd>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="text-muted-foreground hover:bg-card hover:text-foreground inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm transition-colors"
                >
                  <X className="h-4 w-4 stroke-[1.5]" />
                </button>
              </form>

              <div className="mt-5">
                {query.trim().length > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                        {isSearching
                          ? "Searching Catalog..."
                          : `${results.length} Matching ${results.length === 1 ? "Object" : "Objects"}`}
                      </p>
                      <Link
                        href={`/products?search=${encodeURIComponent(query.trim())}`}
                        onClick={closeSearch}
                        className="text-muted-foreground hover:text-primary font-mono text-[11px] tracking-[0.08em] uppercase underline underline-offset-4"
                      >
                        View all results →
                      </Link>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {results.map((product) => {
                        const stock = getStockStatus(product.availableQuantity);
                        return (
                          <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            onClick={closeSearch}
                            className="group border-border bg-background hover:bg-card flex items-center justify-between gap-4 rounded-[2px] border px-4 py-3 transition-colors duration-150"
                          >
                            <div className="flex min-w-0 flex-col gap-0.5">
                              <span className="text-foreground group-hover:text-primary truncate text-sm font-medium">
                                {product.name}
                              </span>
                              <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase tabular-nums">
                                {product.sku} · {stock.label}
                              </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="text-foreground font-mono text-xs tabular-nums">
                                {formatPriceCents(
                                  product.priceCents,
                                  product.currency
                                )}
                              </span>
                              <ArrowUpRight className="text-muted-foreground group-hover:text-primary h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </div>
                          </Link>
                        );
                      })}
                      {!isSearching && results.length === 0 ? (
                        <p className="text-muted-foreground py-3 text-sm">
                          No catalog objects matched &ldquo;{query.trim()}
                          &rdquo;.
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                      Curated Index
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {QUICK_LINKS.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={closeSearch}
                          className="group border-border bg-background hover:bg-card flex items-center justify-between rounded-[2px] border px-4 py-3 transition-colors duration-150"
                        >
                          <div className="flex flex-col gap-0.5">
                            <span className="text-foreground group-hover:text-primary text-sm font-medium">
                              {item.label}
                            </span>
                            <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                              {item.category}
                            </span>
                          </div>
                          <ArrowUpRight className="text-muted-foreground group-hover:text-primary h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
