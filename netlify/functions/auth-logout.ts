import type { Config } from '@netlify/functions'
import { handleLogout } from '../lib/authApi.ts'

export default async function authLogout(req: Request): Promise<Response> {
  return handleLogout(req)
}

export const config: Config = { path: '/api/auth/logout' }
