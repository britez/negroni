import { HeroSection } from '@/features/landing/hero-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      {/* US-003: PricingSection — anchor placeholder */}
      <div id="pricing" />
      {/* US-005: EarlyAccessForm — anchor placeholder */}
      <div id="early-access" />
    </main>
  )
}
