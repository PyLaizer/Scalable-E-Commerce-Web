"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Crosshair,
  Maximize2,
  Minus,
  Plus,
  Ruler,
  Scan,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPriceCents,
  getPrimaryProductImage,
  getStockStatus,
} from "@/lib/format";
import { ProductCard } from "./product-card";
import { useCategories, useProduct, useProducts } from "./use-catalog";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

const PLACEHOLDER_VIEWS = [
  {
    id: "detail",
    shortLabel: "02 / DETAIL",
    caption: "VIEW 02 / DETAIL",
    icon: "crosshair" as const,
  },
  {
    id: "profile",
    shortLabel: "03 / PROFILE",
    caption: "VIEW 03 / PROFILE",
    icon: "scan" as const,
  },
  {
    id: "scale",
    shortLabel: "04 / SCALE",
    caption: "VIEW 04 / SCALE",
    icon: "ruler" as const,
  },
];

function PlaceholderIcon({
  icon,
  className,
}: {
  icon: "crosshair" | "scan" | "ruler";
  className?: string;
}) {
  if (icon === "crosshair") return <Crosshair className={className} />;
  if (icon === "ruler") return <Ruler className={className} />;
  return <Scan className={className} />;
}

function formatAttributeValue(value: string | number | boolean): string {
  if (typeof value === "boolean") return value ? "YES" : "NO";
  return String(value).toUpperCase();
}

