import { Link } from 'react-router-dom'
import EntryForm from '../components/EntryForm.tsx'
import { createEntry } from '../lib/api.ts'
import { secondaryButton } from '../styles.ts'

function QuickLogPage() {
  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Log a symptom</h1>
        <p className="mt-4 text-xl leading-relaxed">
          Pick a date, one category and how hard it was today.
        </p>
        <div className="mt-4">
          <EntryForm
            onSave={async (entry) => {
              await createEntry(entry)
            }}
            savedMessage="Entry saved."
            secondaryAction={
              <Link to="/app" className={secondaryButton}>
                Back to diary
              </Link>
            }
          />
        </div>
      </div>
    </main>
  )
}

export default QuickLogPage
