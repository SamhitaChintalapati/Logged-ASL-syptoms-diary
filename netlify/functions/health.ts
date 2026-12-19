import type { Config } from '@netlify/functions'
import { checkDatabase } from '../lib/db.ts'

// GET /api/health: a quick public check that the site and its functions are
// running, which environment this is, and whether the database answers.
// It shows no secrets and no user data.
export async function healthResponse(
  isDatabaseUp: () => Promise<boolean>,
): Promise<Response> {
  return Response.json({
    status: 'ok',
    env: process.env.APP_ENV || 'local',
    database: await isDatabaseUp(),
  })
}

export default async function health(): Promise<Response> {
  return healthResponse(checkDatabase)
}

export const config: Config = {
  path: '/api/health',
}
