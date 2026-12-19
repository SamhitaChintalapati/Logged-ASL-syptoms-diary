import { describe, expect, it } from 'vitest'
import { demoEntries } from '../mocks/demoEntries.ts'
import {
  formatDate,
  isValidId,
  NOTE_MAX_LENGTH,
  sortNewestFirst,
  todayString,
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

describe('demo entries', () => {
  it('are 20 valid made-up entries within the last 90 days', () => {
    const now = new Date(2026, 11, 12)
    const ninetyDaysAgo = todayString(new Date(2026, 11, 12 - 90))
    const entries = demoEntries(now)
    expect(entries).toHaveLength(20)
    for (const entry of entries) {
      expect(validateEntry(entry, today)).toEqual({})
      expect(entry.date >= ninetyDaysAgo).toBe(true)
    }
  })
})

describe('isValidId', () => {
  it('accepts a UUID and nothing else', () => {
    expect(isValidId(crypto.randomUUID())).toBe(true)
    expect(isValidId('demo-1')).toBe(false)
    expect(isValidId('../a')).toBe(false)
    expect(isValidId('')).toBe(false)
  })
})
