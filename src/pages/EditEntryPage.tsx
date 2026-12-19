import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import EntryForm from '../components/EntryForm.tsx'
import { Loading, LoadError } from '../components/LoadState.tsx'
import { ApiError, getEntry, updateEntry } from '../lib/api.ts'
import { isValidId, type Entry } from '../lib/entries.ts'
import { secondaryButton } from '../styles.ts'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; entry: Entry }

function EditEntryPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>(
    isValidId(id) ? { status: 'loading' } : { status: 'not-found' },
  )

  useEffect(() => {
    if (!isValidId(id)) return
    let current = true
    getEntry(id)
      .then((entry) => current && setState({ status: 'ready', entry }))
      .catch(
        (error) =>
          current &&
          setState({
            status:
              error instanceof ApiError && error.status === 404
                ? 'not-found'
                : 'error',
          }),
      )
    return () => {
      current = false
    }
  }, [id, attempt])

  function backToDiary(notice?: string) {
    navigate('/app', { state: notice ? { notice } : undefined })
  }

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Edit entry</h1>
        {state.status === 'loading' && <Loading what="the entry" />}
        {state.status === 'error' && (
          <LoadError
            onRetry={() => {
              setState({ status: 'loading' })
              setAttempt((a) => a + 1)
            }}
          />
        )}
        {state.status === 'ready' && (
          <>
            <p className="mt-4 text-xl leading-relaxed">
              Change anything, then press Save. Cancel keeps the entry as it
              was.
            </p>
            <div className="mt-4">
              <EntryForm
                initial={state.entry}
                onSave={async (changed) => {
                  await updateEntry(id, changed)
                  backToDiary('Entry updated.')
                }}
                onEscape={() => backToDiary()}
                secondaryAction={
                  <button
                    type="button"
                    onClick={() => backToDiary()}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>
                }
              />
            </div>
          </>
        )}
        {state.status === 'not-found' && (
          <>
            <p className="mt-6 text-xl">
              This entry could not be found. It may have been deleted.
            </p>
            <Link to="/app" className={`mt-8 ${secondaryButton}`}>
              Back to diary
            </Link>
          </>
        )}
      </div>
    </main>
  )
}

export default EditEntryPage
