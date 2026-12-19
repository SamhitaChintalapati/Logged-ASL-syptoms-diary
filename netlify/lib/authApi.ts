import { z } from 'zod'
import { checkOrigin } from './auth.ts'
import type { AuthResult } from './authTypes.ts'
import {
  clearedSessionCookie,
  createSessionToken,
  sessionCookie,
} from './session.ts'
import type { GoogleCheck } from './verify.ts'

export type LoginDeps = {
  verifyTurnstile: (token: string, ip: string | undefined) => Promise<boolean>
  verifyGoogleToken: (idToken: string) => Promise<GoogleCheck>
  upsertUser: (googleSub: string, firstName: string) => Promise<string>
}

const loginSchema = z.strictObject({
  credential: z.string().min(1).max(4096),
  turnstileToken: z.string().min(1).max(4096),
})

const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  Response.json(body, { status, headers })

// POST /api/auth/google: Turnstile first, then the Google ID token, then
// the signed session cookie.
export async function handleGoogleLogin(
  req: Request,
  ip: string | undefined,
  deps: LoginDeps,
): Promise<Response> {
  try {
    if (req.method !== 'POST')
      return json({ error: 'Method not allowed.' }, 405)
    const blocked = checkOrigin(req)
    if (blocked) return blocked

    const body = loginSchema.safeParse(await req.json().catch(() => null))
    if (!body.success)
      return json({ error: 'Sign-in request is not valid.' }, 400)

    if (!(await deps.verifyTurnstile(body.data.turnstileToken, ip))) {
      return json({ error: 'The bot check failed. Please try again.' }, 403)
    }
    const google = await deps.verifyGoogleToken(body.data.credential)
    if (!google.ok) {
      console.warn('Google sign-in refused:', google.reason)
      // Outside production, say why (a short label, nothing personal).
      const reason =
        process.env.APP_ENV === 'production' ? {} : { reason: google.reason }
      return json(
        { error: 'Google sign-in failed. Please try again.', ...reason },
        401,
      )
    }
    const { profile } = google

    const userId = await deps.upsertUser(profile.sub, profile.firstName)
    const token = await createSessionToken({
      userId,
      firstName: profile.firstName,
    })
    return json({ firstName: profile.firstName }, 200, {
      'Set-Cookie': sessionCookie(token),
    })
  } catch (error) {
    console.error('sign-in failed:', (error as Error).name)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
}

// GET /api/auth/me: who is signed in?
export async function handleMe(
  req: Request,
  requireUser: (req: Request) => Promise<AuthResult>,
): Promise<Response> {
  const auth = await requireUser(req)
  if (!auth.ok) return auth.response
  return json({ firstName: auth.user.firstName })
}

// POST /api/auth/logout: removes the cookie.
export function handleLogout(req: Request): Response {
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)
  const blocked = checkOrigin(req)
  if (blocked) return blocked
  return json({ signedOut: true }, 200, {
    'Set-Cookie': clearedSessionCookie(),
  })
}
