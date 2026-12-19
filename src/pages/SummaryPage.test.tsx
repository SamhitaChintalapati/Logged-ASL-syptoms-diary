import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { formatDate, todayString, type NewEntry } from '../lib/entries.ts'
import { demoEntries } from '../mocks/demoEntries.ts'
import { installFakeApi } from '../test/fakeApi.ts'

function daysAgo(days: number): string {
  const now = new Date()
  return todayString(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days),
  )
}

const entries: NewEntry[] = [
  { date: daysAgo(3), category: 'Breathing', rating: 1, note: 'Fine' },
  { date: daysAgo(1), category: 'Speech', rating: 5, note: '' },
  { date: daysAgo(10), category: 'Breathing', rating: 4, note: '' },
  {
    date: daysAgo(91),
    category: 'Tiredness',
    rating: 2,
    note: 'Old',
  },
]

async function renderAt(path: string) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('button', { name: 'Sign out' })
  return view
}

let api: ReturnType<typeof installFakeApi>

describe('SummaryPage', () => {
  beforeEach(async () => {
    api = installFakeApi()
    await api.seed(entries)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('opens from the main navigation on any page', async () => {
    for (const path of ['/', '/app', '/app/log']) {
      const { unmount } = await renderAt(path)
      const nav = screen.getByRole('navigation', { name: 'Main' })
      fireEvent.click(within(nav).getByRole('link', { name: 'Visit summary' }))
      expect(
        screen.getByRole('heading', { level: 1, name: /Visit summary/ }),
      ).toBeInTheDocument()
      expect(
        within(nav).getByRole('link', { name: 'Visit summary' }),
      ).toHaveAttribute('aria-current', 'page')
      unmount()
    }
  })

  it('shows the date range, the day it was made and the rating label', async () => {
    await renderAt('/app/summary')
    expect(
      screen.getByText(
        `From ${formatDate(daysAgo(90))} to ${formatDate(daysAgo(0))}. Made on ${formatDate(daysAgo(0))}.`,
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/your own rating,\s+not a clinical score/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('complementary', { name: 'Safety notice' }),
    ).toBeInTheDocument()
  })

  it('says it is loading, then groups the last 90 days by category in order, newest first', async () => {
    api.pause()
    await renderAt('/app/summary')
    expect(await screen.findByText('Loading your summary…')).toBeInTheDocument()
    api.resume()
    await screen.findByRole('region', { name: 'Breathing' })
    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings.map((h) => h.textContent)).toEqual(['Speech', 'Breathing'])

    const breathing = screen.getByRole('region', { name: 'Breathing' })
    const rows = within(breathing).getAllByRole('row').slice(1) // skip header
    expect(rows[0]).toHaveTextContent(
      `${formatDate(daysAgo(3), true)}1 out of 5Fine`,
    )
    expect(rows[1]).toHaveTextContent(
      `${formatDate(daysAgo(10), true)}4 out of 5`,
    )
    expect(screen.queryByText('Old')).not.toBeInTheDocument()
  })

  it('shows only what was logged: no averages, trends or warnings', async () => {
    await renderAt('/app/summary')
    await screen.findAllByRole('table')
    const main = screen.getByRole('main')
    expect(main).not.toHaveTextContent(
      /average|trend|warning|alert|worse|better/i,
    )
    expect(main.innerHTML).not.toMatch(/red-|danger/)
  })

  it('shows a plain message when there is nothing to show', async () => {
    api = installFakeApi()
    await renderAt('/app/summary')
    expect(
      await screen.findByText('No entries in the last 90 days.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('Print opens the browser print dialog', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    await renderAt('/app/summary')
    fireEvent.click(screen.getByRole('button', { name: 'Print' }))
    expect(print).toHaveBeenCalledOnce()
  })

  it('hides the navigation and Print button when printing', async () => {
    await renderAt('/app/summary')
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveClass(
      'print:hidden',
    )
    expect(screen.getByRole('button', { name: 'Print' })).toHaveClass(
      'print:hidden',
    )
  })

  it('shows the 20 demo entries on one summary', async () => {
    api = installFakeApi()
    await api.seed(demoEntries())
    await renderAt('/app/summary')
    const rows = (await screen.findAllByRole('table')).flatMap((table) =>
      within(table).getAllByRole('row').slice(1),
    )
    expect(rows).toHaveLength(20)
  })

  it('shows a friendly error if the entries cannot be loaded', async () => {
    api.fail()
    await renderAt('/app/summary')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'could not be loaded',
    )
  })
})
