import { isValidId } from '../../src/lib/entries.ts'
import { entryInputSchema } from '../../src/lib/entrySchema.ts'
import { demoEntries } from '../../src/mocks/demoEntries.ts'
import type { AuthResult } from './authTypes.ts'
import type { EntryRepo } from './entryRepoType.ts'

export type EntriesDeps = {
  repo: EntryRepo
  // Who is signed in? (401 if nobody, 403 for changes from another site.)
  requireUser: (req: Request) => Promise<AuthResult>
}

// Keeps one person from filling the shared test database.
export const MAX_ENTRIES_PER_USER = 2000

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status })
}

const notFound = () => json({ error: 'Entry not found.' }, 404)

// /api/entries        GET list, POST create
// /api/entries/demo   POST add the made-up demo entries
// /api/entries/:id    GET one, PATCH update, DELETE
export async function handleEntries(
  req: Request,
  id: string | undefined,
  { repo, requireUser }: EntriesDeps,
): Promise<Response> {
  try {
    const auth = await requireUser(req)
    if (!auth.ok) return auth.response
    const { userId } = auth.user

    if (id === undefined) {
      if (req.method === 'GET') return json(await repo.list(userId))
      if (req.method === 'POST') {
        const input = await readInput(req)
        if (!input.success) return json({ error: input.error }, 400)
        if ((await repo.count(userId)) >= MAX_ENTRIES_PER_USER) {
          return json({ error: 'Your diary is full (2000 entries).' }, 400)
        }
        return json(await repo.create(userId, input.data), 201)
      }
      return json({ error: 'Method not allowed.' }, 405)
    }

    if (id === 'demo' && req.method === 'POST') {
      if ((await repo.count(userId)) > 0) {
        return json(
          { error: 'Demo entries can only be added to an empty diary.' },
          400,
        )
      }
      const demo = demoEntries().map(({ date, category, rating, note }) => ({
        date,
        category,
        rating,
        note,
      }))
      return json(await repo.createMany(userId, demo), 201)
    }

    if (!isValidId(id)) return notFound()

    if (req.method === 'GET') {
      const entry = await repo.get(userId, id)
      return entry ? json(entry) : notFound()
    }
    if (req.method === 'PATCH') {
      const input = await readInput(req)
      if (!input.success) return json({ error: input.error }, 400)
      const entry = await repo.update(userId, id, input.data)
      return entry ? json(entry) : notFound()
    }
    if (req.method === 'DELETE') {
      return (await repo.remove(userId, id))
        ? json({ deleted: true })
        : notFound()
    }
    return json({ error: 'Method not allowed.' }, 405)
  } catch (error) {
    // Log only the kind of error, never the request body (health data).
    console.error('entries API failed:', (error as Error).name)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
}

async function readInput(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return { success: false as const, error: 'The request is not valid JSON.' }
  }
  const result = entryInputSchema.safeParse(body)
  return result.success
    ? { success: true as const, data: result.data }
    : {
        success: false as const,
        error: result.error.issues[0]?.message ?? 'The entry is not valid.',
      }
}
