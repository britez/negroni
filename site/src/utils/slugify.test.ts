import { describe, it, expect } from 'vitest'
import { slugify } from './slugify'

describe('slugify', () => {
  it('lowercases the text', () => {
    expect(slugify('BLACK MAMBA')).toBe('black-mamba')
  })

  it('replaces spaces with dashes', () => {
    expect(slugify('Ink Studio')).toBe('ink-studio')
  })

  it('strips Spanish diacritics', () => {
    expect(slugify('Ánima Tattoo')).toBe('anima-tattoo')
  })

  it('strips special characters', () => {
    expect(slugify('Black Mamba Tattoo!')).toBe('black-mamba-tattoo')
  })

  it('collapses multiple spaces into a single dash', () => {
    expect(slugify('Ink   Studio')).toBe('ink-studio')
  })

  it('collapses consecutive dashes', () => {
    expect(slugify('ink--studio')).toBe('ink-studio')
  })

  it('trims leading and trailing dashes', () => {
    expect(slugify('  ink studio  ')).toBe('ink-studio')
  })

  it('handles numbers in the text', () => {
    expect(slugify('Studio 13')).toBe('studio-13')
  })

  it('returns empty string for an empty input', () => {
    expect(slugify('')).toBe('')
  })

  it('handles a single word', () => {
    expect(slugify('Negroni')).toBe('negroni')
  })

  it('strips eñe and other accented letters', () => {
    expect(slugify('Diseño Tattoo')).toBe('diseno-tattoo')
  })

  it('preserves existing hyphens', () => {
    expect(slugify('black-mamba')).toBe('black-mamba')
  })
})
