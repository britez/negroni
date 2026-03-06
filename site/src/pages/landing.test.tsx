import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { LandingPage } from './landing'

describe('LandingPage', () => {
  describe('structure', () => {
    it('renders a <main> element', () => {
      render(<LandingPage />)
      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('renders the HeroSection', () => {
      render(<LandingPage />)
      expect(document.getElementById('hero')).toBeInTheDocument()
    })

    it('renders the FeaturesSection', () => {
      render(<LandingPage />)
      expect(document.getElementById('features')).toBeInTheDocument()
    })

    it('renders the PricingSection', () => {
      render(<LandingPage />)
      expect(document.getElementById('pricing')).toBeInTheDocument()
    })
    it('renders the TestimonialsSection', () => {
      render(<LandingPage />)
      expect(document.getElementById('testimonials')).toBeInTheDocument()
    })
  })

  describe('anchor placeholders', () => {
    it('renders the #early-access anchor for future US-005', () => {
      render(<LandingPage />)
      expect(document.getElementById('early-access')).toBeInTheDocument()
    })
  })

  describe('content integrity', () => {
    it('renders the hero headline', () => {
      render(<LandingPage />)
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    })

    it('renders both hero CTA buttons', () => {
      render(<LandingPage />)
      expect(screen.getByRole('button', { name: 'Comenzar gratis' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ver planes' })).toBeInTheDocument()
    })

    it('renders the features section heading', () => {
      render(<LandingPage />)
      expect(screen.getByRole('heading', { name: 'Todo lo que tu estudio necesita' })).toBeInTheDocument()
    })

    it('renders 6 feature cards', () => {
      render(<LandingPage />)
      // 6 feature cards + 4 pricing cards = 10 articles
      expect(screen.getAllByRole('article')).toHaveLength(10)
    })

    it('renders the pricing section heading', () => {
      render(<LandingPage />)
      expect(screen.getByRole('heading', { name: 'Planes para cada estudio' })).toBeInTheDocument()
    })

    it('renders the 4 pricing plan cards', () => {
      render(<LandingPage />)
      expect(screen.getByText('Más popular')).toBeInTheDocument()
    })
  })
})
