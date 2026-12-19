// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { config, healthResponse } from '../functions/health.ts'

describe('GET /api/health', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is served at /api/health', () => {
    expect(config.path).toBe('/api/health')
  })

  it('says ok, the environment and whether the database answers', async () => {
    vi.stubEnv('APP_ENV', 'staging')
    const response = await healthResponse(async () => true)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')
    expect(await response.json()).toEqual({
      status: 'ok',
      env: 'staging',
      database: true,
    })
  })

  it('says "local" when APP_ENV is not set, and database false when down', async () => {
    vi.stubEnv('APP_ENV', '')
    const response = await healthResponse(async () => false)
    expect(await response.json()).toEqual({
      status: 'ok',
      env: 'local',
      database: false,
    })
  })
})
