import type { Config, Context } from '@netlify/functions'
import { handleGoogleLogin } from '../lib/authApi.ts'
import { upsertUser } from '../lib/users.ts'
import { verifyGoogleToken, verifyTurnstile } from '../lib/verify.ts'

export default async function authGoogle(
  req: Request,
  context: Context,
): Promise<Response> {
  return handleGoogleLogin(req, context.ip, {
    verifyTurnstile,
    verifyGoogleToken,
    upsertUser,
  })
}

export const config: Config = {
  path: '/api/auth/google',
  // At most 10 sign-in attempts a minute from one visitor.
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