export function ProductDetailView({ slug }: { slug: string }) {
  const { data: product, isLoading, isError } = useProduct(slug);
  const { data: categories = [] } = useCategories();

  const [activeSlot, setActiveSlot] = useState<string>("primary");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("specs");

  const category = useMemo(
    () => categories.find((c) => c.id === product?.categoryId) ?? null,
    [categories, product?.categoryId]
  );

  const { data: relatedData } = useProducts({
    categoryId: product?.categoryId,
    limit: 5,
    sort: "newest",
  });

  const relatedProducts = useMemo(() => {
    if (!product || !relatedData?.items) return [];
    return relatedData.items
      .filter((item) => item.id !== product.id)
      .slice(0, 4);
  }, [product, relatedData]);

  if (isLoading) {
    return (
      <StorefrontShell>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 sm:px-8">
          <Skeleton className="h-5 w-64" />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <Skeleton className="aspect-[4/3] w-full lg:col-span-7" />
            <div className="flex flex-col gap-4 lg:col-span-5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  if (isError || !product) {
    return (
      <StorefrontShell>
        <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
            404 / OBJECT NOT FOUND
          </span>
          <h1 className="font-display text-foreground mt-2 text-4xl sm:text-5xl">
            Object Unavailable.
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            This item may have been archived or removed from the active catalog.
          </p>
          <Button variant="secondary" asChild className="mt-6">
            <Link href="/products">
              <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
              <span>Return to Catalog</span>
            </Link>
          </Button>
        </div>
      </StorefrontShell>
    );
  }

  const primaryImage = getPrimaryProductImage(product.images);
  const stock = getStockStatus(product.availableQuantity);
  const maxQuantity = Math.max(1, product.availableQuantity);
  const clampedQuantity = Math.min(quantity, maxQuantity);
  const lineTotalFormatted = formatPriceCents(
    product.priceCents * clampedQuantity,
    product.currency
  );

  const activePlaceholder =
    PLACEHOLDER_VIEWS.find((v) => v.id === activeSlot) ?? null;

  const attributeEntries = Object.entries(product.attributes ?? {});

  const handleAddToBag = () => {
    if (!stock.inStock) return;
    toast.info(`Selected ${clampedQuantity} × ${product.name}`, {
      description:
        "Cart mutations will be connected in Stage 4 (Shopping Cart).",
    });
  };

  return (
    <StorefrontShell>
      {/* 1. Breadcrumb Bar */}
      <nav
        aria-label="Breadcrumb"
        className="border-border bg-background w-full border-b"
      >
        <div className="mx-auto flex h-11 max-w-7xl items-center gap-2 overflow-x-auto px-6 font-mono text-[11px] tracking-[0.08em] whitespace-nowrap uppercase sm:px-8">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            HOME
          </Link>
          <span className="text-muted-foreground">/</span>
          <Link
            href="/products"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            CATALOG
          </Link>
          {category ? (
            <>
              <span className="text-muted-foreground">/</span>
              <Link
                href={`/products?categoryId=${category.id}`}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {category.name}
              </Link>
            </>
          ) : null}
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground truncate">{product.name}</span>
        </div>
      </nav>

      {/* 2. 12-Column Architectural 2-Column Split */}
      <section className="border-border w-full border-b">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Interactive Image Gallery (7 columns) */}
          <div className="border-border flex flex-col gap-4 border-b p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
            {/* Main Stage */}
            <figure className="border-border bg-card relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[2px] border">
              <AnimatePresence mode="wait">
                {activeSlot === "primary" && primaryImage ? (
                  <motion.div
                    key="primary-photo"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: KORA_EASE }}
                    className="h-full w-full"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={primaryImage.url}
                      alt={primaryImage.alt || product.name}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeSlot}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: KORA_EASE }}
                    className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center"
                  >
                    <PlaceholderIcon
                      icon={activePlaceholder?.icon ?? "scan"}
                      className="text-muted-foreground h-10 w-10 stroke-[1]"
                    />
                    <span className="text-muted-foreground font-mono text-xs tracking-[0.1em] uppercase">
                      {activePlaceholder?.caption ?? "FIG. 01 / PRIMARY VIEW"}
                    </span>
                    <span className="text-muted-foreground/75 font-mono text-[10px] tracking-[0.08em] uppercase">
                      {product.sku}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Expand / Lightbox Button */}
              {activeSlot === "primary" && primaryImage ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Expand product view"
                  className="border-border bg-background/95 text-foreground hover:bg-card absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border backdrop-blur-sm transition-colors duration-150"
                >
                  <Maximize2 className="h-4 w-4 stroke-[1.5]" />
                </button>
              ) : null}

              {/* Bottom-Left Monospace Caption */}
              <figcaption className="border-border bg-background/95 absolute bottom-4 left-4 rounded-[2px] border px-2.5 py-1 backdrop-blur-sm">
                <span className="text-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                  {activePlaceholder?.caption ?? "FIG. 01 / PRIMARY VIEW"}
                </span>
              </figcaption>
            </figure>

            {/* 4-Slot Thumbnail Strip (Primary real photo + 3 architectural placeholders) */}
            <div className="grid grid-cols-4 gap-3">
              <button
                type="button"
                aria-label="Primary view"
                aria-pressed={activeSlot === "primary"}
                onClick={() => setActiveSlot("primary")}
                className={`bg-card aspect-[4/3] cursor-pointer overflow-hidden rounded-[2px] transition-colors duration-150 ${
                  activeSlot === "primary"
                    ? "border-primary border-2"
                    : "border-border hover:border-foreground border"
                }`}
              >
                {primaryImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={primaryImage.url}
                    alt={primaryImage.alt || `${product.name} primary view`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-2">
                    <Scan className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                    <span className="text-muted-foreground font-mono text-[10px] tracking-[0.06em] uppercase">
                      01 / MAIN
                    </span>
                  </div>
                )}
              </button>

              {PLACEHOLDER_VIEWS.map((view) => {
                const isSelected = activeSlot === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    aria-label={view.caption}
                    aria-pressed={isSelected}
                    onClick={() => setActiveSlot(view.id)}
                    className={`bg-card flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[2px] p-2 transition-colors duration-150 ${
                      isSelected
                        ? "border-primary border-2"
                        : "border-border hover:border-foreground border"
                    }`}
                  >
                    <PlaceholderIcon
                      icon={view.icon}
                      className="text-muted-foreground h-4 w-4 stroke-[1.5]"
                    />
                    <span className="text-muted-foreground hidden font-mono text-[10px] tracking-[0.06em] uppercase sm:inline">
                      {view.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Product Details & Purchase Panel (5 columns) */}
          <div className="flex flex-col gap-8 p-6 sm:p-8 lg:col-span-5 lg:p-10">
            {/* Top Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                {category ? `${category.name} · ` : ""}
                {product.sku}
              </span>
              <Badge variant={stock.variant}>
                {stock.inStock
                  ? `${stock.label} · ${product.availableQuantity} AVAILABLE`
                  : stock.label}
              </Badge>
            </div>

            {/* Title, Price & Description */}
            <div className="flex flex-col gap-3">
              <h1 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
                {product.name}
              </h1>
              <span className="text-foreground font-mono text-xl font-medium tabular-nums">
                {formatPriceCents(product.priceCents, product.currency)}{" "}
                {product.currency}
              </span>
              <p className="text-muted-foreground pt-1 text-sm leading-relaxed text-pretty">
                {product.description}
              </p>
            </div>

            {/* Quantity Stepper & Add to Bag CTA */}
            <div className="border-border flex flex-col items-stretch gap-3 border-t pt-6 sm:flex-row sm:items-center">
              <div className="border-border inline-flex h-11 shrink-0 items-center justify-between rounded-sm border px-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!stock.inStock || clampedQuantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="text-foreground hover:text-primary inline-flex h-8 w-8 cursor-pointer items-center justify-center transition-colors disabled:pointer-events-none disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5 stroke-[1.5]" />
                </button>
                <span
                  data-testid="pdp-quantity"
                  className="text-foreground w-10 text-center font-mono text-xs font-medium tabular-nums"
                >
                  {clampedQuantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!stock.inStock || clampedQuantity >= maxQuantity}
                  onClick={() =>
                    setQuantity((q) => Math.min(maxQuantity, q + 1))
                  }
                  className="text-foreground hover:text-primary inline-flex h-8 w-8 cursor-pointer items-center justify-center transition-colors disabled:pointer-events-none disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={!stock.inStock}
                onClick={handleAddToBag}
                className="flex-1 tabular-nums"
              >
                <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                <span>
                  {stock.inStock
                    ? `Add to Bag — ${lineTotalFormatted}`
                    : "Out of Stock"}
                </span>
              </Button>
            </div>

            {/* Expandable Architectural Specification Accordions */}
            <div className="border-border divide-border flex flex-col divide-y border-t">
              {/* 01 / Specifications & Attributes */}
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === "specs"}
                  onClick={() =>
                    setOpenAccordion((prev) =>
                      prev === "specs" ? null : "specs"
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
                >
                  <span className="text-foreground font-mono text-[11px] font-medium tracking-[0.08em] uppercase tabular-nums">
                    01 / SPECIFICATIONS &amp; ATTRIBUTES
                  </span>
                  {openAccordion === "specs" ? (
                    <Minus className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                  ) : (
                    <Plus className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "specs" ? (
                    <motion.div
                      key="accordion-specs"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: KORA_EASE }}
                      className="overflow-hidden"
                    >
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-4 font-mono text-[11px] uppercase tabular-nums">
                        <dt className="text-muted-foreground">SKU</dt>
                        <dd className="text-foreground text-right">
                          {product.sku}
                        </dd>
                        <dt className="text-muted-foreground">AVAILABILITY</dt>
                        <dd className="text-foreground text-right">
                          {product.availableQuantity} IN STOCK
                        </dd>
                        {attributeEntries.map(([key, value]) => (
                          <div key={key} className="contents">
                            <dt className="text-muted-foreground">
                              {key.replace(/([A-Z])/g, " $1").toUpperCase()}
                            </dt>
                            <dd className="text-foreground text-right">
                              {formatAttributeValue(value)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* 02 / Shipping & Dispatch */}
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === "shipping"}
                  onClick={() =>
                    setOpenAccordion((prev) =>
                      prev === "shipping" ? null : "shipping"
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
                >
                  <span className="text-foreground font-mono text-[11px] font-medium tracking-[0.08em] uppercase tabular-nums">
                    02 / SHIPPING &amp; DISPATCH
                  </span>
                  {openAccordion === "shipping" ? (
                    <Minus className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                  ) : (
                    <Plus className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "shipping" ? (
                    <motion.div
                      key="accordion-shipping"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: KORA_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="text-muted-foreground pb-4 text-[13px] leading-relaxed">
                        Ships within 24 hours via climate-neutral express
                        courier. Complimentary delivery on orders over $250.
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* 03 / Care & Lifetime Repair */}
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === "care"}
                  onClick={() =>
                    setOpenAccordion((prev) =>
                      prev === "care" ? null : "care"
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
                >
                  <span className="text-foreground font-mono text-[11px] font-medium tracking-[0.08em] uppercase tabular-nums">
                    03 / CARE &amp; LIFETIME REPAIR
                  </span>
                  {openAccordion === "care" ? (
                    <Minus className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                  ) : (
                    <Plus className="text-muted-foreground h-4 w-4 stroke-[1.5]" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "care" ? (
                    <motion.div
                      key="accordion-care"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: KORA_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="text-muted-foreground pb-4 text-[13px] leading-relaxed">
                        Wipe gently with a dry microfiber cloth. Covered by
                        KŌRA&apos;s lifetime repair and replacement registry.
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Related Objects Strip */}
      {relatedProducts.length > 0 ? (
        <section className="border-border w-full border-b py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 sm:px-8">
            <header className="border-border flex flex-col gap-1 border-b pb-5">
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                CURATED PAIRINGS
              </span>
              <h2 className="font-display text-foreground text-4xl leading-tight">
                Related Objects
              </h2>
            </header>

            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.id}
                  product={related}
                  categoryName={category?.name}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Lightbox Zoom Modal */}
      <AnimatePresence>
        {lightboxOpen && primaryImage ? (
          <motion.div
            key="pdp-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} enlarged view`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxOpen(false)}
            className="bg-foreground/60 fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: KORA_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="border-border bg-background relative max-h-[88vh] max-w-4xl overflow-hidden rounded-[2px] border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={primaryImage.url}
                alt={primaryImage.alt || product.name}
                className="max-h-[82vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged view"
                className="border-border bg-background/95 text-foreground hover:bg-card absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border"
              >
                <X className="h-4 w-4 stroke-[1.5]" />
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </StorefrontShell>
  );
}
