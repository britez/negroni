import { screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderWithQuery } from '@/test/render-with-query'
import { LandingPage } from './landing'

describe('LandingPage', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('structure', () => {
    it('renders a <main> element', () => {
      renderWithQuery(<LandingPage />)
      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('renders the HeroSection', () => {
      renderWithQuery(<LandingPage />)
      expect(document.getElementById('hero')).toBeInTheDocument()
    })

    it('renders the FeaturesSection', () => {
      renderWithQuery(<LandingPage />)
      expect(document.getElementById('features')).toBeInTheDocument()
    })

    it('renders the PricingSection', () => {
      renderWithQuery(<LandingPage />)
      expect(document.getElementById('pricing')).toBeInTheDocument()
    })

    it('renders the TestimonialsSection', () => {
      renderWithQuery(<LandingPage />)
      expect(document.getElementById('testimonials')).toBeInTheDocument()
    })

    it('renders the FaqSection', () => {
      renderWithQuery(<LandingPage />)
      expect(document.getElementById('faq')).toBeInTheDocument()
    })

    it('renders the EarlyAccessSection', () => {
      renderWithQuery(<LandingPage />)
      expect(document.getElementById('early-access')).toBeInTheDocument()
    })
  })

  describe('content integrity', () => {
    it('renders the hero headline', () => {
      renderWithQuery(<LandingPage />)
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    })

    it('renders both hero CTA buttons', () => {
      renderWithQuery(<LandingPage />)
      expect(screen.getByRole('button', { name: 'Quiero acceso anticipado' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ver planes' })).toBeInTheDocument()
    })

    it('renders the features section heading', () => {
      renderWithQuery(<LandingPage />)
      expect(
        screen.getByRole('heading', { name: 'Todo lo que un estudio de tattoo necesita' }),
      ).toBeInTheDocument()
    })

    it('renders 6 feature cards', () => {
      renderWithQuery(<LandingPage />)
      // 6 feature cards + 4 pricing cards = 10 articles
      expect(screen.getAllByRole('article')).toHaveLength(10)
    })

    it('renders the pricing section heading', () => {
      renderWithQuery(<LandingPage />)
      expect(screen.getByRole('heading', { name: 'Elegí el plan de tu estudio' })).toBeInTheDocument()
    })

    it('renders the 4 pricing plan cards', () => {
      renderWithQuery(<LandingPage />)
      expect(screen.getByText('Más popular')).toBeInTheDocument()
    })

    it('renders the early access section headline', () => {
      renderWithQuery(<LandingPage />)
      expect(
        screen.getByRole('heading', { name: /unite a los primeros estudios en negroni/i }),
      ).toBeInTheDocument()
    })

    it('renders the early access form', () => {
      renderWithQuery(<LandingPage />)
      expect(screen.getByPlaceholderText('hola@mi-estudio.com')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /quiero mi lugar/i })).toBeInTheDocument()
    })
  })
})
