import type { EntryRepo } from '../../netlify/lib/entryRepoType.ts'
import type { Entry } from '../lib/entries.ts'

// An in-memory stand-in for the database, for tests (no internet needed).
// Like the real one, every function only sees the given user's rows.
export function createMemoryRepo(): EntryRepo & {
  rows: Array<{ userId: string; entry: Entry }>
} {
  const rows: Array<{ userId: string; entry: Entry }> = []
  const own = (userId: string, id: string) =>
    rows.find((row) => row.userId === userId && row.entry.id === id)

  return {
    rows,
    async list(userId) {
      return rows.filter((row) => row.userId === userId).map((row) => row.entry)
    },
    async count(userId) {
      return rows.filter((row) => row.userId === userId).length
    },
    async get(userId, id) {
      return own(userId, id)?.entry
    },
    async create(userId, input) {
      const entry = { id: crypto.randomUUID(), ...input }
      rows.push({ userId, entry })
      return entry
    },
    async createMany(userId, inputs) {
      return Promise.all(inputs.map((input) => this.create(userId, input)))
    },
    async update(userId, id, input) {
      const row = own(userId, id)
      if (!row) return undefined
      row.entry = { id, ...input }
      return row.entry
    },
    async remove(userId, id) {
      const row = own(userId, id)
      if (!row) return false
      rows.splice(rows.indexOf(row), 1)
      return true
    },
  }
}
