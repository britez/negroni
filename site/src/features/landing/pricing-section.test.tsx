import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { PricingSection } from './pricing-section'
import { PLANS } from './data/plans'

describe('PricingSection', () => {
  describe('structure', () => {
    it('renders a <section> with id="pricing"', () => {
      render(<PricingSection />)
      const section = document.getElementById('pricing')
      expect(section).toBeInTheDocument()
      expect(section?.tagName.toLowerCase()).toBe('section')
    })

    it('has aria-labelledby pointing to the headline', () => {
      render(<PricingSection />)
      expect(document.getElementById('pricing')).toHaveAttribute(
        'aria-labelledby',
        'pricing-headline',
      )
    })
  })

  describe('header', () => {
    it('renders the section title as <h2>', () => {
      render(<PricingSection />)
      const heading = screen.getByRole('heading', { level: 2 })
      expect(heading).toHaveTextContent('Elegí el plan de tu estudio')
    })

    it('heading has id="pricing-headline"', () => {
      render(<PricingSection />)
      expect(document.getElementById('pricing-headline')).toBeInTheDocument()
    })

    it('renders the subtitle', () => {
      render(<PricingSection />)
      expect(
        screen.getByText('Empezá gratis, sin tarjeta. Crecé a tu ritmo.'),
      ).toBeInTheDocument()
    })
  })

  describe('pricing cards', () => {
    it('renders exactly 4 plan cards', () => {
      render(<PricingSection />)
      expect(screen.getAllByRole('article')).toHaveLength(4)
    })

    it('renders a card for each plan in PLANS', () => {
      render(<PricingSection />)
      PLANS.forEach(({ name }) => {
        expect(screen.getByRole('heading', { name })).toBeInTheDocument()
      })
    })

    it('renders all plan prices', () => {
      render(<PricingSection />)
      PLANS.forEach(({ price }) => {
        expect(screen.getByText(price)).toBeInTheDocument()
      })
    })

    it('renders all CTA links', () => {
      render(<PricingSection />)
      PLANS.forEach(({ ctaLabel }) => {
        // multiple plans can share the label "Elegir plan"
        expect(screen.getAllByRole('link', { name: ctaLabel }).length).toBeGreaterThan(0)
      })
    })

    it('renders the "Más popular" badge for the Pro plan', () => {
      render(<PricingSection />)
      expect(screen.getByText('Más popular')).toBeInTheDocument()
    })

    it('renders only one featured badge', () => {
      render(<PricingSection />)
      expect(screen.getAllByText('Más popular')).toHaveLength(1)
    })
  })

  describe('legal note', () => {
    it('renders the legal disclaimer text', () => {
      render(<PricingSection />)
      expect(
        screen.getByText(
          'Precios en pesos argentinos (ARS). Podés cambiar de plan cuando quieras.',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('responsive layout', () => {
    it('grid has 1-col, md:2-col and lg:4-col classes', () => {
      render(<PricingSection />)
      const heading = screen.getByRole('heading', { level: 2 })
      const grid = heading.closest('div')?.nextElementSibling
      expect(grid?.className).toContain('grid-cols-1')
      expect(grid?.className).toContain('md:grid-cols-2')
      expect(grid?.className).toContain('lg:grid-cols-4')
    })
  })

  describe('styling', () => {
    it('section has dark background', () => {
      render(<PricingSection />)
      const section = document.getElementById('pricing')
      expect(section?.className).toContain('bg-zinc-950')
    })
  })
})
