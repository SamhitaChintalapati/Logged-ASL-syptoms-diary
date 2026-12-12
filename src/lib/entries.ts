import { demoEntries } from '../mocks/demoEntries.ts'

export const CATEGORIES = [
  'Speech',
  'Swallowing',
  'Breathing',
  'Hands and arms',
  'Legs and walking',
  'Tiredness',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]

export const RATINGS = [1, 2, 3, 4, 5] as const

export const NOTE_MAX_LENGTH = 280

export const STORAGE_KEY = 'logged.entries'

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
function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return todayString(new Date(year, month - 1, day)) === value
}

export type EntryErrors = Partial<Record<keyof NewEntry, string>>

// Checks an entry before it is saved. Returns an empty object when it is OK.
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

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Entry
  return (
    typeof entry.id === 'string' &&
    typeof entry.note === 'string' &&
    Object.keys(validateEntry(entry, '9999-12-31')).length === 0
  )
}

// Reads all entries from local storage. The first time, it starts with the
// made-up demo entries for "Sam, 58".
export function loadEntries(storage: Storage = localStorage): Entry[] {
  const saved = storage.getItem(STORAGE_KEY)
  if (saved === null) {
    const demo = demoEntries()
    storage.setItem(STORAGE_KEY, JSON.stringify(demo))
    return demo
  }
  try {
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []
    // Keep only the fields we know about.
    return parsed
      .filter(isEntry)
      .map(({ id, date, category, rating, note }) => ({
        id,
        date,
        category,
        rating,
        note,
      }))
  } catch {
    return []
  }
}

// Saves one new entry. Throws if the entry is not valid, so nothing bad is
// ever written to local storage.
export function addEntry(
  entry: NewEntry,
  storage: Storage = localStorage,
): Entry {
  if (Object.keys(validateEntry(entry)).length > 0) {
    throw new Error('Entry is not valid')
  }
  const saved: Entry = { ...entry, id: crypto.randomUUID() }
  const entries = [...loadEntries(storage), saved]
  storage.setItem(STORAGE_KEY, JSON.stringify(entries))
  return saved
}
