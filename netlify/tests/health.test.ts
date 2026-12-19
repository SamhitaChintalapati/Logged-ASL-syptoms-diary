// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import health, { config } from '../functions/health.ts'

describe('GET /api/health', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is served at /api/health', () => {
    expect(config.path).toBe('/api/health')
  })

  it('says ok and the environment from APP_ENV', async () => {
    vi.stubEnv('APP_ENV', 'staging')
    const response = await health()
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')
    expect(await response.json()).toEqual({ status: 'ok', env: 'staging' })
  })

  it('says "local" when APP_ENV is not set', async () => {
    vi.stubEnv('APP_ENV', '')
    expect(await (await health()).json()).toEqual({
      status: 'ok',
      env: 'local',
    })
  })
})
