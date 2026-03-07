/**
 * Decodes the payload of a JWT token without verifying the signature.
 * Returns null if the token is malformed.
 */
export function decodeJwtPayload<T = Record<string, unknown>>(token: string): T | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const base64Url = parts[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(jsonPayload) as T
  } catch {
    return null
  }
}

/**
 * Returns true when the JWT is missing, malformed, has no `exp` claim,
 * or its expiry falls within `bufferMs` milliseconds (default 5 s).
 * The buffer avoids using a token on the verge of expiry. Never throws.
 */
export function isJwtExpired(token: string, bufferMs = 5_000): boolean {
  const payload = decodeJwtPayload<{ exp?: number }>(token)
  if (!payload?.exp) return true
  return payload.exp * 1000 < Date.now() + bufferMs
}
