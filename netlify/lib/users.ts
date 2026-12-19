import { users } from '../../src/db/schema.ts'
import { getDb } from './db.ts'

// Finds or creates the user for a Google account. We store only Google's id
// (sub), the first name and when the account was created.
export async function upsertUser(
  googleSub: string,
  firstName: string,
): Promise<string> {
  const [user] = await getDb()
    .insert(users)
    .values({ googleSub, firstName })
    .onConflictDoUpdate({ target: users.googleSub, set: { firstName } })
    .returning({ id: users.id })
  return user.id
}
