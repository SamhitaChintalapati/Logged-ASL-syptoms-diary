import {
  CATEGORIES,
  sortNewestFirst,
  todayString,
  type Category,
  type Entry,
} from './entries.ts'

export const SUMMARY_DAYS = 90

// The first date in the summary: exactly 90 days before today.
export function summaryStart(today: string): string {
  const [year, month, day] = today.split('-').map(Number)
  return todayString(new Date(year, month - 1, day - SUMMARY_DAYS))
}

export type SummaryGroup = { category: Category; entries: Entry[] }

// Entries from the last 90 days (none from the future), grouped by category
// in the fixed category order, newest first. Empty categories are left out.
export function summaryGroups(entries: Entry[], today: string): SummaryGroup[] {
  const start = summaryStart(today)
  const inWindow = sortNewestFirst(entries).filter(
    (entry) => entry.date >= start && entry.date <= today,
  )
  return CATEGORIES.map((category) => ({
    category,
    entries: inWindow.filter((entry) => entry.category === category),
  })).filter((group) => group.entries.length > 0)
}
