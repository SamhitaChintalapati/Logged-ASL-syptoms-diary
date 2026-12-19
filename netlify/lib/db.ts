import { neon } from '@neondatabase/serverless'
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from '../../src/db/schema.ts'

let db: ReturnType<typeof drizzle<typeof schema>> | undefined

export function getDb() {
  const url = process.env.DATABASE_URL
  if (!url || !url.startsWith('postgres')) {
    throw new Error('DATABASE_URL is not set')
  }
  db ??= drizzle(neon(url), { schema })
  return db
}

// True when the database answers a trivial query.
export async function checkDatabase(): Promise<boolean> {
  try {
    await getDb().execute(sql`select 1`)
    return true
  } catch {
    return false
  }
}
