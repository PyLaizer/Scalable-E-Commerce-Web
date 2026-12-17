import { HeroSection } from "@/components/layout/hero-section";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { HomeCatalogSections } from "@/features/catalog/home-catalog-sections";

export default function HomePage() {
  return (
    <StorefrontShell>
      <HeroSection />
      <HomeCatalogSections />
    </StorefrontShell>
  );
}
