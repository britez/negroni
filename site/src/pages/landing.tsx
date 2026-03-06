import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'
import { PricingSection } from '@/features/landing/pricing-section'
import { TestimonialsSection } from '@/features/landing/testimonials-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <PricingSection />
      <TestimonialsSection />
      {/* US-005: EarlyAccessForm — anchor placeholder */}
      <div id="early-access" />
    </main>
  )
}
