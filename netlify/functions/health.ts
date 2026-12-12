import type { Config } from '@netlify/functions'

// GET /api/health: a quick public check that the site and its functions are
// running, and which environment this is (development, staging, production).
// It shows no secrets and no user data.
export default async function health(): Promise<Response> {
  return Response.json({ status: 'ok', env: process.env.APP_ENV || 'local' })
}

export const config: Config = {
  path: '/api/health',
}
