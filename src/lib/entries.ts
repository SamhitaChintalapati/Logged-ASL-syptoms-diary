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

// Ids are made by the app: a UUID, or "demo-1" for the demo entries.
export function isValidId(id: string): boolean {
  return /^[A-Za-z0-9-]{1,64}$/.test(id)
}

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Entry
  return (
    typeof entry.id === 'string' &&
    isValidId(entry.id) &&
    typeof entry.note === 'string' &&
    Object.keys(validateEntry(entry, '9999-12-31')).length === 0
  )
}

// Reads all entries from local storage. The first time, it starts with the
// made-up demo entries for "Sam, 58". If the browser blocks storage or the
// saved data is broken, it returns an empty diary instead of crashing.
export function loadEntries(storage: Storage = localStorage): Entry[] {
  try {
    const saved = storage.getItem(STORAGE_KEY)
    if (saved === null) {
      const demo = demoEntries()
      storage.setItem(STORAGE_KEY, JSON.stringify(demo))
      return demo
    }
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []
    const seenIds = new Set<string>()
    return (
      parsed
        .filter(isEntry)
        // Each id may appear only once (edit and delete find entries by id).
        .filter((entry) => !seenIds.has(entry.id) && seenIds.add(entry.id))
        // Keep only the fields we know about.
        .map(({ id, date, category, rating, note }) => ({
          id,
          date,
          category,
          rating,
          note,
        }))
    )
  } catch {
    return []
  }
}

// The saved list exactly as stored, including any records the app cannot
// show. Changes start from this, so saving never quietly erases a record.
// Throws if the saved data cannot be read, so we never overwrite it.
function readSaved(storage: Storage): unknown[] {
  const saved = storage.getItem(STORAGE_KEY)
  if (saved === null) return loadEntries(storage) // first time: demo entries
  const parsed: unknown = JSON.parse(saved)
  if (!Array.isArray(parsed)) throw new Error('Saved entries cannot be read')
  return parsed
}

function hasId(value: unknown, id: string): boolean {
  return isEntry(value) && value.id === id
}

// Saves one new entry. Throws if the entry is not valid, so nothing bad is
// ever written to local storage.
export function addEntry(
  entry: NewEntry,
  storage: Storage = localStorage,
): Entry {
  checkEntry(entry)
  const saved: Entry = { ...entry, id: crypto.randomUUID() }
  saveEntries([...readSaved(storage), saved], storage)
  return saved
}

export function getEntry(
  id: string,
  storage: Storage = localStorage,
): Entry | undefined {
  if (!isValidId(id)) return undefined
  return loadEntries(storage).find((entry) => entry.id === id)
}

// Replaces an entry's values, keeping its id and its place in the list.
// Throws if the entry is not valid or does not exist.
export function updateEntry(
  id: string,
  entry: NewEntry,
  storage: Storage = localStorage,
): void {
  checkEntry(entry)
  const saved = readSaved(storage)
  if (!saved.some((item) => hasId(item, id))) {
    throw new Error('Entry not found')
  }
  saveEntries(
    saved.map((item) => (hasId(item, id) ? { ...entry, id } : item)),
    storage,
  )
}

// Removes one entry. Every other saved record is kept exactly as it was.
export function deleteEntry(id: string, storage: Storage = localStorage): void {
  saveEntries(
    readSaved(storage).filter((item) => !hasId(item, id)),
    storage,
  )
}

function checkEntry(entry: NewEntry): void {
  if (Object.keys(validateEntry(entry)).length > 0) {
    throw new Error('Entry is not valid')
  }
}

function saveEntries(entries: unknown[], storage: Storage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

// Newest date first. Entries with the same date: the one saved last comes
// first (new entries are always added to the end of the saved list).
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
