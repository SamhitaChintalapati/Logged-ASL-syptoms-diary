import type { Config, Context } from '@netlify/functions'
import { getDemoUserId } from '../lib/demoUser.ts'
import { handleEntries } from '../lib/entriesApi.ts'
import { drizzleEntryRepo } from '../lib/entriesRepo.ts'

export default async function entries(
  req: Request,
  context: Context,
): Promise<Response> {
  return handleEntries(req, context.params.id, {
    repo: drizzleEntryRepo,
    getUserId: getDemoUserId,
  })
}

export const config: Config = {
  path: ['/api/entries', '/api/entries/:id'],
}
