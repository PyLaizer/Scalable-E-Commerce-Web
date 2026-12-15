import { HeroSection } from "@/components/layout/hero-section";
import { StorefrontShell } from "@/components/layout/storefront-shell";

export default function HomePage() {
  return (
    <StorefrontShell>
      <HeroSection />
    </StorefrontShell>
  );
}
