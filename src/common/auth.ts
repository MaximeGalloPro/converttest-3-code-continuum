import { Request } from 'express'

export type AuthRole = 'admin' | 'user' | null

/**
 * Extracts the auth role from the Authorization header.
 * - 'Bearer admin-token' → 'admin'
 * - 'Bearer user-token'  → 'user'
 * - anything else         → null (unauthenticated)
 */
export function getAuthRole(req: Request): AuthRole {
  const auth = req.headers.authorization
  if (auth === 'Bearer admin-token') return 'admin'
  if (auth === 'Bearer user-token') return 'user'
  return null
}

/**
 * Returns true if the request carries any valid auth token.
 */
export function isAuthenticated(req: Request): boolean {
  return getAuthRole(req) !== null
}

/**
 * Returns true if the request carries an admin token.
 */
export function isAdmin(req: Request): boolean {
  return getAuthRole(req) === 'admin'
}

/**
 * Parses the Cookie header into a key-value map.
 */
export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {}
  if (!cookieHeader) return cookies
  cookieHeader.split(';').forEach((cookie) => {
    const [name, ...rest] = cookie.split('=')
    if (name) {
      cookies[name.trim()] = decodeURIComponent(rest.join('=').trim())
    }
  })
  return cookies
}
