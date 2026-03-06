import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { PricingCard } from './pricing-card'

const freeProps = {
  id: 'free',
  name: 'Free',
  price: '$0',
  priceNote: '/ mes',
  artists: '1 artista',
  storage: '500 MB',
  features: ['Agenda', 'CRM básico'],
  ctaLabel: 'Comenzar gratis',
  ctaHref: '#early-access',
}

const proProps = {
  id: 'pro',
  name: 'Pro',
  price: '$12.000',
  priceNote: '/ mes',
  artists: 'Hasta 5',
  storage: '5 GB',
  features: ['Agenda', 'CRM completo', 'Portfolio'],
  isFeatured: true,
  ctaLabel: 'Elegir plan',
  ctaHref: '#early-access?plan=pro',
}

const enterpriseProps = {
  id: 'enterprise',
  name: 'Enterprise',
  price: 'A convenir',
  artists: 'Ilimitados',
  storage: 'Ilimitado',
  features: ['Todo lo de Studio', 'Soporte dedicado'],
  ctaLabel: 'Contactar ventas',
  ctaHref: 'mailto:ventas@negroni.app',
}

describe('PricingCard', () => {
  describe('rendering', () => {
    it('renders as an <article> element', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByRole('article')).toBeInTheDocument()
    })

    it('article has aria-label with plan name', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByRole('article')).toHaveAttribute('aria-label', 'Plan Free')
    })
  })

  describe('content', () => {
    it('renders the plan name as <h3>', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Free')
    })

    it('renders the price', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByText('$0')).toBeInTheDocument()
    })

    it('renders priceNote when provided', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByText('/ mes')).toBeInTheDocument()
    })

    it('does not render priceNote when not provided', () => {
      render(<PricingCard {...enterpriseProps} />)
      expect(screen.queryByText('/ mes')).not.toBeInTheDocument()
    })

    it('renders all features in a list', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByText('Agenda')).toBeInTheDocument()
      expect(screen.getByText('CRM básico')).toBeInTheDocument()
    })

    it('renders artists capacity', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByText('1 artista')).toBeInTheDocument()
    })

    it('renders storage capacity', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByText('500 MB')).toBeInTheDocument()
    })

    it('renders the CTA link with correct label', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByRole('link', { name: 'Comenzar gratis' })).toBeInTheDocument()
    })

    it('renders the CTA link with correct href', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.getByRole('link', { name: 'Comenzar gratis' })).toHaveAttribute(
        'href',
        '#early-access',
      )
    })

    it('enterprise CTA href is a mailto link', () => {
      render(<PricingCard {...enterpriseProps} />)
      expect(screen.getByRole('link', { name: 'Contactar ventas' })).toHaveAttribute(
        'href',
        'mailto:ventas@negroni.app',
      )
    })
  })

  describe('featured plan (Pro)', () => {
    it('renders "Más popular" badge', () => {
      render(<PricingCard {...proProps} />)
      expect(screen.getByText('Más popular')).toBeInTheDocument()
    })

    it('applies featured border class', () => {
      render(<PricingCard {...proProps} />)
      expect(screen.getByRole('article').className).toContain('border-amber-500')
    })

    it('CTA has primary (amber) background', () => {
      render(<PricingCard {...proProps} />)
      expect(screen.getByRole('link', { name: 'Elegir plan' }).className).toContain('bg-amber-500')
    })

    it('CTA href includes plan=pro query param', () => {
      render(<PricingCard {...proProps} />)
      expect(screen.getByRole('link', { name: 'Elegir plan' })).toHaveAttribute(
        'href',
        '#early-access?plan=pro',
      )
    })
  })

  describe('non-featured plan', () => {
    it('does not render "Más popular" badge', () => {
      render(<PricingCard {...freeProps} />)
      expect(screen.queryByText('Más popular')).not.toBeInTheDocument()
    })

    it('applies outline border style', () => {
      render(<PricingCard {...freeProps} />)
      const article = screen.getByRole('article')
      expect(article.className).toContain('border-zinc-800')
      expect(article.className).not.toContain('border-amber-500')
    })

    it('CTA has outline/secondary style', () => {
      render(<PricingCard {...freeProps} />)
      const link = screen.getByRole('link', { name: 'Comenzar gratis' })
      expect(link.className).toContain('border-amber-500')
      expect(link.className).toContain('bg-transparent')
    })
  })
})
