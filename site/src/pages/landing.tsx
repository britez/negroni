import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      {/* US-003: PricingSection — anchor placeholder */}
      <div id="pricing" />
      {/* US-005: EarlyAccessForm — anchor placeholder */}
      <div id="early-access" />
    </main>
  )
}
