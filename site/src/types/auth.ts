export interface AuthUser {
  id: string
  email: string
  fullName: string
  studioId: string | null
  role: string
  /** ISO 8601 string — included from API response at login/register */
  createdAt?: string
}

/** Shape returned by the API (no studioId/role yet — extracted from JWT) */
export interface AuthApiUser {
  id: string
  email: string
  fullName: string
  createdAt: string
  updatedAt: string
}

/** Wrapped response from TransformInterceptor: { data: AuthResponse } */
export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: AuthApiUser
}
