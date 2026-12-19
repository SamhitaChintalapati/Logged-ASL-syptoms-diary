import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { SIGNED_OUT } from './api.ts'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; firstName: string }

type AuthContextValue = {
  auth: AuthState
  signIn: (credential: string, turnstileToken: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const post = (path: string, body?: unknown) =>
  fetch(path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ status: 'loading' })

  useEffect(() => {
    let current = true
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(async (response) => {
        if (!current) return
        if (!response.ok) return setAuth({ status: 'signed-out' })
        const { firstName } = (await response.json()) as { firstName: string }
        setAuth({ status: 'signed-in', firstName })
      })
      .catch(() => current && setAuth({ status: 'signed-out' }))
    const onSignedOut = () => setAuth({ status: 'signed-out' })
    window.addEventListener(SIGNED_OUT, onSignedOut)
    return () => {
      current = false
      window.removeEventListener(SIGNED_OUT, onSignedOut)
    }
  }, [])

  const signIn = useCallback(
    async (credential: string, turnstileToken: string) => {
      const response = await post('/api/auth/google', {
        credential,
        turnstileToken,
      })
      const body = (await response.json().catch(() => ({}))) as {
        firstName?: string
        error?: string
        reason?: string
      }
      if (!response.ok || !body.firstName) {
        const message = body.error ?? 'Sign-in failed. Please try again.'
        throw new Error(body.reason ? `${message} (${body.reason})` : message)
      }
      setAuth({ status: 'signed-in', firstName: body.firstName })
    },
    [],
  )

  const signOut = useCallback(async () => {
    await post('/api/auth/logout').catch(() => undefined)
    setAuth({ status: 'signed-out' })
  }, [])

  return (
    <AuthContext.Provider value={{ auth, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
