import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'
import { PricingSection } from '@/features/landing/pricing-section'
import { TestimonialsSection } from '@/features/landing/testimonials-section'
import { EarlyAccessSection } from '@/features/landing/early-access-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <PricingSection />
      <TestimonialsSection />
      <EarlyAccessSection />
    </main>
  )
}
