import type { ProductImage } from "@/types/api";

export function formatPriceCents(priceCents: number, currency = "USD"): string {
  const amount = priceCents / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export type StockBadgeState = {
  label: string;
  variant: "success" | "warning" | "destructive";
  inStock: boolean;
};

export function getStockStatus(
  availableQuantity: number,
  lowStockThreshold = 5
): StockBadgeState {
  if (availableQuantity <= 0) {
    return {
      label: "OUT OF STOCK",
      variant: "destructive",
      inStock: false,
    };
  }
  if (availableQuantity <= lowStockThreshold) {
    return {
      label: "LOW STOCK",
      variant: "warning",
      inStock: true,
    };
  }
  return {
    label: "IN STOCK",
    variant: "success",
    inStock: true,
  };
}

export function getPrimaryProductImage(
  images?: ProductImage[]
): ProductImage | null {
  if (!images || images.length === 0) {
    return null;
  }
  return images.find((img) => img.isPrimary) ?? images[0];
}
