import { describe, expect, it } from 'vitest'
import type { Entry } from './entries.ts'
import { summaryGroups, summaryStart } from './summary.ts'

const today = '2026-12-12'

function entry(id: string, date: string, category: Entry['category']): Entry {
  return { id, date, category, rating: 3, note: '' }
}

describe('summaryStart', () => {
  it('is exactly 90 days before today', () => {
    expect(summaryStart(today)).toBe('2026-09-13')
    expect(summaryStart('2026-03-01')).toBe('2025-12-01')
  })
})

describe('summaryGroups', () => {
  it('includes 90 days ago, leaves out 91 days ago and the future', () => {
    const groups = summaryGroups(
      [
        entry('in', '2026-09-13', 'Speech'),
        entry('out', '2026-09-12', 'Speech'),
        entry('future', '2026-12-13', 'Speech'),
        entry('today', today, 'Speech'),
      ],
      today,
    )
    expect(groups[0].entries.map((e) => e.id)).toEqual(['today', 'in'])
  })

  it('uses the fixed category order, leaves out empty ones, newest first', () => {
    const groups = summaryGroups(
      [
        entry('o', '2026-12-01', 'Other'),
        entry('b1', '2026-11-01', 'Breathing'),
        entry('s', '2026-12-01', 'Speech'),
        entry('b2', '2026-12-05', 'Breathing'),
      ],
      today,
    )
    expect(groups.map((g) => g.category)).toEqual([
      'Speech',
      'Breathing',
      'Other',
    ])
    expect(groups[1].entries.map((e) => e.id)).toEqual(['b2', 'b1'])
  })

  it('is empty when nothing is in the last 90 days', () => {
    expect(
      summaryGroups([entry('old', '2025-01-01', 'Speech')], today),
    ).toEqual([])
  })
})
