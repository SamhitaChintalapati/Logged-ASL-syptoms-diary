import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth.tsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/app', label: 'Diary' },
  { to: '/app/log', label: 'New entry' },
  { to: '/app/summary', label: 'Visit summary' },
  { to: '/about', label: 'About' },
]

const linkClass =
  'inline-flex min-h-12 items-center px-3 text-lg font-semibold text-blue-800 underline-offset-8 hover:underline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-800 aria-[current=page]:text-slate-900 aria-[current=page]:underline aria-[current=page]:decoration-4'

// The current page is underlined and marked for screen readers
// (NavLink adds aria-current="page").
function MainNav() {
  const { auth, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <nav
      aria-label="Main"
      className="border-b border-slate-300 bg-white px-4 sm:px-8 print:hidden"
    >
      <ul className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2">
        {links.map(({ to, label }) => (
          <li key={to}>
            <NavLink to={to} end className={linkClass}>
              {label}
            </NavLink>
          </li>
        ))}
        <li className="sm:ml-auto">
          {auth.status === 'signed-in' ? (
            <span className="inline-flex items-center gap-2">
              <span className="text-slate-700">Hi, {auth.firstName}</span>
              <button
                type="button"
                onClick={async () => {
                  await signOut()
                  navigate('/')
                }}
                className={linkClass}
              >
                Sign out
              </button>
            </span>
          ) : auth.status === 'signed-out' ? (
            <NavLink to="/login" end className={linkClass}>
              Sign in
            </NavLink>
          ) : null}
        </li>
      </ul>
    </nav>
  )
}

export default MainNav
