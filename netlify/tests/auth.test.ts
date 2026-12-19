// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { requireUser } from '../lib/auth.ts'
import { handleGoogleLogin, handleLogout, handleMe } from '../lib/authApi.ts'
import { handleEntries } from '../lib/entriesApi.ts'
import { createSessionToken } from '../lib/session.ts'
import { createMemoryRepo } from '../../src/test/memoryRepo.ts'
import type { GoogleCheck } from '../lib/verify.ts'
import type { Entry } from '../../src/lib/entries.ts'

const APP_URL = 'https://dev--example.netlify.app'
const alice = { userId: 'user-a', firstName: 'Alice' }
const bob = { userId: 'user-b', firstName: 'Bob' }

function request(
  method: string,
  {
    cookie,
    origin = APP_URL,
    body,
  }: {
    cookie?: string
    origin?: string | null
    body?: unknown
  } = {},
) {
  const headers = new Headers()
  if (cookie) headers.set('cookie', cookie)
  if (origin) headers.set('origin', origin)
  return new Request(`${APP_URL}/api/test`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function cookieFor(user: typeof alice) {
  return `session=${await createSessionToken(user)}`
}

beforeEach(() => {
  vi.stubEnv('SESSION_SECRET', 'test-secret-that-is-at-least-32-characters')
  vi.stubEnv('APP_URL', APP_URL)
  vi.stubEnv('APP_ENV', 'development')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('requireUser', () => {
  it('returns the signed-in user from a valid session cookie', async () => {
    const auth = await requireUser(
      request('GET', { cookie: await cookieFor(alice) }),
    )
    expect(auth).toEqual({ ok: true, user: alice })
  })

  it('says 401 without a cookie', async () => {
    const auth = await requireUser(request('GET'))
    expect(auth.ok).toBe(false)
    if (!auth.ok) expect(auth.response.status).toBe(401)
  })

  it('says 401 for a changed (tampered) cookie', async () => {
    const cookie = await cookieFor(alice)
    const tampered = cookie.slice(0, -4) + 'AAAA'
    const auth = await requireUser(request('GET', { cookie: tampered }))
    expect(auth.ok).toBe(false)
  })

  it('says 401 for a cookie signed with another secret', async () => {
    const cookie = await cookieFor(alice)
    vi.stubEnv('SESSION_SECRET', 'a-different-secret-that-is-32-characters')
    expect((await requireUser(request('GET', { cookie }))).ok).toBe(false)
  })

  it('says 401 for an expired session', async () => {
    vi.useFakeTimers()
    const cookie = await cookieFor(alice)
    vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000) // 8 days later
    const auth = await requireUser(request('GET', { cookie }))
    vi.useRealTimers()
    expect(auth.ok).toBe(false)
  })

  it.each(['POST', 'PATCH', 'DELETE'])(
    'says 403 for %s from another site, or with no Origin',
    async (method) => {
      const cookie = await cookieFor(alice)
      for (const origin of ['https://evil.example', null]) {
        const auth = await requireUser(request(method, { cookie, origin }))
        expect(auth.ok).toBe(false)
        if (!auth.ok) expect(auth.response.status).toBe(403)
      }
      expect((await requireUser(request(method, { cookie }))).ok).toBe(true)
    },
  )
})

describe('session cookie', () => {
  const fakes = {
    verifyTurnstile: vi.fn(async () => true),
    verifyGoogleToken: vi.fn(async (): Promise<GoogleCheck> => ({
      ok: true,
      profile: { sub: 'google-123', firstName: 'Alice' },
    })),
    upsertUser: vi.fn(async () => 'user-a'),
  }
  const login = (
    body: unknown = { credential: 'id-token', turnstileToken: 'ok' },
  ) => handleGoogleLogin(request('POST', { body }), '203.0.113.1', fakes)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('is HttpOnly, Secure, SameSite=Lax, Path=/ and lasts 7 days', async () => {
    const response = await login()
    expect(response.status).toBe(200)
    const cookie = response.headers.get('set-cookie')!
    expect(cookie).toMatch(/^session=[\w-]+\.[\w-]+\.[\w-]+;/)
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('SameSite=Lax')
    expect(cookie).toContain('Path=/')
    expect(cookie).toContain('Max-Age=604800')
    expect(await response.json()).toEqual({ firstName: 'Alice' })
  })

  it('is not Secure when APP_ENV=local (http://localhost)', async () => {
    vi.stubEnv('APP_ENV', 'local')
    const cookie = (await login()).headers.get('set-cookie')!
    expect(cookie).not.toContain('Secure')
  })

  it('stores only the Google id and first name', async () => {
    await login()
    expect(fakes.upsertUser).toHaveBeenCalledWith('google-123', 'Alice')
  })
})

describe('POST /api/auth/google', () => {
  const fakes = () => ({
    verifyTurnstile: vi.fn(async () => true),
    verifyGoogleToken: vi.fn(async (): Promise<GoogleCheck> => ({
      ok: true,
      profile: { sub: 'g', firstName: 'Alice' },
    })),
    upsertUser: vi.fn(async () => 'user-a'),
  })
  const body = { credential: 'id-token', turnstileToken: 'ok' }

  it('checks Turnstile first: a failed bot check never reaches Google', async () => {
    const deps = fakes()
    deps.verifyTurnstile.mockResolvedValue(false)
    const response = await handleGoogleLogin(
      request('POST', { body }),
      undefined,
      deps,
    )
    expect(response.status).toBe(403)
    expect(deps.verifyGoogleToken).not.toHaveBeenCalled()
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  it('says 401 and sets no cookie when Google rejects the token', async () => {
    const deps = fakes()
    deps.verifyGoogleToken.mockResolvedValue({ ok: false, reason: 'audience' })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const response = await handleGoogleLogin(
      request('POST', { body }),
      undefined,
      deps,
    )
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({
      error: 'Google sign-in failed. Please try again.',
      reason: 'audience',
    })
    expect(deps.upsertUser).not.toHaveBeenCalled()
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  it.each([
    ['no body', undefined],
    ['a missing Turnstile token', { credential: 'id-token' }],
    ['an extra field', { ...body, admin: true }],
  ])('says 400 for %s', async (_, badBody) => {
    const deps = fakes()
    const response = await handleGoogleLogin(
      request('POST', { body: badBody }),
      undefined,
      deps,
    )
    expect(response.status).toBe(400)
    expect(deps.verifyTurnstile).not.toHaveBeenCalled()
  })

  it('says 403 when the request comes from another site', async () => {
    const deps = fakes()
    const response = await handleGoogleLogin(
      request('POST', { body, origin: 'https://evil.example' }),
      undefined,
      deps,
    )
    expect(response.status).toBe(403)
    expect(deps.verifyTurnstile).not.toHaveBeenCalled()
  })
})

describe('GET /api/auth/me and POST /api/auth/logout', () => {
  it('me returns the first name, or 401 when signed out', async () => {
    const signedIn = await handleMe(
      request('GET', { cookie: await cookieFor(alice) }),
      requireUser,
    )
    expect(await signedIn.json()).toEqual({ firstName: 'Alice' })
    expect((await handleMe(request('GET'), requireUser)).status).toBe(401)
  })

  it('logout clears the cookie', async () => {
    const response = handleLogout(request('POST'))
    expect(response.status).toBe(200)
    expect(response.headers.get('set-cookie')).toMatch(/^session=;.*Max-Age=0/)
  })

  it('logout from another site is refused', () => {
    expect(
      handleLogout(request('POST', { origin: 'https://evil.example' })).status,
    ).toBe(403)
  })
})

describe('two users, with real session cookies', () => {
  it('user B cannot read, change or delete user A’s data', async () => {
    const repo = createMemoryRepo()
    const deps = { repo, requireUser }
    const asUser = async (
      user: typeof alice,
      method: string,
      id?: string,
      body?: unknown,
    ) =>
      handleEntries(
        request(method, { cookie: await cookieFor(user), body }),
        id,
        deps,
      )
    const entry = {
      date: '2026-11-01',
      category: 'Speech',
      rating: 3,
      note: 'A',
    }

    const created = await asUser(alice, 'POST', undefined, entry)
    expect(created.status).toBe(201)
    const { id } = (await created.json()) as Entry

    expect(await (await asUser(bob, 'GET')).json()).toEqual([])
    expect((await asUser(bob, 'GET', id)).status).toBe(404)
    expect(
      (await asUser(bob, 'PATCH', id, { ...entry, rating: 1 })).status,
    ).toBe(404)
    expect((await asUser(bob, 'DELETE', id)).status).toBe(404)

    expect(await (await asUser(alice, 'GET', id)).json()).toMatchObject(entry)
    expect(await (await asUser(alice, 'GET')).json()).toHaveLength(1)
  })

  it('nobody signed in gets 401 from the entries API', async () => {
    const response = await handleEntries(request('GET'), undefined, {
      repo: createMemoryRepo(),
      requireUser,
    })
    expect(response.status).toBe(401)
  })
})

describe('Google failure reason', () => {
  it('is hidden in production', async () => {
    vi.stubEnv('APP_ENV', 'production')
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const response = await handleGoogleLogin(
      request('POST', { body: { credential: 'x', turnstileToken: 'ok' } }),
      undefined,
      {
        verifyTurnstile: async () => true,
        verifyGoogleToken: async () => ({ ok: false, reason: 'audience' }),
        upsertUser: async () => 'user-a',
      },
    )
    expect(await response.json()).toEqual({
      error: 'Google sign-in failed. Please try again.',
    })
  })
})
