import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth.tsx'

// Pages with diary data need a signed-in user; others go to /login first.
function RequireAuth({ children }: { children: ReactNode }) {
  const { auth } = useAuth()
  const location = useLocation()

  if (auth.status === 'loading') {
    return (
      <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
        <p role="status" className="mx-auto max-w-3xl text-xl">
          Checking sign-in…
        </p>
      </main>
    )
  }
  if (auth.status === 'signed-out') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}

export default RequireAuth
