import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CATEGORIES,
  formatDate,
  loadEntries,
  sortNewestFirst,
  type Category,
} from '../lib/entries.ts'

type Filter = Category | 'All'

function DiaryPage() {
  // Read once when the page opens, so a newly saved entry is always shown.
  const [entries] = useState(() => sortNewestFirst(loadEntries()))
  const [filter, setFilter] = useState<Filter>('All')

  const shown =
    filter === 'All'
      ? entries
      : entries.filter((entry) => entry.category === filter)

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Your diary</h1>

        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            to="/app/log"
            className="inline-flex min-h-14 items-center rounded-lg bg-blue-800 px-8 text-xl font-semibold text-white hover:bg-blue-900 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
          >
            Log a symptom
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-14 items-center rounded-lg border-2 border-blue-800 px-8 text-xl font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
          >
            Back to home
          </Link>
        </div>

        {entries.length === 0 ? (
          <p className="mt-10 text-xl">
            No entries yet. Use “Log a symptom” to add your first one.
          </p>
        ) : (
          <>
            <div className="mt-10">
              <label htmlFor="filter" className="block text-2xl font-semibold">
                Show category
              </label>
              <select
                id="filter"
                value={filter}
                onChange={(event) => setFilter(event.target.value as Filter)}
                className="mt-3 min-h-14 w-full rounded-lg border-2 border-slate-400 bg-white px-4 text-xl sm:w-auto"
              >
                <option value="All">All</option>
                {CATEGORIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <p role="status" className="mt-4 font-medium">
              {filter === 'All'
                ? `Showing all ${shown.length} entries.`
                : `Showing only ${filter}: ${shown.length} ${shown.length === 1 ? 'entry' : 'entries'}.`}
            </p>

            {shown.length === 0 ? (
              <p className="mt-6 text-xl">
                No entries for {filter} yet. Pick another category above.
              </p>
            ) : (
              <ol className="mt-6 space-y-4" aria-label="Diary entries">
                {shown.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-lg border-2 border-slate-300 p-5"
                  >
                    <p className="text-xl font-semibold">
                      <time dateTime={entry.date}>
                        {formatDate(entry.date)}
                      </time>
                    </p>
                    <p className="mt-1 text-xl">{entry.category}</p>
                    <p className="mt-2">
                      <span className="font-semibold">
                        {entry.rating} out of 5
                      </span>{' '}
                      <span className="text-slate-700">
                        (your own rating, not a clinical score)
                      </span>
                    </p>
                    {entry.note && (
                      <p className="mt-2 leading-relaxed">{entry.note}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default DiaryPage
