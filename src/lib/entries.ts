import {
  CATEGORIES,
  NOTE_MAX_LENGTH,
  RATINGS,
  type Category,
} from './categories.ts'

export { CATEGORIES, NOTE_MAX_LENGTH, RATINGS }
export type { Category }

export type Entry = {
  id: string
  date: string // YYYY-MM-DD, the user's local date
  category: Category
  rating: number // 1 to 5, the user's own rating, not a clinical score
  note: string
}

export type NewEntry = Omit<Entry, 'id'>

// Today's date as YYYY-MM-DD in the user's own time zone.
export function todayString(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// True for a real calendar date written as YYYY-MM-DD (so not 2026-02-31).
export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return todayString(new Date(year, month - 1, day)) === value
}

export type EntryErrors = Partial<Record<keyof NewEntry, string>>

// Checks an entry in the browser before it is sent, so the form can show a
// message next to each field. The server checks again with Zod.
export function validateEntry(
  entry: Partial<NewEntry>,
  today: string = todayString(),
): EntryErrors {
  const errors: EntryErrors = {}

  if (!entry.date || !isRealDate(entry.date)) {
    errors.date = 'Please pick a date.'
  } else if (entry.date > today) {
    errors.date = 'The date cannot be in the future.'
  }

  if (!entry.category || !CATEGORIES.includes(entry.category)) {
    errors.category = 'Please pick a category.'
  }

  if (
    typeof entry.rating !== 'number' ||
    !(RATINGS as readonly number[]).includes(entry.rating)
  ) {
    errors.rating = 'Please pick a rating from 1 to 5.'
  }

  if (typeof entry.note === 'string' && entry.note.length > NOTE_MAX_LENGTH) {
    errors.note = `The note can be at most ${NOTE_MAX_LENGTH} characters.`
  }

  return errors
}

// Entry ids are UUIDs made by the database.
export function isValidId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id,
  )
}

// Newest date first. Entries with the same date: the one saved last comes
// first (the API lists entries in the order they were saved).
export function sortNewestFirst(entries: Entry[]): Entry[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) =>
      a.entry.date === b.entry.date
        ? b.index - a.index
        : b.entry.date.localeCompare(a.entry.date),
    )
    .map(({ entry }) => entry)
}

// A YYYY-MM-DD date in words, for example "Saturday, 12 December 2026",
// or "Sat, 12 Dec 2026" when short is true.
export function formatDate(date: string, short = false): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    weekday: short ? 'short' : 'long',
    day: 'numeric',
    month: short ? 'short' : 'long',
    year: 'numeric',
  })
}
