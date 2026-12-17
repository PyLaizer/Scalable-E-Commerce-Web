import type { Metadata } from "next";
import { getApiBaseUrl } from "@/lib/api";
import { ProductDetailView } from "@/features/catalog/product-detail-view";
import type { Product } from "@/types/api";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const res = await fetch(
      `${getApiBaseUrl()}/products/${encodeURIComponent(slug)}`,
      { next: { revalidate: 60 } }
    );
    if (res.ok) {
      const product = (await res.json()) as Product;
      return {
        title: product.name,
        description: product.description.slice(0, 160),
      };
    }
  } catch {
    // Fallback metadata when API is unreachable during build or offline
  }

  return {
    title: "Object Details",
    description:
      "Explore architectural object specifications and availability at KŌRA.",
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}
