import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import type { Entry, NewEntry } from '../lib/entries.ts'
import { installFakeApi } from '../test/fakeApi.ts'

const sample: NewEntry[] = [
  { date: '2026-11-01', category: 'Speech', rating: 2, note: 'Slow' },
  { date: '2026-12-01', category: 'Breathing', rating: 4, note: '' },
]

let api: ReturnType<typeof installFakeApi>
let saved: Entry[]

async function renderAt(path: string) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('button', { name: 'Sign out' })
  return view
}

async function openEdit(entry: Entry) {
  await renderAt(`/app/entries/${entry.id}/edit`)
  await screen.findByRole('button', { name: 'Save' })
}

function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
}

describe('EditEntryPage', () => {
  beforeEach(async () => {
    api = installFakeApi()
    saved = await api.seed(sample)
  })

  it('opens from the diary with the entry already filled in', async () => {
    await renderAt('/app')
    fireEvent.click(
      await screen.findByRole('link', { name: /^Edit Speech entry/ }),
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Edit entry' }),
    ).toBeInTheDocument()
    await screen.findByRole('button', { name: 'Save' })
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-01')
    expect(screen.getByRole('radio', { name: 'Speech' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '2' })).toBeChecked()
    expect(screen.getByLabelText('Note (optional)')).toHaveValue('Slow')
    expect(
      screen.getByText(/your own rating, not a clinical score/),
    ).toBeVisible()
    expect(
      screen.getByRole('complementary', { name: 'Safety notice' }),
    ).toBeInTheDocument()
  })

  it('saves the changes without making a copy, and says so', async () => {
    await openEdit(saved[0])
    fireEvent.click(screen.getByRole('radio', { name: 'Tiredness' }))
    fireEvent.click(screen.getByRole('radio', { name: '5' }))
    fireEvent.change(screen.getByLabelText('Note (optional)'), {
      target: { value: 'Long day' },
    })
    save()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your diary' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Changes' })).toHaveTextContent(
      'Entry updated.',
    )
    expect(await api.entries()).toEqual([
      {
        id: saved[0].id,
        date: '2026-11-01',
        category: 'Tiredness',
        rating: 5,
        note: 'Long day',
      },
      saved[1],
    ])
    const list = await screen.findByRole('list', { name: 'Diary entries' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(list).toHaveTextContent('Long day')
  })

  it('Cancel goes back without changing anything', async () => {
    await openEdit(saved[0])
    fireEvent.click(screen.getByRole('radio', { name: 'Other' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(await api.entries()).toEqual(saved)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your diary' }),
    ).toBeInTheDocument()
  })

  it('Escape goes back without changing anything', async () => {
    await openEdit(saved[0])
    const note = screen.getByLabelText('Note (optional)')
    fireEvent.change(note, { target: { value: 'Changed' } })
    fireEvent.keyDown(note, { key: 'Escape' })
    expect(await api.entries()).toEqual(saved)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your diary' }),
    ).toBeInTheDocument()
  })

  it('does not save an empty or future date', async () => {
    await openEdit(saved[0])
    const date = screen.getByLabelText('Date')
    fireEvent.change(date, { target: { value: '' } })
    save()
    expect(date).toHaveAccessibleDescription('Please pick a date.')
    fireEvent.change(date, { target: { value: '2999-01-01' } })
    save()
    expect(date).toHaveAccessibleDescription(
      'The date cannot be in the future.',
    )
    expect(await api.entries()).toEqual(saved)
  })

  it('shows a friendly message if the server cannot save the change', async () => {
    await openEdit(saved[0])
    api.fail()
    save()
    expect(
      await screen.findByText(/the entry could not be saved/),
    ).toBeVisible()
    api.fail(false)
    expect(await api.entries()).toEqual(saved)
  })

  it('says so when the entry does not exist', async () => {
    await renderAt(`/app/entries/${crypto.randomUUID()}/edit`)
    expect(await screen.findByText(/could not be found/)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Save' }),
    ).not.toBeInTheDocument()
  })

  it('says so for an address that is not an entry id', async () => {
    await renderAt('/app/entries/not-an-id/edit')
    expect(screen.getByText(/could not be found/)).toBeInTheDocument()
    expect(api.entryRequests()).toHaveLength(0)
  })

  it('shows a friendly error if the entry cannot be loaded', async () => {
    api.fail()
    await renderAt(`/app/entries/${saved[0].id}/edit`)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'could not be loaded',
    )
  })
})
