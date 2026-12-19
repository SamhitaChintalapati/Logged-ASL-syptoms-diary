import { z } from 'zod'
import { CATEGORIES, NOTE_MAX_LENGTH } from './categories.ts'

// The one rule for what an entry may contain. The server uses it on every
// request; unknown fields are rejected.
export const entryInputSchema = z.strictObject({
  date: z.iso
    .date()
    // Allow "tomorrow" in UTC: in some time zones the user's today is
    // already tomorrow on the server.
    .refine(
      (date) => date <= daysFromTodayUtc(1),
      'The date cannot be in the future.',
    ),
  category: z.enum(CATEGORIES),
  rating: z.int().min(1).max(5),
  note: z.string().trim().max(NOTE_MAX_LENGTH).default(''),
})

export type EntryInput = z.infer<typeof entryInputSchema>

function daysFromTodayUtc(days: number): string {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
