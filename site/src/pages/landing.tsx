import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'
import { PricingSection } from '@/features/landing/pricing-section'
import { TestimonialsSection } from '@/features/landing/testimonials-section'
import { FaqSection } from '@/features/landing/faq-section'
import { EarlyAccessSection } from '@/features/landing/early-access-section'

export function LandingPage() {
  return (
    <main className="pt-16">
      <HeroSection />
      <FeaturesSection />
      <PricingSection />
      <TestimonialsSection />
      <FaqSection />
      <EarlyAccessSection />
    </main>
  )
}
