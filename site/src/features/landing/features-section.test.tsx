import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { FeaturesSection } from './features-section'
import { FEATURES } from './data/features'

describe('FeaturesSection', () => {
  describe('structure', () => {
    it('renders a <section> with id="features"', () => {
      render(<FeaturesSection />)
      const section = document.getElementById('features')
      expect(section).toBeInTheDocument()
      expect(section?.tagName.toLowerCase()).toBe('section')
    })

    it('has aria-labelledby pointing to the headline', () => {
      render(<FeaturesSection />)
      expect(document.getElementById('features')).toHaveAttribute(
        'aria-labelledby',
        'features-headline',
      )
    })
  })

  describe('header', () => {
    it('renders the section title as <h2>', () => {
      render(<FeaturesSection />)
      const heading = screen.getByRole('heading', { level: 2 })
      expect(heading).toHaveTextContent('Todo lo que un estudio de tattoo necesita')
    })

    it('heading has id="features-headline"', () => {
      render(<FeaturesSection />)
      expect(document.getElementById('features-headline')).toBeInTheDocument()
    })

    it('renders the subtitle paragraph', () => {
      render(<FeaturesSection />)
      expect(
        screen.getByText('Desde la agenda hasta el portfolio. Sin apps extras, sin Excel.'),
      ).toBeInTheDocument()
    })
  })

  describe('cards grid', () => {
    it('renders exactly 6 feature cards', () => {
      render(<FeaturesSection />)
      expect(screen.getAllByRole('article')).toHaveLength(6)
    })

    it('renders a card for each feature in FEATURES', () => {
      render(<FeaturesSection />)
      FEATURES.forEach(({ title }) => {
        expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
      })
    })

    it('renders all feature icons', () => {
      render(<FeaturesSection />)
      FEATURES.forEach(({ icon }) => {
        expect(screen.getByText(icon)).toBeInTheDocument()
      })
    })

    it('renders all feature descriptions', () => {
      render(<FeaturesSection />)
      FEATURES.forEach(({ description }) => {
        expect(screen.getByText(description)).toBeInTheDocument()
      })
    })
  })

  describe('responsive layout', () => {
    it('grid has 1-col, md:2-col and lg:3-col classes', () => {
      render(<FeaturesSection />)
      const heading = screen.getByRole('heading', { level: 2 })
      // el grid es el siguiente sibling del header div
      const grid = heading.closest('div')?.nextElementSibling
      expect(grid?.className).toContain('grid-cols-1')
      expect(grid?.className).toContain('md:grid-cols-2')
      expect(grid?.className).toContain('lg:grid-cols-3')
    })
  })

  describe('styling', () => {
    it('section has dark background', () => {
      render(<FeaturesSection />)
      const section = document.getElementById('features')
      expect(section?.className).toContain('bg-zinc-950')
    })
  })
})
