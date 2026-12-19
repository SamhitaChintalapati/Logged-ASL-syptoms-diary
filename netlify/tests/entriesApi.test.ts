// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { config } from '../functions/entries.ts'
import { handleEntries, MAX_ENTRIES_PER_USER } from '../lib/entriesApi.ts'
import { config as googleConfig } from '../functions/auth-google.ts'
import { createMemoryRepo } from '../../src/test/memoryRepo.ts'
import type { Entry } from '../../src/lib/entries.ts'
import type { AuthResult } from '../lib/authTypes.ts'

const good = { date: '2026-11-01', category: 'Speech', rating: 3, note: 'Slow' }

let repo: ReturnType<typeof createMemoryRepo>

// A stand-in for requireUser(): signed in as userId, or 401 when null.
function signedInAs(userId: string | null) {
  return async (): Promise<AuthResult> =>
    userId
      ? { ok: true, user: { userId, firstName: 'Test' } }
      : {
          ok: false,
          response: Response.json(
            { error: 'Please sign in.' },
            { status: 401 },
          ),
        }
}

// Calls the API as the given user (null = not signed in).
function call(
  userId: string | null,
  method: string,
  id?: string,
  body?: unknown,
) {
  const req = new Request('http://localhost/api/entries', {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return handleEntries(req, id, { repo, requireUser: signedInAs(userId) })
}

beforeEach(() => {
  repo = createMemoryRepo()
})

describe('/api/entries', () => {
  it('is served at /api/entries and /api/entries/:id', () => {
    expect(config.path).toEqual(['/api/entries', '/api/entries/:id'])
  })

  it('says 401 when nobody is signed in, and touches nothing', async () => {
    for (const method of ['GET', 'POST', 'PATCH', 'DELETE']) {
      const body = method === 'GET' ? undefined : good
      const response = await call(null, method, undefined, body)
      expect(response.status).toBe(401)
    }
    expect(repo.rows).toHaveLength(0)
  })

  it('creates an entry (201) and lists it (200)', async () => {
    const created = await call('a', 'POST', undefined, good)
    expect(created.status).toBe(201)
    const entry = await created.json()
    expect(entry).toMatchObject(good)

    const list = await call('a', 'GET')
    expect(list.status).toBe(200)
    expect(await list.json()).toEqual([entry])
  })

  it.each([
    ['an unknown category', { ...good, category: 'Mood' }],
    ['a rating of 6', { ...good, rating: 6 }],
    ['a rating of 2.5', { ...good, rating: 2.5 }],
    ['an impossible date', { ...good, date: '2026-02-31' }],
    ['a future date', { ...good, date: '2999-01-01' }],
    ['a note over 280 characters', { ...good, note: 'a'.repeat(281) }],
    ['an extra field', { ...good, userId: 'b' }],
    ['a missing field', { date: good.date, rating: 3 }],
  ])('rejects %s with 400 and saves nothing', async (_, body) => {
    const response = await call('a', 'POST', undefined, body)
    expect(response.status).toBe(400)
    expect(((await response.json()) as { error: string }).error).toEqual(
      expect.any(String),
    )
    expect(repo.rows).toHaveLength(0)
  })

  it('rejects a body that is not JSON with 400', async () => {
    const req = new Request('http://localhost/api/entries', {
      method: 'POST',
      body: 'not json',
    })
    const response = await handleEntries(req, undefined, {
      repo,
      requireUser: signedInAs('a'),
    })
    expect(response.status).toBe(400)
  })

  it('gets, updates and deletes one entry by id', async () => {
    const { id } = (await (
      await call('a', 'POST', undefined, good)
    ).json()) as Entry

    expect(await (await call('a', 'GET', id)).json()).toMatchObject(good)

    const updated = await call('a', 'PATCH', id, { ...good, rating: 5 })
    expect(updated.status).toBe(200)
    expect(await updated.json()).toMatchObject({ id, rating: 5 })

    const deleted = await call('a', 'DELETE', id)
    expect(deleted.status).toBe(200)
    expect(await (await call('a', 'GET', id)).json()).toEqual({
      error: 'Entry not found.',
    })
  })

  it('says 404 for an unknown or badly formed id', async () => {
    expect((await call('a', 'GET', crypto.randomUUID())).status).toBe(404)
    expect((await call('a', 'DELETE', '../etc')).status).toBe(404)
  })

  it('adds the 20 made-up demo entries for the signed-in user', async () => {
    const response = await call('a', 'POST', 'demo')
    expect(response.status).toBe(201)
    expect(await response.json()).toHaveLength(20)
    expect(await repo.list('a')).toHaveLength(20)
    expect(await repo.list('b')).toHaveLength(0)
  })

  it('answers 500 with a short, safe message when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    repo.list = async () => {
      throw new Error('connection refused at secret-host:5432')
    }
    const response = await call('a', 'GET')
    expect(response.status).toBe(500)
    expect(JSON.stringify(await response.json())).not.toMatch(/secret|5432/)
  })
})

describe('two users', () => {
  it('user B cannot read, change or delete user A’s entries', async () => {
    const { id } = (await (
      await call('a', 'POST', undefined, good)
    ).json()) as Entry

    // B's list is empty, and A's entry is "not found" for B.
    expect(await (await call('b', 'GET')).json()).toEqual([])
    expect((await call('b', 'GET', id)).status).toBe(404)
    expect((await call('b', 'PATCH', id, { ...good, rating: 1 })).status).toBe(
      404,
    )
    expect((await call('b', 'DELETE', id)).status).toBe(404)

    // A's entry is unchanged.
    expect(await (await call('a', 'GET', id)).json()).toMatchObject(good)
  })
})

describe('limits', () => {
  it('adds demo entries only to an empty diary', async () => {
    expect((await call('a', 'POST', 'demo')).status).toBe(201)
    const again = await call('a', 'POST', 'demo')
    expect(again.status).toBe(400)
    expect(await repo.list('a')).toHaveLength(20)
  })

  it('refuses new entries when the diary is full', async () => {
    repo.count = async () => MAX_ENTRIES_PER_USER
    const response = await call('a', 'POST', undefined, good)
    expect(response.status).toBe(400)
    expect(repo.rows).toHaveLength(0)
  })

  it('has rate limits on the entries and sign-in functions', () => {
    expect(config.rateLimit).toMatchObject({ windowLimit: 60, windowSize: 60 })
    expect(googleConfig.rateLimit).toMatchObject({ windowLimit: 10 })
  })
})
