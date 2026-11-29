import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  it('renders the app name on the landing page', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Logged' }),
    ).toBeInTheDocument()
  })

  it.each(['/', '/app'])('shows the safety banner on %s', (path) => {
    renderAt(path)
    const banner = screen.getByRole('complementary', { name: 'Safety notice' })
    expect(banner).toHaveTextContent('Not medical advice')
    expect(banner).toHaveTextContent('call your local emergency number')
  })

  it('says it does not diagnose and asks for no real health information', () => {
    renderAt('/')
    expect(
      screen.getByText(/never diagnoses or interprets symptoms/),
    ).toHaveTextContent('do not enter real health information')
  })

  it('explains why Logged exists', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { level: 2, name: 'Why Logged?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/ALS \(amyotrophic lateral sclerosis\)/),
    ).toBeInTheDocument()
  })

  it('lists every main feature from the brief', () => {
    renderAt('/')
    for (const name of [
      'Quick log entry',
      'Your diary',
      'Summary for visits',
      'Easy to use',
    ]) {
      expect(
        screen.getByRole('heading', { level: 3, name }),
      ).toBeInTheDocument()
    }
  })

  it('names all seven symptom categories', () => {
    renderAt('/')
    const quickLog = screen.getByText(/Pick a date and one category/)
    for (const category of [
      'speech',
      'swallowing',
      'breathing',
      'hands and arms',
      'legs and walking',
      'tiredness',
      'other',
    ]) {
      expect(quickLog).toHaveTextContent(category)
    }
  })

  it('takes the user to the diary page from Get started', () => {
    renderAt('/')
    fireEvent.click(screen.getByRole('link', { name: 'Get started' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your diary' }),
    ).toBeInTheDocument()
  })
})
