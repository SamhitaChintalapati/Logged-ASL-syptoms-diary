import type { AuthResult } from './authTypes.ts'
import { readCookie, readSessionToken, SESSION_COOKIE } from './session.ts'

export type { AuthResult }

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

// Requests that change data must come from our own site (APP_URL), so
// another website cannot make a signed-in visitor's browser change things.
export function checkOrigin(req: Request): Response | null {
  if (!UNSAFE_METHODS.has(req.method)) return null
  const appUrl = process.env.APP_URL
  if (!appUrl) {
    console.warn('APP_URL is not set, so every change is refused (403).')
  }
  if (appUrl && req.headers.get('origin') === appUrl) return null
  return Response.json({ error: 'Request not allowed.' }, { status: 403 })
}

// Used by every protected function: who is signed in? 401 if nobody,
// 403 if a change comes from another site.
export async function requireUser(req: Request): Promise<AuthResult> {
  const blocked = checkOrigin(req)
  if (blocked) return { ok: false, response: blocked }

  const token = readCookie(req, SESSION_COOKIE)
  const user = token ? await readSessionToken(token) : null
  if (!user) {
    return {
      ok: false,
      response: Response.json({ error: 'Please sign in.' }, { status: 401 }),
    }
  }
  return { ok: true, user }
}
