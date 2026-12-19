// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { verifyTurnstile } from '../lib/verify.ts'

function cloudflareSays(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => Response.json(body, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('verifyTurnstile (Cloudflare is faked, no internet)', () => {
  beforeEach(() => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-secret')
    vi.stubEnv('APP_URL', 'https://dev--example.netlify.app')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('passes when Cloudflare says success for our own site', async () => {
    const fetchMock = cloudflareSays({
      success: true,
      hostname: 'dev--example.netlify.app',
    })
    expect(await verifyTurnstile('token', '203.0.113.1')).toBe(true)
    const body = (
      fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    )[1].body as URLSearchParams
    expect(body.get('secret')).toBe('test-secret')
    expect(body.get('response')).toBe('token')
  })

  it('fails for a token from another site', async () => {
    cloudflareSays({ success: true, hostname: 'evil.example' })
    expect(await verifyTurnstile('token', undefined)).toBe(false)
  })

  it('fails when Cloudflare says no, errors, or replies with nonsense', async () => {
    cloudflareSays({ success: false })
    expect(await verifyTurnstile('token', undefined)).toBe(false)
    cloudflareSays({ error: 'down' }, 500)
    expect(await verifyTurnstile('token', undefined)).toBe(false)
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not json')),
    )
    expect(await verifyTurnstile('token', undefined)).toBe(false)
  })

  it('accepts Cloudflare test keys locally (APP_ENV=local), but not online', async () => {
    cloudflareSays({ success: true, hostname: 'example.com' })
    vi.stubEnv('APP_ENV', 'local')
    expect(await verifyTurnstile('token', undefined)).toBe(true)
    vi.stubEnv('APP_ENV', 'development')
    expect(await verifyTurnstile('token', undefined)).toBe(false)
  })

  it('still fails locally when Cloudflare says no', async () => {
    cloudflareSays({ success: false })
    vi.stubEnv('APP_ENV', 'local')
    expect(await verifyTurnstile('token', undefined)).toBe(false)
  })

  it('fails without a secret key, without asking Cloudflare', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    const fetchMock = cloudflareSays({ success: true })
    expect(await verifyTurnstile('token', undefined)).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
