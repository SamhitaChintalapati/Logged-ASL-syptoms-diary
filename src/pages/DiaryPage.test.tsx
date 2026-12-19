import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import { CATEGORIES, type Entry, type NewEntry } from '../lib/entries.ts'
import { installFakeApi } from '../test/fakeApi.ts'

async function renderAt(path: string) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('button', { name: 'Sign out' })
  return view
}

async function openDiary() {
  await renderAt('/app')
  await screen.findByRole('list', { name: 'Diary entries' })
}

function shownItems() {
  return within(
    screen.getByRole('list', { name: 'Diary entries' }),
  ).getAllByRole('listitem')
}

function dialogButton(name: string) {
  return within(screen.getByRole('dialog')).getByRole('button', { name })
}

const sample: NewEntry[] = [
  { date: '2026-11-01', category: 'Speech', rating: 2, note: 'Slow' },
  { date: '2026-12-01', category: 'Breathing', rating: 4, note: '' },
  { date: '2026-11-01', category: 'Breathing', rating: 1, note: '' },
]

let api: ReturnType<typeof installFakeApi>
let saved: Entry[]

describe('DiaryPage', () => {
  beforeEach(async () => {
    api = installFakeApi()
    saved = await api.seed(sample)
  })

  it('says it is loading, then shows the entries', async () => {
    api.pause()
    await renderAt('/app')
    expect(await screen.findByText('Loading your diary…')).toBeInTheDocument()
    api.resume()
    await screen.findByRole('list', { name: 'Diary entries' })
    expect(screen.queryByText('Loading your diary…')).not.toBeInTheDocument()
  })

  it('shows every entry, newest first, and same-day entries saved last first', async () => {
    await openDiary()
    const items = shownItems()
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('1 December 2026')
    expect(items[1]).toHaveTextContent('Breathing') // saved after Speech
    expect(items[2]).toHaveTextContent('Speech')
  })

  it('shows date, category, labelled rating and note', async () => {
    await openDiary()
    const last = shownItems()[2]
    expect(last).toHaveTextContent('Sunday, 1 November 2026')
    expect(last).toHaveTextContent('Speech')
    expect(last).toHaveTextContent(
      '2 out of 5 (your own rating, not a clinical score)',
    )
    expect(last).toHaveTextContent('Slow')
  })

  it('shows nothing extra for an entry without a note', async () => {
    await openDiary()
    const first = shownItems()[0]
    expect(first).not.toHaveTextContent('undefined')
    expect(first.querySelectorAll('p')).toHaveLength(3)
  })

  it('shows a plain message and a demo button when there are no entries', async () => {
    api = installFakeApi()
    await renderAt('/app')
    expect(await screen.findByText(/No entries yet/)).toBeInTheDocument()
    expect(
      screen.queryByRole('list', { name: 'Diary entries' }),
    ).not.toBeInTheDocument()
  })

  it('adds the 20 made-up demo entries on request', async () => {
    api = installFakeApi()
    await renderAt('/app')
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Add 20 made-up demo entries',
      }),
    )
    await screen.findByRole('list', { name: 'Diary entries' })
    expect(shownItems()).toHaveLength(20)
    expect(await api.entries()).toHaveLength(20)
  })

  it('shows a friendly error and lets the user try again', async () => {
    api.fail()
    await renderAt('/app')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'your diary could not be loaded',
    )
    api.fail(false)
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await screen.findByRole('list', { name: 'Diary entries' })
    expect(shownItems()).toHaveLength(3)
  })

  it('has a labelled filter with All plus the seven categories, set to All', async () => {
    await openDiary()
    const filter = screen.getByLabelText('Show category')
    expect(filter).toHaveValue('All')
    const options = within(filter).getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'All',
      ...CATEGORIES,
    ])
  })

  it('filters by category and back to All without changing any entry', async () => {
    await openDiary()
    const filter = screen.getByLabelText('Show category')
    const calls = api.fetchMock.mock.calls.length

    fireEvent.change(filter, { target: { value: 'Breathing' } })
    expect(shownItems()).toHaveLength(2)
    expect(shownItems()[0]).toHaveTextContent('1 December 2026')
    expect(screen.getByRole('status', { name: 'Filter' })).toHaveTextContent(
      'Showing only Breathing: 2 entries.',
    )

    fireEvent.change(filter, { target: { value: 'All' } })
    expect(shownItems()).toHaveLength(3)
    expect(api.fetchMock.mock.calls.length).toBe(calls) // nothing sent
    expect(await api.entries()).toEqual(saved)
  })

  it('says so when a category has no entries, and the filter still works', async () => {
    await openDiary()
    fireEvent.change(screen.getByLabelText('Show category'), {
      target: { value: 'Tiredness' },
    })
    expect(screen.getByText(/No entries for Tiredness yet/)).toBeInTheDocument()
    expect(screen.getByLabelText('Show category')).toBeEnabled()
  })

  it('asks "Are you sure?" and names the entry before deleting', async () => {
    await openDiary()
    fireEvent.click(
      screen.getByRole('button', { name: /^Delete Speech entry/ }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Are you sure?' })
    expect(dialog).toHaveAccessibleDescription(
      'This deletes the Speech entry from Sunday, 1 November 2026. You cannot undo this.',
    )
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect(await api.entries()).toEqual(saved)
  })

  it('deletes only that entry, keeps it deleted, and moves focus to the list', async () => {
    await openDiary()
    fireEvent.click(
      screen.getByRole('button', { name: /^Delete Speech entry/ }),
    )
    fireEvent.click(dialogButton('Delete'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const notice = screen.getByRole('status', { name: 'Changes' })
    expect(notice).toHaveFocus()
    await waitFor(() => expect(notice).toHaveTextContent('Entry deleted.'))
    expect(shownItems()).toHaveLength(2)
    expect(await api.entries()).toEqual([saved[1], saved[2]])
  })

  it.each([
    ['Cancel', () => fireEvent.click(dialogButton('Cancel'))],
    // Pressing Escape makes the browser close the dialog.
    ['Escape', () => screen.getByRole<HTMLDialogElement>('dialog').close()],
  ])(
    '%s keeps the entry and returns focus to its Delete button',
    async (_, cancel) => {
      await openDiary()
      const button = screen.getByRole('button', {
        name: /^Delete Speech entry/,
      })
      fireEvent.click(button)
      cancel()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(await api.entries()).toEqual(saved)
      expect(shownItems()).toHaveLength(3)
      expect(button).toHaveFocus()
    },
  )

  it('says so if the entry could not be deleted, and keeps it', async () => {
    await openDiary()
    fireEvent.click(
      screen.getByRole('button', { name: /^Delete Speech entry/ }),
    )
    api.fail()
    fireEvent.click(dialogButton('Delete'))
    await waitFor(() =>
      expect(screen.getByRole('status', { name: 'Changes' })).toHaveTextContent(
        'could not be deleted',
      ),
    )
    expect(shownItems()).toHaveLength(3)
    api.fail(false)
    expect(await api.entries()).toEqual(saved)
  })

  it('shows "No entries yet" after deleting the last one', async () => {
    api = installFakeApi()
    await api.seed([sample[0]])
    await openDiary()
    fireEvent.click(screen.getByRole('button', { name: /^Delete/ }))
    fireEvent.click(dialogButton('Delete'))
    expect(await screen.findByText(/No entries yet/)).toBeInTheDocument()
    expect(await api.entries()).toEqual([])
  })

  it('shows a newly saved entry after logging it', async () => {
    await renderAt('/app/log')
    fireEvent.click(screen.getByRole('radio', { name: 'Tiredness' }))
    fireEvent.click(screen.getByRole('radio', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await screen.findByText('Entry saved.')
    fireEvent.click(screen.getByRole('link', { name: 'Back to diary' }))
    await screen.findByRole('list', { name: 'Diary entries' })
    expect(shownItems()).toHaveLength(4)
    expect(shownItems()[0]).toHaveTextContent('Tiredness')
  })
})
