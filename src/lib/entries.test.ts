import { beforeEach, describe, expect, it } from 'vitest'
import { demoEntries } from '../mocks/demoEntries.ts'
import {
  addEntry,
  deleteEntry,
  getEntry,
  isValidId,
  formatDate,
  loadEntries,
  NOTE_MAX_LENGTH,
  sortNewestFirst,
  STORAGE_KEY,
  todayString,
  updateEntry,
  validateEntry,
  type NewEntry,
} from './entries.ts'

const today = '2026-12-12'
const good: NewEntry = {
  date: today,
  category: 'Speech',
  rating: 3,
  note: '',
}

describe('todayString', () => {
  it('formats the local date as YYYY-MM-DD', () => {
    expect(todayString(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('validateEntry', () => {
  it('accepts a good entry', () => {
    expect(validateEntry(good, today)).toEqual({})
  })

  it('rejects a future date', () => {
    expect(validateEntry({ ...good, date: '2026-12-13' }, today).date).toBe(
      'The date cannot be in the future.',
    )
  })

  it.each(['2026-02-31', '2026-13-01', '12/12/2026'])(
    'rejects the impossible date %s',
    (date) => {
      expect(validateEntry({ ...good, date }, today).date).toBe(
        'Please pick a date.',
      )
    },
  )

  it('rejects a missing or unknown category', () => {
    expect(
      validateEntry({ ...good, category: undefined }, today).category,
    ).toBeDefined()
    expect(
      validateEntry({ ...good, category: 'Mood' as never }, today).category,
    ).toBeDefined()
  })

  it.each([0, 6, 2.5, undefined])('rejects rating %s', (rating) => {
    expect(validateEntry({ ...good, rating }, today).rating).toBeDefined()
  })

  it('rejects a note over the maximum length', () => {
    const note = 'a'.repeat(NOTE_MAX_LENGTH + 1)
    expect(validateEntry({ ...good, note }, today).note).toBeDefined()
    expect(
      validateEntry({ ...good, note: 'a'.repeat(NOTE_MAX_LENGTH) }, today),
    ).toEqual({})
  })
})

describe('local storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts with about 20 made-up demo entries', () => {
    const entries = loadEntries()
    expect(entries).toHaveLength(20)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toHaveLength(20)
  })

  it('keeps an empty diary empty (no demo data added back)', () => {
    localStorage.setItem(STORAGE_KEY, '[]')
    expect(loadEntries()).toEqual([])
  })

  it('demo entries are all valid and within the last 90 days', () => {
    const now = new Date(2026, 11, 12)
    const ninetyDaysAgo = todayString(new Date(2026, 11, 12 - 90))
    for (const entry of demoEntries(now)) {
      expect(validateEntry(entry, today)).toEqual({})
      expect(entry.date >= ninetyDaysAgo).toBe(true)
    }
  })

  it('saves a new entry so it is still there next time', () => {
    localStorage.setItem(STORAGE_KEY, '[]')
    const saved = addEntry({ ...good, date: todayString(), note: 'Slow' })
    expect(loadEntries()).toEqual([saved])
  })

  it('does not write a bad entry to local storage', () => {
    localStorage.setItem(STORAGE_KEY, '[]')
    expect(() => addEntry({ ...good, rating: 9 })).toThrow()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
  })

  it('drops unknown extra fields from stored entries', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'x', ...good, isAdmin: true }]),
    )
    expect(loadEntries()).toEqual([{ id: 'x', ...good }])
  })

  it('keeps only the first entry when two share an id', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'x', ...good },
        { id: 'x', ...good, rating: 5 },
      ]),
    )
    expect(loadEntries()).toEqual([{ id: 'x', ...good }])
  })

  it('returns an empty diary if the browser blocks storage', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError')
      },
    } as unknown as Storage
    expect(loadEntries(blocked)).toEqual([])
  })

  it('ignores broken or invalid stored data', () => {
    localStorage.setItem(STORAGE_KEY, 'not json')
    expect(loadEntries()).toEqual([])
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'x', ...good, rating: 99 }]),
    )
    expect(loadEntries()).toEqual([])
  })
})

describe('sortNewestFirst', () => {
  it('puts newer dates first, then the entry saved last', () => {
    const a = { ...good, id: 'a', date: '2026-11-01' }
    const b = { ...good, id: 'b', date: '2026-12-01' }
    const c = { ...good, id: 'c', date: '2026-11-01' }
    expect(sortNewestFirst([a, b, c]).map((e) => e.id)).toEqual(['b', 'c', 'a'])
  })
})

describe('formatDate', () => {
  it('writes the date in words', () => {
    expect(formatDate('2026-12-12')).toBe('Saturday, 12 December 2026')
    expect(formatDate('2026-12-12', true)).toBe('Sat, 12 Dec 2026')
  })
})

describe('updateEntry and deleteEntry', () => {
  const a = { ...good, id: 'a' }
  const b = { ...good, id: 'b', category: 'Breathing' as const }

  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([a, b]))
  })

  it('finds one entry by id', () => {
    expect(getEntry('b')).toEqual(b)
    expect(getEntry('nope')).toBeUndefined()
  })

  it('updates in place, keeping the id', () => {
    updateEntry('a', { ...good, rating: 5, note: 'Edited' })
    expect(loadEntries()).toEqual([{ ...a, rating: 5, note: 'Edited' }, b])
  })

  it('refuses a bad update or an unknown id, and changes nothing', () => {
    const before = localStorage.getItem(STORAGE_KEY)
    expect(() => updateEntry('a', { ...good, rating: 0 })).toThrow()
    expect(() => updateEntry('nope', good)).toThrow()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before)
  })

  it('deletes only the chosen entry', () => {
    deleteEntry('a')
    expect(loadEntries()).toEqual([b])
    deleteEntry('nope')
    expect(loadEntries()).toEqual([b])
  })
})

describe('saving never erases records the app cannot show', () => {
  const a = { ...good, id: 'a' }
  const broken = { id: 'old', date: 'not a date', rating: 'x' }

  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([broken, a]))
  })

  const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!)

  it('keeps a broken record when adding, editing or deleting', () => {
    expect(loadEntries()).toEqual([a])
    const added = addEntry(good)
    updateEntry('a', { ...good, rating: 4 })
    expect(stored()).toEqual([broken, { ...a, rating: 4 }, added])
    deleteEntry('a')
    expect(stored()).toEqual([broken, added])
  })

  it('refuses to save over saved data it cannot read', () => {
    localStorage.setItem(STORAGE_KEY, 'not json')
    expect(() => addEntry(good)).toThrow()
    expect(() => deleteEntry('a')).toThrow()
    localStorage.setItem(STORAGE_KEY, '{"not":"a list"}')
    expect(() => updateEntry('a', good)).toThrow()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{"not":"a list"}')
  })

  it('does not look up an id with a strange format', () => {
    expect(isValidId('demo-1')).toBe(true)
    expect(isValidId(crypto.randomUUID())).toBe(true)
    expect(isValidId('../a')).toBe(false)
    expect(isValidId('')).toBe(false)
    expect(getEntry('a?x=1')).toBeUndefined()
  })
})
