import { BundleSection } from "@/features/landing-page/components/bundle/bundle-section"
import { ClosingSection } from "@/features/landing-page/components/closing/closing-section"
import { CollaborateSection } from "@/features/landing-page/components/collaborate/collaborate-section"
import { DiscoverSection } from "@/features/landing-page/components/discover/discover-section"
import { FaqSection } from "@/features/landing-page/components/faq/faq-section"
import { FeaturesSection } from "@/features/landing-page/components/features/features-section"
import { GallerySection } from "@/features/landing-page/components/gallery/gallery-section"
import { HeroSection } from "@/features/landing-page/components/hero/hero-section"
import { LandingCursors } from "@/features/landing-page/components/landing-cursors"
import { LandingMarks } from "@/features/landing-page/components/landing-marks"
import { LandingSpots } from "@/features/landing-page/components/landing-spots"
import { OpportunitiesSection } from "@/features/landing-page/components/opportunities/opportunities-section"
import { PricingSection } from "@/features/landing-page/components/pricing/pricing-section"
import { ProblemSection } from "@/features/landing-page/components/problem/problem-section"

/** Public homepage. Sections are added here as each design is approved. */

export default function HomePage() {
  return (
    <main className="landing-backdrop cursor-default [&_*]:cursor-default">
      <LandingMarks />
      <LandingSpots />
      <LandingCursors />
      <HeroSection />
      <ProblemSection />
      <CollaborateSection />
      <DiscoverSection />
      <BundleSection />
      <OpportunitiesSection />
      <GallerySection />
      <FeaturesSection />
      <PricingSection />
      <FaqSection />
      <ClosingSection />
    </main>
  )
}
