import { vi } from 'vitest'
import type { AuthResult } from '../../netlify/lib/authTypes.ts'
import { handleEntries } from '../../netlify/lib/entriesApi.ts'
import type { Entry, NewEntry } from '../lib/entries.ts'
import { createMemoryRepo } from './memoryRepo.ts'

// Replaces fetch so the pages talk to the real API code and an in-memory
// database. No internet and no real database needed. By default "Sam"
// (user-a) is signed in.
export function installFakeApi({ userId = 'user-a', signedIn = true } = {}) {
  const repo = createMemoryRepo()
  let failing = false
  // While paused, diary requests wait, so tests can see loading messages.
  let paused: Promise<void> | null = null
  let resume = () => {}
  let session = signedIn
  const requireUser = async (): Promise<AuthResult> =>
    session
      ? { ok: true, user: { userId, firstName: 'Sam' } }
      : {
          ok: false,
          response: Response.json(
            { error: 'Please sign in.' },
            { status: 401 },
          ),
        }

  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input), 'http://localhost')
      if (paused && url.pathname.startsWith('/api/entries')) await paused
      if (failing && url.pathname.startsWith('/api/entries')) {
        return Response.json(
          { error: 'Something went wrong.' },
          { status: 500 },
        )
      }
      if (url.pathname === '/api/auth/me') {
        const auth = await requireUser()
        return auth.ok ? Response.json({ firstName: 'Sam' }) : auth.response
      }
      if (url.pathname === '/api/auth/logout') {
        session = false
        return Response.json({ signedOut: true })
      }
      if (url.pathname === '/api/auth/google') {
        session = true
        return Response.json({ firstName: 'Sam' })
      }
      const match = url.pathname.match(/^\/api\/entries(?:\/([^/]+))?$/)
      if (!match) return Response.json({ error: 'Not found' }, { status: 404 })
      const id =
        match[1] === undefined ? undefined : decodeURIComponent(match[1])
      return handleEntries(new Request(url, init), id, { repo, requireUser })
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
    // The requests sent to the diary API (not counting sign-in checks).
    entryRequests: () =>
      fetchMock.mock.calls.filter(([input]) =>
        new URL(String(input), 'http://localhost').pathname.startsWith(
          '/api/entries',
        ),
      ),
    // Holds diary requests until resume() is called.
    pause() {
      paused = new Promise((done) => {
        resume = () => {
          paused = null
          done()
        }
      })
    },
    resume: () => resume(),
    // Ends the session, like a cookie that has expired.
    endSession() {
      session = false
    },
    // Makes every diary request fail, like a server or network problem.
    fail(on = true) {
      failing = on
    },
  }
}
