import type { Entry } from '../../src/lib/entries.ts'
import type { EntryInput } from '../../src/lib/entrySchema.ts'

// Every function takes the signed-in user's id and only ever touches that
// user's rows.
export type EntryRepo = {
  list(userId: string): Promise<Entry[]>
  count(userId: string): Promise<number>
  get(userId: string, id: string): Promise<Entry | undefined>
  create(userId: string, input: EntryInput): Promise<Entry>
  createMany(userId: string, inputs: EntryInput[]): Promise<Entry[]>
  update(
    userId: string,
    id: string,
    input: EntryInput,
  ): Promise<Entry | undefined>
  remove(userId: string, id: string): Promise<boolean>
}
