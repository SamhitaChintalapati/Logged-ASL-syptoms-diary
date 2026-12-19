import { Loading, LoadError } from '../components/LoadState.tsx'
import { formatDate, todayString } from '../lib/entries.ts'
import { summaryGroups, summaryStart } from '../lib/summary.ts'
import { primaryButton } from '../styles.ts'
import { useEntries } from '../lib/useEntries.ts'

// A plain record of what was logged, made to print on one page. It shows no
// averages, trends or interpretation, and no danger colours.
function SummaryPage() {
  const today = todayString()
  const { state, reload } = useEntries()
  const groups =
    state.status === 'ready' ? summaryGroups(state.entries, today) : []

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8 print:min-h-0 print:p-0 print:text-[10pt]">
      <div className="mx-auto max-w-3xl print:max-w-none">
        <h1 className="text-4xl font-bold tracking-tight print:text-[14pt]">
          Visit summary: last 90 days
        </h1>
        <p className="mt-4 text-xl print:mt-1 print:text-[10pt]">
          From {formatDate(summaryStart(today))} to {formatDate(today)}. Made on{' '}
          {formatDate(today)}.
        </p>
        <p className="mt-2 print:mt-1">
          Ratings are from 1 (easy) to 5 (very hard). They are your own rating,
          not a clinical score.
        </p>

        <button
          type="button"
          onClick={() => window.print()}
          className={`mt-6 ${primaryButton} print:hidden`}
        >
          Print
        </button>

        {state.status === 'loading' ? (
          <Loading what="your summary" />
        ) : state.status === 'error' ? (
          <LoadError onRetry={reload} />
        ) : groups.length === 0 ? (
          <p className="mt-10 text-xl">No entries in the last 90 days.</p>
        ) : (
          groups.map(({ category, entries }) => (
            <section
              key={category}
              aria-labelledby={`summary-${category}`}
              className="mt-10 break-inside-avoid print:mt-2"
            >
              <h2
                id={`summary-${category}`}
                className="text-2xl font-bold print:text-[11pt]"
              >
                {category}
              </h2>
              <table className="mt-3 w-full border-collapse text-left print:mt-0">
                <thead>
                  <tr className="border-b-2 border-slate-900">
                    <th scope="col" className="py-2 pr-4 print:py-0">
                      Date
                    </th>
                    <th scope="col" className="py-2 pr-4 print:py-0">
                      Rating
                    </th>
                    <th scope="col" className="py-2 print:py-0">
                      Note
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id} className="border-b border-slate-300">
                      <td className="py-2 pr-4 align-top whitespace-nowrap print:py-0">
                        <time dateTime={entry.date}>
                          {formatDate(entry.date, true)}
                        </time>
                      </td>
                      <td className="py-2 pr-4 align-top whitespace-nowrap print:py-0">
                        {entry.rating} out of 5
                      </td>
                      <td className="py-2 align-top print:py-0">
                        {entry.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))
        )}
      </div>
    </main>
  )
}

export default SummaryPage
