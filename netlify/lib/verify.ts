import { OAuth2Client } from 'google-auth-library'

// Cloudflare Turnstile: was the bot check really passed? Checked on the
// server with the secret key.
export async function verifyTurnstile(
  token: string,
  ip: string | undefined,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return false
  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set('remoteip', ip)
  try {
    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      { method: 'POST', body, signal: AbortSignal.timeout(5000) },
    )
    if (!response.ok) return false
    const result = (await response.json()) as {
      success?: boolean
      hostname?: string
    }
    if (result.success !== true) return false
    // Locally, Cloudflare's test keys report a made-up hostname.
    if (process.env.APP_ENV === 'local') return true
    // Online, the check must have been passed on our own site.
    const expectedHost = new URL(process.env.APP_URL ?? 'http://invalid')
      .hostname
    return result.hostname === expectedHost
  } catch {
    return false
  }
}

export type GoogleProfile = { sub: string; firstName: string }

// Google sign-in: is this ID token really from Google, for our app?
export async function verifyGoogleToken(
  idToken: string,
): Promise<GoogleProfile | null> {
  const audience = process.env.GOOGLE_CLIENT_ID
  if (!audience) return null
  try {
    const ticket = await new OAuth2Client().verifyIdToken({ idToken, audience })
    const payload = ticket.getPayload()
    if (!payload?.sub) return null
    return { sub: payload.sub, firstName: payload.given_name || 'there' }
  } catch {
    return null
  }
}
