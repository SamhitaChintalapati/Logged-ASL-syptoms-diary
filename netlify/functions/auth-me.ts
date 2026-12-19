import type { Config } from '@netlify/functions'
import { requireUser } from '../lib/auth.ts'
import { handleMe } from '../lib/authApi.ts'

export default async function authMe(req: Request): Promise<Response> {
  return handleMe(req, requireUser)
}

export const config: Config = { path: '/api/auth/me' }
