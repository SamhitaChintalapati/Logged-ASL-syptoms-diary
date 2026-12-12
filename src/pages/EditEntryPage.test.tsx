import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import { loadEntries, STORAGE_KEY, type Entry } from '../lib/entries.ts'

const entries: Entry[] = [
  { id: 'a', date: '2026-11-01', category: 'Speech', rating: 2, note: 'Slow' },
  { id: 'b', date: '2026-12-01', category: 'Breathing', rating: 4, note: '' },
]

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
}

describe('EditEntryPage', () => {
  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  })

  it('opens from the diary with the entry already filled in', () => {
    renderAt('/app')
    fireEvent.click(screen.getByRole('link', { name: /^Edit Speech entry/ }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Edit entry' }),
    ).toBeInTheDocument()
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

  it('saves the changes without making a copy, and says so', () => {
    renderAt('/app/entries/a/edit')
    fireEvent.click(screen.getByRole('radio', { name: 'Tiredness' }))
    fireEvent.click(screen.getByRole('radio', { name: '5' }))
    fireEvent.change(screen.getByLabelText('Note (optional)'), {
      target: { value: 'Long day' },
    })
    save()

    expect(loadEntries()).toEqual([
      {
        id: 'a',
        date: '2026-11-01',
        category: 'Tiredness',
        rating: 5,
        note: 'Long day',
      },
      entries[1],
    ])
    expect(screen.getByRole('status', { name: 'Changes' })).toHaveTextContent(
      'Entry updated.',
    )
    const list = screen.getByRole('list', { name: 'Diary entries' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(list).toHaveTextContent('Long day')
  })

  it('Cancel goes back without changing anything', () => {
    renderAt('/app/entries/a/edit')
    fireEvent.click(screen.getByRole('radio', { name: 'Other' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(loadEntries()).toEqual(entries)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your diary' }),
    ).toBeInTheDocument()
  })

  it('Escape goes back without changing anything', () => {
    renderAt('/app/entries/a/edit')
    const note = screen.getByLabelText('Note (optional)')
    fireEvent.change(note, { target: { value: 'Changed' } })
    fireEvent.keyDown(note, { key: 'Escape' })
    expect(loadEntries()).toEqual(entries)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your diary' }),
    ).toBeInTheDocument()
  })

  it('does not save an empty or future date', () => {
    renderAt('/app/entries/a/edit')
    const date = screen.getByLabelText('Date')
    fireEvent.change(date, { target: { value: '' } })
    save()
    expect(date).toHaveAccessibleDescription('Please pick a date.')
    fireEvent.change(date, { target: { value: '2999-01-01' } })
    save()
    expect(date).toHaveAccessibleDescription(
      'The date cannot be in the future.',
    )
    expect(loadEntries()).toEqual(entries)
  })

  it('shows a friendly message if the browser cannot save the change', () => {
    renderAt('/app/entries/a/edit')
    localStorage.setItem(STORAGE_KEY, 'not json')
    save()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'the entry could not be saved',
    )
    expect(localStorage.getItem(STORAGE_KEY)).toBe('not json')
  })

  it('says so when the entry does not exist', () => {
    renderAt('/app/entries/nope/edit')
    expect(screen.getByText(/could not be found/)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Save' }),
    ).not.toBeInTheDocument()
  })
})
