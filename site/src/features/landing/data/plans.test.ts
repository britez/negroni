import { describe, it, expect } from 'vitest'
import { PLANS } from './plans'
import type { Plan } from './plans'

describe('PLANS data', () => {
  it('exports exactly 4 plans', () => {
    expect(PLANS).toHaveLength(4)
  })

  it('all plan ids are unique', () => {
    const ids = PLANS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  describe('data integrity for each plan', () => {
    it.each(PLANS)('plan "$id" has non-empty id', ({ id }) => {
      expect(id.trim()).not.toBe('')
    })

    it.each(PLANS)('plan "$id" has non-empty name', ({ name }) => {
      expect(name.trim()).not.toBe('')
    })

    it.each(PLANS)('plan "$id" has non-empty price', ({ price }) => {
      expect(price.trim()).not.toBe('')
    })

    it.each(PLANS)('plan "$id" has non-empty artists', ({ artists }) => {
      expect(artists.trim()).not.toBe('')
    })

    it.each(PLANS)('plan "$id" has non-empty storage', ({ storage }) => {
      expect(storage.trim()).not.toBe('')
    })

    it.each(PLANS)('plan "$id" has at least one feature', ({ features }) => {
      expect(features.length).toBeGreaterThan(0)
    })

    it.each(PLANS)('plan "$id" has non-empty ctaLabel', ({ ctaLabel }) => {
      expect(ctaLabel.trim()).not.toBe('')
    })

    it.each(PLANS)('plan "$id" has non-empty ctaHref', ({ ctaHref }) => {
      expect(ctaHref.trim()).not.toBe('')
    })
  })

  it('contains the free plan', () => {
    expect(PLANS.find((p) => p.id === 'free')).toBeDefined()
  })

  it('contains the pro plan', () => {
    expect(PLANS.find((p) => p.id === 'pro')).toBeDefined()
  })

  it('contains the studio plan', () => {
    expect(PLANS.find((p) => p.id === 'studio')).toBeDefined()
  })

  it('contains the enterprise plan', () => {
    expect(PLANS.find((p) => p.id === 'enterprise')).toBeDefined()
  })

  it('exactly one plan is featured', () => {
    const featured = PLANS.filter((p) => p.isFeatured)
    expect(featured).toHaveLength(1)
  })

  it('the Pro plan is the featured one', () => {
    const pro = PLANS.find((p) => p.id === 'pro')
    expect(pro?.isFeatured).toBe(true)
  })

  it('free plan CTA points to #early-access', () => {
    const free = PLANS.find((p) => p.id === 'free')!
    expect(free.ctaHref).toBe('#early-access')
    expect(free.ctaLabel).toBe('Comenzar gratis')
  })

  it('pro plan CTA includes plan query param', () => {
    const pro = PLANS.find((p) => p.id === 'pro')!
    expect(pro.ctaHref).toContain('plan=pro')
  })

  it('studio plan CTA includes plan query param', () => {
    const studio = PLANS.find((p) => p.id === 'studio')!
    expect(studio.ctaHref).toContain('plan=studio')
  })

  it('enterprise plan CTA is a mailto link', () => {
    const enterprise = PLANS.find((p) => p.id === 'enterprise')!
    expect(enterprise.ctaHref).toMatch(/^mailto:/)
  })

  it('enterprise plan has no priceNote', () => {
    const enterprise = PLANS.find((p) => p.id === 'enterprise')!
    expect(enterprise.priceNote).toBeUndefined()
  })

  it('conforms to Plan interface shape', () => {
    PLANS.forEach((p: Plan) => {
      expect(typeof p.id).toBe('string')
      expect(typeof p.name).toBe('string')
      expect(typeof p.price).toBe('string')
      expect(typeof p.artists).toBe('string')
      expect(typeof p.storage).toBe('string')
      expect(Array.isArray(p.features)).toBe(true)
      expect(typeof p.ctaLabel).toBe('string')
      expect(typeof p.ctaHref).toBe('string')
    })
  })
})
