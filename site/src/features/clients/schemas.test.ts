import { describe, it, expect } from 'vitest'
import { createTattooWorkSchema } from './schemas'

describe('createTattooWorkSchema', () => {
  it('passes with valid data', () => {
    const result = createTattooWorkSchema.safeParse({
      description: 'Dragon sleeve',
      style: 'japones',
      estimatedSessions: 3,
    })
    expect(result.success).toBe(true)
  })

  // TC UI-14
  it('fails when description is shorter than 5 chars', () => {
    const result = createTattooWorkSchema.safeParse({ description: 'Hi' })
    expect(result.success).toBe(false)
    if (!result.success) {
      const err = result.error.issues.find((e) =>
        e.path.includes('description'),
      )
      expect(err?.message).toBe('Describí el trabajo (mín. 5 caracteres)')
    }
  })

  // TC UI-15
  it('fails when style is not a valid TattooStyle value', () => {
    const result = createTattooWorkSchema.safeParse({
      description: 'Dragon sleeve',
      style: 'watercolor',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const err = result.error.issues.find((e) => e.path.includes('style'))
      expect(err).toBeDefined()
    }
  })

  it('fails when estimatedSessions exceeds max of 20', () => {
    const result = createTattooWorkSchema.safeParse({
      description: 'Dragon sleeve',
      estimatedSessions: 25,
    })
    expect(result.success).toBe(false)
  })

  it('passes with only required description field', () => {
    const result = createTattooWorkSchema.safeParse({
      description: 'Dragon sleeve con dragón',
    })
    expect(result.success).toBe(true)
  })
})
