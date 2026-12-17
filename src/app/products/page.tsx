import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/features/catalog/catalog-view";

export const metadata: Metadata = {
  title: "Collection Index",
  description:
    "Browse curated architectural objects, lighting, stoneware, and apparel at KŌRA.",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <CatalogView />
    </Suspense>
  );
}
