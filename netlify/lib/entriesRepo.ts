import { and, asc, count, eq } from 'drizzle-orm'
import type { Entry } from '../../src/lib/entries.ts'
import type { EntryInput } from '../../src/lib/entrySchema.ts'
import type { EntryRepo } from './entryRepoType.ts'
import { entries } from '../../src/db/schema.ts'
import { getDb } from './db.ts'

type Row = typeof entries.$inferSelect

function toEntry(row: Row): Entry {
  return {
    id: row.id,
    date: row.entryDate,
    category: row.category,
    rating: row.rating,
    note: row.note,
  }
}

function toValues(input: EntryInput) {
  return {
    entryDate: input.date,
    category: input.category,
    rating: input.rating,
    note: input.note,
  }
}

export type { EntryRepo }

export const drizzleEntryRepo: EntryRepo = {
  async list(userId) {
    const rows = await getDb()
      .select()
      .from(entries)
      .where(eq(entries.userId, userId))
      .orderBy(asc(entries.createdAt))
    return rows.map(toEntry)
  },

  async count(userId) {
    const [row] = await getDb()
      .select({ total: count() })
      .from(entries)
      .where(eq(entries.userId, userId))
    return row.total
  },

  async get(userId, id) {
    const [row] = await getDb()
      .select()
      .from(entries)
      .where(and(eq(entries.userId, userId), eq(entries.id, id)))
      .limit(1)
    return row && toEntry(row)
  },

  async create(userId, input) {
    const [row] = await getDb()
      .insert(entries)
      .values({ ...toValues(input), userId })
      .returning()
    return toEntry(row)
  },

  async createMany(userId, inputs) {
    if (inputs.length === 0) return []
    const rows = await getDb()
      .insert(entries)
      .values(inputs.map((input) => ({ ...toValues(input), userId })))
      .returning()
    return rows.map(toEntry)
  },

  async update(userId, id, input) {
    const [row] = await getDb()
      .update(entries)
      .set({ ...toValues(input), updatedAt: new Date() })
      .where(and(eq(entries.userId, userId), eq(entries.id, id)))
      .returning()
    return row && toEntry(row)
  },

  async remove(userId, id) {
    const rows = await getDb()
      .delete(entries)
      .where(and(eq(entries.userId, userId), eq(entries.id, id)))
      .returning({ id: entries.id })
    return rows.length > 0
  },
}
