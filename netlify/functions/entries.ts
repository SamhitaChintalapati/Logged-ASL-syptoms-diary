import type { Config, Context } from '@netlify/functions'
import { requireUser } from '../lib/auth.ts'
import { handleEntries } from '../lib/entriesApi.ts'
import { drizzleEntryRepo } from '../lib/entriesRepo.ts'

export default async function entries(
  req: Request,
  context: Context,
): Promise<Response> {
  return handleEntries(req, context.params.id, {
    repo: drizzleEntryRepo,
    requireUser,
  })
}

export const config: Config = {
  path: ['/api/entries', '/api/entries/:id'],
  // At most 60 requests a minute from one visitor.
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
