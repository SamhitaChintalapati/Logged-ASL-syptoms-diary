import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home' },
  { to: '/app', label: 'Diary' },
  { to: '/app/log', label: 'New entry' },
  { to: '/app/summary', label: 'Visit summary' },
  { to: '/about', label: 'About' },
]

// The current page is underlined and marked for screen readers
// (NavLink adds aria-current="page").
function MainNav() {
  return (
    <nav
      aria-label="Main"
      className="border-b border-slate-300 bg-white px-4 sm:px-8 print:hidden"
    >
      <ul className="mx-auto flex max-w-5xl flex-wrap gap-x-2">
        {links.map(({ to, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className="inline-flex min-h-12 items-center px-3 text-lg font-semibold text-blue-800 underline-offset-8 hover:underline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-800 aria-[current=page]:text-slate-900 aria-[current=page]:underline aria-[current=page]:decoration-4"
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default MainNav
