import { describe, it, expect } from 'vitest'
import { decodeJwtPayload, isJwtExpired } from './decode-jwt'

// Helper to build a fake JWT (unsigned, header.payload.signature)
// Uses encodeURIComponent to properly handle unicode characters
function buildFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const jsonStr = JSON.stringify(payload)
  // Encode unicode-safe: percent-encode → unescape → btoa
  const body = btoa(unescape(encodeURIComponent(jsonStr)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
  return `${header}.${body}.fakesignature`
}

describe('decodeJwtPayload', () => {
  it('decodes a valid JWT payload', () => {
    const token = buildFakeJwt({ sub: 'user-uuid', role: 'founder' })
    const result = decodeJwtPayload<{ sub: string; role: string }>(token)
    expect(result).toEqual({ sub: 'user-uuid', role: 'founder' })
  })

  it('decodes studioId from payload', () => {
    const token = buildFakeJwt({ sub: 'uid', studioId: 'studio-uuid', role: 'founder' })
    const result = decodeJwtPayload<{ studioId: string }>(token)
    expect(result?.studioId).toBe('studio-uuid')
  })

  it('returns null for a token with fewer than 3 parts', () => {
    expect(decodeJwtPayload('invalid')).toBeNull()
    expect(decodeJwtPayload('only.two')).toBeNull()
  })

  it('returns null for a completely malformed token', () => {
    expect(decodeJwtPayload('!@#.$$$')).toBeNull()
  })

  it('returns null for an empty string', () => {
    expect(decodeJwtPayload('')).toBeNull()
  })

  it('handles a payload with unicode characters', () => {
    const token = buildFakeJwt({ fullName: 'María García' })
    const result = decodeJwtPayload<{ fullName: string }>(token)
    expect(result?.fullName).toBe('María García')
  })
})

describe('isJwtExpired', () => {
  const future = Math.floor(Date.now() / 1000) + 3600  // 1 hour ahead
  const past = Math.floor(Date.now() / 1000) - 3600   // 1 hour behind

  it('returns false for a token with exp in the future', () => {
    const token = buildFakeJwt({ sub: 'uid', exp: future })
    expect(isJwtExpired(token)).toBe(false)
  })

  it('returns true for a token with exp in the past', () => {
    const token = buildFakeJwt({ sub: 'uid', exp: past })
    expect(isJwtExpired(token)).toBe(true)
  })

  it('returns true for a token with no exp claim', () => {
    const token = buildFakeJwt({ sub: 'uid', role: 'founder' })
    expect(isJwtExpired(token)).toBe(true)
  })

  it('returns true for a malformed (non-JWT) string', () => {
    expect(isJwtExpired('not-a-jwt')).toBe(true)
  })

  it('returns true for an empty string', () => {
    expect(isJwtExpired('')).toBe(true)
  })

  it('respects the bufferMs param — token expiring within buffer is treated as expired', () => {
    // expires in 3 seconds, buffer is 5 s → expired
    const soonExp = Math.floor(Date.now() / 1000) + 3
    const token = buildFakeJwt({ sub: 'uid', exp: soonExp })
    expect(isJwtExpired(token, 5_000)).toBe(true)
  })

  it('respects the bufferMs param — token outside buffer is treated as valid', () => {
    // expires in 60 seconds, buffer is 5 s → valid
    const laterExp = Math.floor(Date.now() / 1000) + 60
    const token = buildFakeJwt({ sub: 'uid', exp: laterExp })
    expect(isJwtExpired(token, 5_000)).toBe(false)
  })
})
