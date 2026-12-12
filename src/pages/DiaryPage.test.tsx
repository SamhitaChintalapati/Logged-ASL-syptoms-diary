import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import {
  CATEGORIES,
  loadEntries,
  STORAGE_KEY,
  type Entry,
} from '../lib/entries.ts'

function store(entries: Entry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

function shownItems() {
  return within(
    screen.getByRole('list', { name: 'Diary entries' }),
  ).getAllByRole('listitem')
}

const entries: Entry[] = [
  { id: 'a', date: '2026-11-01', category: 'Speech', rating: 2, note: 'Slow' },
  { id: 'b', date: '2026-12-01', category: 'Breathing', rating: 4, note: '' },
  { id: 'c', date: '2026-11-01', category: 'Breathing', rating: 1, note: '' },
]

describe('DiaryPage', () => {
  beforeEach(() => {
    store(entries)
  })

  it('shows every entry, newest first, and same-day entries saved last first', () => {
    renderAt('/app')
    const items = shownItems()
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('1 December 2026')
    expect(items[1]).toHaveTextContent('Breathing') // c was saved after a
    expect(items[2]).toHaveTextContent('Speech')
  })

  it('shows date, category, labelled rating and note', () => {
    renderAt('/app')
    const last = shownItems()[2]
    expect(last).toHaveTextContent('Sunday, 1 November 2026')
    expect(last).toHaveTextContent('Speech')
    expect(last).toHaveTextContent(
      '2 out of 5 (your own rating, not a clinical score)',
    )
    expect(last).toHaveTextContent('Slow')
  })

  it('shows nothing extra for an entry without a note', () => {
    renderAt('/app')
    const first = shownItems()[0]
    expect(first).not.toHaveTextContent('undefined')
    expect(first.querySelectorAll('p')).toHaveLength(3)
  })

  it('shows a plain message when there are no entries', () => {
    store([])
    renderAt('/app')
    expect(screen.getByText(/No entries yet/)).toBeInTheDocument()
    expect(
      screen.queryByRole('list', { name: 'Diary entries' }),
    ).not.toBeInTheDocument()
  })

  it('shows the made-up demo entries the first time', () => {
    localStorage.clear()
    renderAt('/app')
    expect(shownItems()).toHaveLength(20)
  })

  it('has a labelled filter with All plus the seven categories, set to All', () => {
    renderAt('/app')
    const filter = screen.getByLabelText('Show category')
    expect(filter).toHaveValue('All')
    const options = within(filter).getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'All',
      ...CATEGORIES,
    ])
  })

  it('filters by category and back to All without changing any entry', () => {
    renderAt('/app')
    const filter = screen.getByLabelText('Show category')

    fireEvent.change(filter, { target: { value: 'Breathing' } })
    expect(shownItems()).toHaveLength(2)
    expect(shownItems()[0]).toHaveTextContent('1 December 2026')
    expect(screen.getByRole('status', { name: 'Filter' })).toHaveTextContent(
      'Showing only Breathing: 2 entries.',
    )

    fireEvent.change(filter, { target: { value: 'All' } })
    expect(shownItems()).toHaveLength(3)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(entries))
  })

  it('says so when a category has no entries, and the filter still works', () => {
    renderAt('/app')
    fireEvent.change(screen.getByLabelText('Show category'), {
      target: { value: 'Tiredness' },
    })
    expect(screen.getByText(/No entries for Tiredness yet/)).toBeInTheDocument()
    expect(screen.getByLabelText('Show category')).toBeEnabled()
  })

  it('asks "Are you sure?" and names the entry before deleting', () => {
    renderAt('/app')
    fireEvent.click(
      screen.getByRole('button', { name: /^Delete Speech entry/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Are you sure?' })
    expect(dialog).toHaveAccessibleDescription(
      'This deletes the Speech entry from Sunday, 1 November 2026. You cannot undo this.',
    )
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect(loadEntries()).toEqual(entries)
  })

  it('deletes only that entry, keeps it deleted, and moves focus to the list', () => {
    renderAt('/app')
    fireEvent.click(
      screen.getByRole('button', { name: /^Delete Speech entry/ }),
    )
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete',
      }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(shownItems()).toHaveLength(2)
    expect(loadEntries()).toEqual([entries[1], entries[2]])
    const notice = screen.getByRole('status', { name: 'Changes' })
    expect(notice).toHaveTextContent('Entry deleted.')
    expect(notice).toHaveFocus()
  })

  it.each([
    [
      'Cancel',
      () =>
        fireEvent.click(
          within(screen.getByRole('dialog')).getByRole('button', {
            name: 'Cancel',
          }),
        ),
    ],
    // Pressing Escape makes the browser close the dialog.
    ['Escape', () => screen.getByRole<HTMLDialogElement>('dialog').close()],
  ])(
    '%s keeps the entry and returns focus to its Delete button',
    (_, cancel) => {
      renderAt('/app')
      const button = screen.getByRole('button', {
        name: /^Delete Speech entry/,
      })
      fireEvent.click(button)
      cancel()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(loadEntries()).toEqual(entries)
      expect(shownItems()).toHaveLength(3)
      expect(button).toHaveFocus()
    },
  )

  it('says so if the entry could not be deleted', () => {
    renderAt('/app')
    fireEvent.click(
      screen.getByRole('button', { name: /^Delete Speech entry/ }),
    )
    localStorage.setItem(STORAGE_KEY, 'not json')
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete',
      }),
    )
    expect(screen.getByRole('status', { name: 'Changes' })).toHaveTextContent(
      'could not be deleted',
    )
    expect(localStorage.getItem(STORAGE_KEY)).toBe('not json')
  })

  it('shows "No entries yet" after deleting the last one', () => {
    store([entries[0]])
    renderAt('/app')
    fireEvent.click(screen.getByRole('button', { name: /^Delete/ }))
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete',
      }),
    )
    expect(screen.getByText(/No entries yet/)).toBeInTheDocument()
    expect(loadEntries()).toEqual([])
  })

  it('shows a newly saved entry after logging it', () => {
    renderAt('/app/log')
    fireEvent.click(screen.getByRole('radio', { name: 'Tiredness' }))
    fireEvent.click(screen.getByRole('radio', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    fireEvent.click(screen.getByRole('link', { name: 'Back to diary' }))
    expect(shownItems()).toHaveLength(4)
    expect(shownItems()[0]).toHaveTextContent('Tiredness')
  })
})
