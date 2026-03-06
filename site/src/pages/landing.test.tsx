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
  })

  describe('anchor placeholders', () => {
    it('renders the #pricing anchor for future US-003', () => {
      render(<LandingPage />)
      expect(document.getElementById('pricing')).toBeInTheDocument()
    })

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

    it('renders both CTA buttons', () => {
      render(<LandingPage />)
      expect(screen.getByRole('button', { name: 'Comenzar gratis' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ver planes' })).toBeInTheDocument()
    })
  })
})
