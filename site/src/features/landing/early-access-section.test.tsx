import { screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderWithQuery } from '@/test/render-with-query'
import { EarlyAccessSection } from './early-access-section'

describe('EarlyAccessSection', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders section with id="early-access"', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(document.getElementById('early-access')).toBeInTheDocument()
  })

  it('has dark background matching other sections', () => {
    renderWithQuery(<EarlyAccessSection />)
    const section = document.getElementById('early-access')
    expect(section?.className).toContain('bg-zinc-950')
  })

  it('renders headline "Sé el primero en probar Negroni"', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(
      screen.getByRole('heading', { name: /sé el primero en probar negroni/i }),
    ).toBeInTheDocument()
  })

  it('headline is an h2', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(screen.getByRole('heading', { name: /sé el primero en probar negroni/i }).tagName).toBe(
      'H2',
    )
  })

  it('renders subtitle with early access details', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(
      screen.getByText(/acceso anticipado y gratuito para los primeros 50 estudios/i),
    ).toBeInTheDocument()
  })

  it('subtitle mentions no credit card required', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(screen.getByText(/sin tarjeta de crédito/i)).toBeInTheDocument()
  })

  it('renders the EarlyAccessForm (email field present)', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(screen.getByPlaceholderText('hola@mi-estudio.com')).toBeInTheDocument()
  })

  it('renders the EarlyAccessForm (studio name field present)', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(screen.getByPlaceholderText('Black Mamba Tattoo Studio')).toBeInTheDocument()
  })

  it('section has aria-labelledby pointing to headline id', () => {
    renderWithQuery(<EarlyAccessSection />)
    const section = document.getElementById('early-access')
    const headlineId = section?.getAttribute('aria-labelledby')
    expect(headlineId).toBeTruthy()
    expect(document.getElementById(headlineId!)).toBeInTheDocument()
  })

  it('renders the submit CTA button', () => {
    renderWithQuery(<EarlyAccessSection />)
    expect(
      screen.getByRole('button', { name: /quiero acceso anticipado/i }),
    ).toBeInTheDocument()
  })
})
