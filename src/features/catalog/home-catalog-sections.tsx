"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "./product-card";
import { useCategories, useProducts } from "./use-catalog";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export function HomeCatalogSections() {
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();
  const { data: productsResponse, isLoading: productsLoading } = useProducts({
    limit: 8,
    sort: "newest",
  });

  const [activeFilter, setActiveFilter] = useState<string>("ALL");

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [categories]);

  const topCategories = categories.slice(0, 4);

  const filterPills = useMemo(() => {
    const pills: { id: string; label: string }[] = [
      { id: "ALL", label: "ALL" },
    ];
    for (const cat of categories.slice(0, 2)) {
      pills.push({ id: cat.id, label: cat.name.toUpperCase() });
    }
    pills.push({ id: "IN_STOCK", label: "IN STOCK" });
    return pills;
  }, [categories]);

  const featuredProducts = useMemo(() => {
    const items = productsResponse?.items ?? [];
    if (activeFilter === "ALL") return items.slice(0, 4);
    if (activeFilter === "IN_STOCK") {
      return items.filter((p) => p.availableQuantity > 0).slice(0, 4);
    }
    return items.filter((p) => p.categoryId === activeFilter).slice(0, 4);
  }, [productsResponse, activeFilter]);

  return (
    <>
      {/* 01 / DEPARTMENTS — Curated Categories */}
      <section className="border-border w-full border-b py-16 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 sm:px-8">
          <header className="border-border flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-1.5">
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                01 / DEPARTMENTS
              </span>
              <h2 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
                Curated Categories
              </h2>
            </div>

            <Link
              href="/products"
              className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150"
            >
              <span>VIEW ALL CATALOG</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
            </Link>
          </header>

          {categoriesLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-60 w-full" />
              ))}
            </div>
          ) : topCategories.length === 0 ? (
            <div className="border-border bg-card/50 flex flex-col items-center justify-center rounded-[2px] border px-6 py-12 text-center">
              <Layers className="text-muted-foreground h-6 w-6 stroke-[1.5]" />
              <p className="text-foreground mt-3 text-sm font-medium">
                Catalog departments will appear once categories are published.
              </p>
              <Button variant="secondary" asChild className="mt-4">
                <Link href="/products">Explore Catalog</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {topCategories.map((category, idx) => {
                const num = String(idx + 1).padStart(2, "0");
                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.28,
                      delay: idx * 0.05,
                      ease: KORA_EASE,
                    }}
                  >
                    <Link
                      href={`/products?categoryId=${category.id}`}
                      className="group border-border bg-card hover:bg-background flex h-full flex-col justify-between rounded-[2px] border p-6 transition-colors duration-150"
                    >
                      <div className="flex flex-col gap-4">
                        <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
                          {num} / {category.name.toUpperCase()}
                        </span>

                        <div className="border-border bg-background flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-[2px] border p-4">
                          <span className="font-display text-foreground/25 group-hover:text-primary/40 text-5xl transition-colors duration-200">
                            {num}
                          </span>
                          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                            {category.slug}
                          </span>
                        </div>

                        <div className="flex flex-col gap-1">
                          <h3 className="font-display text-foreground text-2xl leading-tight">
                            {category.name}
                          </h3>
                          <p className="text-muted-foreground line-clamp-2 text-[13px] leading-relaxed">
                            {category.description ||
                              "Architectural pieces curated for enduring utility."}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <ArrowUpRight className="text-muted-foreground group-hover:text-primary h-4 w-4 stroke-[1.5] transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 02 / NEW ARRIVALS — Featured Objects */}
      <section className="w-full py-16 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 sm:px-8">
          <header className="border-border flex flex-col justify-between gap-6 border-b pb-6 md:flex-row md:items-end">
            <div className="flex flex-col gap-1.5">
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                02 / NEW ARRIVALS
              </span>
              <h2 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
                Featured Objects
              </h2>
            </div>

            {/* Interactive Filter Pills */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter featured objects"
            >
              {filterPills.map((pill) => {
                const isActive = activeFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(pill.id)}
                    className={`cursor-pointer rounded-sm border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150 ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-foreground hover:bg-card bg-transparent"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </header>

          {productsLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[4/5] w-full" />
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="border-border bg-card/50 flex flex-col items-center justify-center rounded-[2px] border px-6 py-14 text-center">
              <p className="font-display text-foreground text-2xl">
                No objects match this filter yet.
              </p>
              <p className="text-muted-foreground mt-1.5 text-sm">
                Browse the full catalog or check back as new editions arrive.
              </p>
              <Button
                variant="secondary"
                onClick={() => setActiveFilter("ALL")}
                className="mt-5"
              >
                Reset Filter
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={categoryMap.get(product.categoryId)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Archive Banner Strip */}
      <section className="border-border bg-card w-full border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center sm:px-8">
          <p className="font-display text-foreground text-3xl leading-tight sm:text-4xl">
            Objects designed to outlast trends.
          </p>
          <Button asChild className="group shrink-0">
            <Link href="/products">
              <span>Browse Full Catalog</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
