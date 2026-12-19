import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth.tsx'
import { loadScript } from '../lib/externalScript.ts'

// The two widgets we load from Google and Cloudflare (only what we use).
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: {
            client_id: string
            callback: (response: { credential: string }) => void
          }): void
          renderButton(
            element: HTMLElement,
            options: { theme: string; size: string; text: string },
          ): void
        }
      }
    }
    turnstile?: {
      render(
        element: HTMLElement,
        options: {
          sitekey: string
          callback: (token: string) => void
          'expired-callback': () => void
        },
      ): string
      reset(widgetId?: string): void
    }
  }
}

function LoginPage() {
  // Public keys, added at build time (see .env.example).
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as
    string | undefined
  const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as
    string | undefined
  const { auth, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/app'

  const googleButton = useRef<HTMLDivElement>(null)
  const turnstileBox = useRef<HTMLDivElement>(null)
  const turnstileToken = useRef<string | null>(null)
  const turnstileId = useRef<string | undefined>(undefined)
  const [message, setMessage] = useState<string | null>(null)

  const configured = Boolean(GOOGLE_CLIENT_ID && TURNSTILE_SITE_KEY)

  useEffect(() => {
    if (!configured || auth.status === 'signed-in') return
    let active = true

    loadScript(
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
    )
      .then(() => {
        if (!active || !turnstileBox.current || !window.turnstile) return
        turnstileId.current = window.turnstile.render(turnstileBox.current, {
          sitekey: TURNSTILE_SITE_KEY!,
          callback: (token) => {
            turnstileToken.current = token
          },
          'expired-callback': () => {
            turnstileToken.current = null
          },
        })
      })
      .catch(() => active && setMessage('The bot check could not load.'))

    loadScript('https://accounts.google.com/gsi/client')
      .then(() => {
        if (!active || !googleButton.current || !window.google) return
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID!,
          callback: async ({ credential }) => {
            const token = turnstileToken.current
            if (!token) {
              setMessage('Please finish the check above first.')
              return
            }
            setMessage('Signing in…')
            try {
              await signIn(credential, token)
              navigate(from, { replace: true })
            } catch (error) {
              setMessage((error as Error).message)
              // Each Turnstile token works once; get a new one.
              turnstileToken.current = null
              window.turnstile?.reset(turnstileId.current)
            }
          },
        })
        window.google.accounts.id.renderButton(googleButton.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
        })
      })
      .catch(() => active && setMessage('Google sign-in could not load.'))

    return () => {
      active = false
    }
  }, [
    configured,
    auth.status,
    signIn,
    navigate,
    from,
    GOOGLE_CLIENT_ID,
    TURNSTILE_SITE_KEY,
  ])

  if (auth.status === 'signed-in') return <Navigate to={from} replace />

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Sign in</h1>
        <p className="mt-4 text-xl leading-relaxed">
          Sign in with Google to keep your own diary. Only you can see your
          entries.
        </p>
        <p className="mt-4 rounded-lg border-2 border-amber-300 bg-amber-50 px-4 py-3 font-medium">
          Demo only: please do not enter real health information. We store only
          your Google account id and first name.
        </p>

        {configured ? (
          <ol className="mt-8 space-y-8">
            <li>
              <h2 className="text-2xl font-semibold">
                1. Show you are not a bot
              </h2>
              <div
                ref={turnstileBox}
                className="mt-3"
                data-testid="turnstile"
              />
            </li>
            <li>
              <h2 className="text-2xl font-semibold">2. Sign in with Google</h2>
              <div ref={googleButton} className="mt-3" data-testid="google" />
            </li>
          </ol>
        ) : (
          <p className="mt-8 text-xl">Sign-in is not set up yet.</p>
        )}

        <p role="status" className="mt-6 text-xl font-semibold">
          {message}
        </p>
      </div>
    </main>
  )
}

export default LoginPage
