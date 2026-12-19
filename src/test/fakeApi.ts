import { vi } from 'vitest'
import { handleEntries } from '../../netlify/lib/entriesApi.ts'
import type { Entry, NewEntry } from '../lib/entries.ts'
import { createMemoryRepo } from './memoryRepo.ts'

// Replaces fetch so the pages talk to the real API code and an in-memory
// database. No internet and no real database needed.
export function installFakeApi({ userId = 'user-a' } = {}) {
  const repo = createMemoryRepo()
  let failing = false

  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (failing) {
        return Response.json(
          { error: 'Something went wrong.' },
          { status: 500 },
        )
      }
      const url = new URL(String(input), 'http://localhost')
      const match = url.pathname.match(/^\/api\/entries(?:\/([^/]+))?$/)
      if (!match) return Response.json({ error: 'Not found' }, { status: 404 })
      const id =
        match[1] === undefined ? undefined : decodeURIComponent(match[1])
      return handleEntries(new Request(url, init), id, {
        repo,
        getUserId: async () => userId,
      })
    },
  )
  vi.stubGlobal('fetch', fetchMock)

  return {
    repo,
    fetchMock,
    // Adds entries for the user, in this order, and returns them with ids.
    async seed(entries: NewEntry[]): Promise<Entry[]> {
      const saved: Entry[] = []
      for (const entry of entries) saved.push(await repo.create(userId, entry))
      return saved
    },
    entries: () => repo.list(userId),
    // Makes every request fail, like a server or network problem.
    fail(on = true) {
      failing = on
    },
  }
}
