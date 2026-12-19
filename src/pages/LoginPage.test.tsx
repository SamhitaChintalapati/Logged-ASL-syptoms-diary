import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { installFakeApi } from '../test/fakeApi.ts'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('Sign-in', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it.each(['/app', '/app/log', '/app/summary'])(
    'sends a signed-out visitor from %s to the sign-in page',
    async (path) => {
      const api = installFakeApi({ signedIn: false })
      renderAt(path)
      expect(
        await screen.findByRole('heading', { level: 1, name: 'Sign in' }),
      ).toBeInTheDocument()
      expect(api.entryRequests()).toHaveLength(0)
    },
  )

  it('shows the bot check and the Google button, in that order', async () => {
    vi.stubEnv(
      'VITE_GOOGLE_CLIENT_ID',
      'test-client.apps.googleusercontent.com',
    )
    vi.stubEnv('VITE_TURNSTILE_SITE_KEY', '1x00000000000000000000AA')
    installFakeApi({ signedIn: false })
    renderAt('/login')
    const steps = await screen.findAllByRole('heading', { level: 2 })
    expect(steps.map((h) => h.textContent)).toEqual([
      '1. Show you are not a bot',
      '2. Sign in with Google',
    ])
    expect(
      screen.getByText(/We store only your Google account id and first name/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('complementary', { name: 'Safety notice' }),
    ).toBeInTheDocument()
  })

  it('says sign-in is not set up when the public keys are missing', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '')
    vi.stubEnv('VITE_TURNSTILE_SITE_KEY', '')
    installFakeApi({ signedIn: false })
    renderAt('/login')
    expect(
      await screen.findByText('Sign-in is not set up yet.'),
    ).toBeInTheDocument()
  })

  it('shows "Sign in" in the navigation when signed out', async () => {
    installFakeApi({ signedIn: false })
    renderAt('/')
    expect(
      await screen.findByRole('link', { name: 'Sign in' }),
    ).toBeInTheDocument()
  })

  it('signs out from the navigation, then protects the diary again', async () => {
    const api = installFakeApi()
    renderAt('/app')
    expect(await screen.findByText('Hi, Sam')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(
      await screen.findByRole('link', { name: 'Sign in' }),
    ).toBeInTheDocument()
    expect(
      api.fetchMock.mock.calls.some(
        ([url]) => String(url) === '/api/auth/logout',
      ),
    ).toBe(true)
    fireEvent.click(screen.getByRole('link', { name: 'Diary' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sign in' }),
    ).toBeInTheDocument()
  })
})

describe('expired session', () => {
  it('goes back to Sign in when the diary API says 401', async () => {
    const api = installFakeApi()
    render(
      <MemoryRouter initialEntries={['/app/summary']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Hi, Sam')).toBeInTheDocument()
    api.endSession()
    fireEvent.click(screen.getByRole('link', { name: 'Diary' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sign in' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
