import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { FaqSection } from './faq-section'
import { FAQ_ITEMS } from './data/faq'

describe('FaqSection', () => {
  describe('structure', () => {
    it('renders a <section> with id="faq"', () => {
      render(<FaqSection />)
      const section = document.getElementById('faq')
      expect(section).toBeInTheDocument()
      expect(section?.tagName.toLowerCase()).toBe('section')
    })

    it('has aria-labelledby="faq-headline"', () => {
      render(<FaqSection />)
      expect(document.getElementById('faq')).toHaveAttribute('aria-labelledby', 'faq-headline')
    })
  })

  describe('header', () => {
    it('renders "Preguntas Frecuentes" as h2', () => {
      render(<FaqSection />)
      expect(
        screen.getByRole('heading', { level: 2, name: /preguntas frecuentes/i }),
      ).toBeInTheDocument()
    })

    it('renders the subtitle', () => {
      render(<FaqSection />)
      expect(screen.getByText(/todo lo que querés saber antes de arrancar/i)).toBeInTheDocument()
    })
  })

  describe('accordion', () => {
    it('renders all FAQ questions', () => {
      render(<FaqSection />)
      FAQ_ITEMS.forEach(({ question }) => {
        expect(screen.getByText(question)).toBeInTheDocument()
      })
    })

    it('renders all FAQ answers in the DOM', () => {
      render(<FaqSection />)
      FAQ_ITEMS.forEach(({ answer }) => {
        expect(screen.getByText(answer)).toBeInTheDocument()
      })
    })

    it('renders exactly 6 accordion buttons', () => {
      render(<FaqSection />)
      expect(screen.getAllByRole('button')).toHaveLength(FAQ_ITEMS.length)
    })

    it('all items are closed initially (aria-expanded=false)', () => {
      render(<FaqSection />)
      screen.getAllByRole('button').forEach((btn) => {
        expect(btn).toHaveAttribute('aria-expanded', 'false')
      })
    })

    it('opens an item on click', async () => {
      render(<FaqSection />)
      const firstButton = screen.getAllByRole('button')[0]
      await userEvent.click(firstButton)
      expect(firstButton).toHaveAttribute('aria-expanded', 'true')
    })

    it('closes an open item on second click', async () => {
      render(<FaqSection />)
      const firstButton = screen.getAllByRole('button')[0]
      await userEvent.click(firstButton)
      await userEvent.click(firstButton)
      expect(firstButton).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes the previous item when another is opened', async () => {
      render(<FaqSection />)
      const buttons = screen.getAllByRole('button')
      await userEvent.click(buttons[0])
      expect(buttons[0]).toHaveAttribute('aria-expanded', 'true')

      await userEvent.click(buttons[1])
      expect(buttons[0]).toHaveAttribute('aria-expanded', 'false')
      expect(buttons[1]).toHaveAttribute('aria-expanded', 'true')
    })

    it('only one item is open at a time', async () => {
      render(<FaqSection />)
      const buttons = screen.getAllByRole('button')
      await userEvent.click(buttons[2])
      await userEvent.click(buttons[4])

      const openButtons = buttons.filter((btn) => btn.getAttribute('aria-expanded') === 'true')
      expect(openButtons).toHaveLength(1)
      expect(buttons[4]).toHaveAttribute('aria-expanded', 'true')
    })
  })

  describe('cta', () => {
    it('renders the contact CTA link', () => {
      render(<FaqSection />)
      const link = screen.getByRole('link', { name: /escribinos/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', 'mailto:hola@negroni.app')
    })
  })

  describe('styling', () => {
    it('section has zinc-900 background', () => {
      render(<FaqSection />)
      const section = document.getElementById('faq')
      expect(section?.className).toContain('bg-zinc-900')
    })
  })
})
