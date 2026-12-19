import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi.ts'
import App from '../App.tsx'

async function renderAt(path: string) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('button', { name: 'Sign out' })
  return view
}

describe('AboutPage', () => {
  beforeEach(() => {
    installFakeApi()
  })

  it('opens from the main navigation', async () => {
    await renderAt('/')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    fireEvent.click(within(nav).getByRole('link', { name: 'About' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'About Logged' }),
    ).toBeInTheDocument()
  })

  it('says what the app is, that it is a learning project, the disclaimer and where the data comes from', async () => {
    await renderAt('/about')
    const main = screen.getByRole('main')
    for (const name of [
      'What it is',
      'A learning project',
      'Not medical advice',
      'Where the data comes from',
    ]) {
      expect(
        within(main).getByRole('heading', { level: 2, name }),
      ).toBeInTheDocument()
    }
    expect(main).toHaveTextContent('never diagnoses')
    expect(main).toHaveTextContent('learning project, not a medical product')
    expect(main).toHaveTextContent(
      'For education only. Not medical advice. In an emergency, call your local emergency number.',
    )
    expect(main).not.toHaveTextContent('Samhita')
    expect(main).toHaveTextContent('All data is made up')
    expect(main).toHaveTextContent('saved in a test database')
    expect(main).toHaveTextContent('only ever sees their own entries')
    expect(
      screen.getByRole('complementary', { name: 'Safety notice' }),
    ).toBeInTheDocument()
  })
})
