"use client";

import { motion } from "framer-motion";
import { Plus, Scan } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  formatPriceCents,
  getPrimaryProductImage,
  getStockStatus,
} from "@/lib/format";
import type { Product } from "@/types/api";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export interface ProductCardProps {
  product: Product;
  categoryName?: string;
  onQuickAdd?: (product: Product) => void;
}

export function ProductCard({
  product,
  categoryName,
  onQuickAdd,
}: ProductCardProps) {
  const primaryImage = getPrimaryProductImage(product.images);
  const stock = getStockStatus(product.availableQuantity);

  const handleQuickAdd = () => {
    if (!stock.inStock) return;
    if (onQuickAdd) {
      onQuickAdd(product);
      return;
    }
    toast.info(`Selected ${product.name}`, {
      description:
        "Cart mutations will be connected in Stage 4 (Shopping Cart).",
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.24, ease: KORA_EASE }}
      className="group border-border bg-background flex flex-col overflow-hidden rounded-[2px] border"
    >
      {/* 4:5 Framed Media Container */}
      <div className="bg-card relative aspect-[4/5] w-full overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="focus-visible:ring-ring block h-full w-full focus-visible:ring-2 focus-visible:outline-none"
        >
          {primaryImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={primaryImage.url}
              alt={primaryImage.alt || product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
              <Scan
                aria-hidden="true"
                className="text-muted-foreground h-7 w-7 stroke-[1.25]"
              />
              <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                {product.sku}
              </span>
            </div>
          )}
        </Link>

        {/* Top-Left Semantic Stock Badge */}
        <Badge variant={stock.variant} className="absolute top-3 left-3">
          {stock.label}
        </Badge>

        {/* Hover-Revealed Quick Add Bar */}
        {stock.inStock ? (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="border-border bg-background/95 text-foreground hover:border-primary hover:text-primary absolute right-3 bottom-3 left-3 inline-flex translate-y-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-3 py-2 font-mono text-[11px] font-medium tracking-[0.08em] uppercase opacity-0 backdrop-blur-sm transition-all duration-150 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <span>Quick Add</span>
            <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
          </button>
        ) : null}
      </div>

      {/* Product Metadata Footer */}
      <div className="border-border flex flex-1 flex-col justify-between gap-1.5 border-t p-4">
        <span className="text-muted-foreground truncate font-mono text-[11px] tracking-[0.08em] uppercase">
          {categoryName ? `${categoryName} · ` : ""}
          {product.sku}
        </span>

        <div className="flex items-baseline justify-between gap-3">
          <Link
            href={`/products/${product.slug}`}
            className="text-foreground hover:text-primary line-clamp-1 text-[15px] font-medium transition-colors duration-150"
          >
            {product.name}
          </Link>
          <span className="text-foreground shrink-0 font-mono text-[12px] font-medium tabular-nums">
            {formatPriceCents(product.priceCents, product.currency)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
