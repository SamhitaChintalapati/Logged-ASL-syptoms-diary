import { eq } from 'drizzle-orm'
import { users } from '../../src/db/schema.ts'
import { getDb } from './db.ts'

// WEEK 5 ONLY: there is no sign-in yet, so everyone shares one made-up user,
// "Sam". Week 6 replaces this with requireUser() and the session cookie.
const DEMO_GOOGLE_SUB = 'demo-user-sam'

export async function getDemoUserId(): Promise<string> {
  const db = getDb()
  await db
    .insert(users)
    .values({ googleSub: DEMO_GOOGLE_SUB, firstName: 'Sam' })
    .onConflictDoNothing()
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.googleSub, DEMO_GOOGLE_SUB))
  return user.id
}
