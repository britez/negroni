import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'
import { PricingSection } from '@/features/landing/pricing-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <PricingSection />
      {/* US-005: EarlyAccessForm — anchor placeholder */}
      <div id="early-access" />
    </main>
  )
}
