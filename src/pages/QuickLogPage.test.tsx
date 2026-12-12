import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import {
  CATEGORIES,
  loadEntries,
  STORAGE_KEY,
  todayString,
} from '../lib/entries.ts'

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/app/log']}>
      <App />
    </MemoryRouter>,
  )
}

function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
}

describe('QuickLogPage', () => {
  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, '[]')
  })

  it('starts with today, all seven categories and the rating label', () => {
    renderPage()
    expect(screen.getByLabelText('Date')).toHaveValue(todayString())
    const categories = screen.getByRole('group', { name: 'Category' })
    for (const name of CATEGORIES) {
      expect(screen.getByRole('radio', { name })).toBeInTheDocument()
    }
    expect(categories.querySelectorAll('input')).toHaveLength(7)
    expect(
      screen.getByText(/your own rating, not a clinical score/),
    ).toBeVisible()
    expect(
      screen.getByRole('complementary', { name: 'Safety notice' }),
    ).toBeInTheDocument()
  })

  it('saves an entry in 3 clicks starting from today', () => {
    renderPage()
    fireEvent.click(screen.getByRole('radio', { name: 'Breathing' }))
    fireEvent.click(screen.getByRole('radio', { name: '2' }))
    save()

    expect(screen.getByRole('status')).toHaveTextContent('Entry saved.')
    expect(loadEntries()).toMatchObject([
      { date: todayString(), category: 'Breathing', rating: 2, note: '' },
    ])
    // The form resets for the next entry.
    expect(screen.getByRole('radio', { name: 'Breathing' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: '2' })).not.toBeChecked()
  })

  it('selects only one category at a time', () => {
    renderPage()
    fireEvent.click(screen.getByRole('radio', { name: 'Speech' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Tiredness' }))
    expect(screen.getByRole('radio', { name: 'Speech' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Tiredness' })).toBeChecked()
  })

  it('saves the note', () => {
    renderPage()
    fireEvent.click(screen.getByRole('radio', { name: 'Other' }))
    fireEvent.click(screen.getByRole('radio', { name: '1' }))
    fireEvent.change(screen.getByLabelText('Note (optional)'), {
      target: { value: 'Cramp at night' },
    })
    save()
    expect(loadEntries()[0].note).toBe('Cramp at night')
  })

  it('asks for a category and a rating and saves nothing', () => {
    renderPage()
    save()
    expect(screen.getByText('Please pick a category.')).toBeInTheDocument()
    expect(
      screen.getByText('Please pick a rating from 1 to 5.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
  })

  it('moves to the first missing choice when Save is pressed', () => {
    renderPage()
    fireEvent.click(screen.getByRole('radio', { name: 'Speech' }))
    save()
    expect(screen.getByRole('radio', { name: '1' })).toHaveFocus()
  })

  it('shows "Entry saved." right next to the Save button', () => {
    renderPage()
    fireEvent.click(screen.getByRole('radio', { name: 'Speech' }))
    fireEvent.click(screen.getByRole('radio', { name: '3' }))
    save()
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Entry saved.')
    expect(status.nextElementSibling).toContainElement(
      screen.getByRole('button', { name: 'Save' }),
    )
  })

  it('does not accept a future date', () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2999-01-01' },
    })
    fireEvent.click(screen.getByRole('radio', { name: 'Speech' }))
    fireEvent.click(screen.getByRole('radio', { name: '3' }))
    save()
    expect(screen.getByLabelText('Date')).toHaveAccessibleDescription(
      'The date cannot be in the future.',
    )
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
  })

  it('limits the note to 280 characters and shows how many are left', () => {
    renderPage()
    const note = screen.getByLabelText('Note (optional)')
    expect(note).toHaveAttribute('maxLength', '280')
    fireEvent.change(note, { target: { value: 'Tired' } })
    expect(note).toHaveAccessibleDescription('275 characters left')
  })

  it('says it is a demo and not for real health information', () => {
    renderPage()
    expect(
      screen.getByText(/do not enter real personal or health information/),
    ).toBeInTheDocument()
  })

  it('shows a friendly message if the browser cannot save', () => {
    renderPage()
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    try {
      fireEvent.click(screen.getByRole('radio', { name: 'Speech' }))
      fireEvent.click(screen.getByRole('radio', { name: '3' }))
      save()
    } finally {
      Storage.prototype.setItem = original
    }
    expect(screen.getByRole('alert')).toHaveTextContent(
      'the entry could not be saved',
    )
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('does not ask for a name, birth date, contact details or diagnosis', () => {
    renderPage()
    expect(screen.getAllByRole('textbox')).toHaveLength(1) // just the note
    expect(
      screen.queryByLabelText(/name|birth|email|phone|diagnosis/i),
    ).not.toBeInTheDocument()
  })

  it('is reachable from the diary page', () => {
    render(
      <MemoryRouter initialEntries={['/app']}>
        <App />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('link', { name: 'Log a symptom' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Log a symptom' }),
    ).toBeInTheDocument()
  })
})
