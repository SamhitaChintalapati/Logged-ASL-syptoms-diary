import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ConfirmDeleteDialog from '../components/ConfirmDeleteDialog.tsx'
import { Loading, LoadError } from '../components/LoadState.tsx'
import { addDemoEntries, deleteEntry } from '../lib/api.ts'
import {
  CATEGORIES,
  formatDate,
  sortNewestFirst,
  type Category,
  type Entry,
} from '../lib/entries.ts'
import { useEntries } from '../lib/useEntries.ts'
import { primaryButton, secondaryButton } from '../styles.ts'

type Filter = Category | 'All'

function DiaryPage() {
  // Loaded each time the page opens, so a newly saved entry is always shown.
  const { state, reload, change } = useEntries()
  const entries = state.status === 'ready' ? sortNewestFirst(state.entries) : []
  const [addingDemo, setAddingDemo] = useState(false)
  const [filter, setFilter] = useState<Filter>('All')
  // A short message after a change, for example "Entry updated."
  const location = useLocation()
  const [notice, setNotice] = useState<string | undefined>(
    (location.state as { notice?: string } | null)?.notice,
  )
  const noticeRef = useRef<HTMLDivElement>(null)
  // The entry waiting for "Are you sure?", and the button that asked.
  const [deleting, setDeleting] = useState<Entry | undefined>()
  const deleteButton = useRef<HTMLButtonElement | null>(null)

  async function confirmDelete() {
    if (!deleting) return
    const { id } = deleting
    setDeleting(undefined)
    noticeRef.current?.focus()
    try {
      await deleteEntry(id)
      change((list) => list.filter((entry) => entry.id !== id))
      setNotice('Entry deleted.')
    } catch {
      setNotice('Sorry, the entry could not be deleted. Please try again.')
    }
  }

  async function addDemo() {
    setAddingDemo(true)
    try {
      await addDemoEntries()
      setNotice('20 made-up demo entries added.')
      reload()
    } catch {
      setNotice('Sorry, the demo entries could not be added. Please try again.')
    } finally {
      setAddingDemo(false)
    }
  }

  function cancelDelete() {
    setDeleting(undefined)
    deleteButton.current?.focus()
  }

  const shown =
    filter === 'All'
      ? entries
      : entries.filter((entry) => entry.category === filter)

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Your diary</h1>

        <div className="mt-6 flex flex-wrap gap-4">
          <Link to="/app/log" className={primaryButton}>
            Log a symptom
          </Link>
          <Link to="/" className={secondaryButton}>
            Back to home
          </Link>
        </div>

        <div
          ref={noticeRef}
          tabIndex={-1}
          role="status"
          aria-label="Changes"
          className="mt-6 focus-visible:outline-4 focus-visible:outline-blue-800"
        >
          {notice && (
            <p className="rounded-lg border-2 border-blue-800 bg-blue-50 px-4 py-3 text-xl font-semibold">
              {notice}
            </p>
          )}
        </div>

        {state.status === 'loading' ? (
          <Loading what="your diary" />
        ) : state.status === 'error' ? (
          <LoadError onRetry={reload} />
        ) : entries.length === 0 ? (
          <div className="mt-10">
            <p className="text-xl">
              No entries yet. Use “Log a symptom” to add your first one.
            </p>
            <p className="mt-4">
              Just trying the app? Add 20 made-up entries for “Sam, 58”.
            </p>
            <button
              type="button"
              onClick={addDemo}
              aria-disabled={addingDemo}
              className={`mt-4 ${secondaryButton}`}
            >
              {addingDemo ? 'Adding…' : 'Add 20 made-up demo entries'}
            </button>
          </div>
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

            <p role="status" aria-label="Filter" className="mt-4 font-medium">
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
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link
                        to={`/app/entries/${entry.id}/edit`}
                        aria-label={`Edit ${entry.category} entry, ${formatDate(entry.date)}`}
                        className={secondaryButton}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete ${entry.category} entry, ${formatDate(entry.date)}`}
                        onClick={(event) => {
                          deleteButton.current = event.currentTarget
                          setDeleting(entry)
                        }}
                        className={secondaryButton}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}

        {deleting && (
          <ConfirmDeleteDialog
            entry={deleting}
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
          />
        )}
      </div>
    </main>
  )
}

export default DiaryPage
