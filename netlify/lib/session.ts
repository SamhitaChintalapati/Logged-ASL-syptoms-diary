import { jwtVerify, SignJWT } from 'jose'

import type { SessionUser } from './authTypes.ts'

export type { SessionUser }

export const SESSION_COOKIE = 'session'
const SEVEN_DAYS = 60 * 60 * 24 * 7

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET ?? ''
  if (secret.length < 32) throw new Error('SESSION_SECRET is not set')
  return new TextEncoder().encode(secret)
}

// The cookie value: a signed token that says who is signed in. It cannot be
// changed without SESSION_SECRET.
export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ name: user.firstName })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.userId)
    .setIssuedAt()
    .setExpirationTime(`${SEVEN_DAYS}s`)
    .sign(secretKey())
}

export async function readSessionToken(
  token: string,
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ['HS256'],
    })
    if (typeof payload.sub !== 'string' || typeof payload.name !== 'string') {
      return null
    }
    return { userId: payload.sub, firstName: payload.name }
  } catch {
    return null
  }
}

// HttpOnly: page scripts cannot read it. Secure: HTTPS only (not on
// localhost). SameSite=Lax: not sent with requests from other sites.
function cookieAttributes(maxAge: number): string {
  const secure = process.env.APP_ENV === 'local' ? '' : '; Secure'
  return `; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=${maxAge}`
}

export function sessionCookie(token: string): string {
  return `${SESSION_COOKIE}=${token}${cookieAttributes(SEVEN_DAYS)}`
}

export function clearedSessionCookie(): string {
  return `${SESSION_COOKIE}=${cookieAttributes(0)}`
}

export function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get('cookie') ?? ''
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=')
  }
  return undefined
}
