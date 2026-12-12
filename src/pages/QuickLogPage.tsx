import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  addEntry,
  CATEGORIES,
  NOTE_MAX_LENGTH,
  RATINGS,
  todayString,
  validateEntry,
  type Category,
  type EntryErrors,
} from '../lib/entries.ts'

// One large, tappable choice. The real radio input stays in the page (hidden
// visually) so keyboard and screen reader users get normal radio behaviour.
const choice =
  'relative flex min-h-14 cursor-pointer items-center justify-center rounded-lg border-2 border-slate-400 bg-white px-4 text-xl font-semibold text-slate-900 has-[:checked]:border-blue-800 has-[:checked]:bg-blue-800 has-[:checked]:text-white has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-800'

const errorText = 'mt-2 font-semibold text-red-800'

function QuickLogPage() {
  const today = todayString()
  const [date, setDate] = useState(today)
  const [category, setCategory] = useState<Category | undefined>()
  const [rating, setRating] = useState<number | undefined>()
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<EntryErrors>({})
  const [saved, setSaved] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entry = { date, category, rating, note: note.trim() }
    const found = validateEntry(entry, today)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setSaved(false)
      // Move to the first thing to fix, so it is on screen.
      const first = (['date', 'category', 'rating', 'note'] as const).find(
        (field) => found[field],
      )
      if (first) {
        event.currentTarget
          .querySelector<HTMLElement>(`[name="${first}"]`)
          ?.focus()
      }
      return
    }
    try {
      addEntry({ ...entry, category: category!, rating: rating! })
    } catch {
      setSaved(false)
      setSaveFailed(true)
      return
    }
    setSaveFailed(false)
    setSaved(true)
    setDate(today)
    setCategory(undefined)
    setRating(undefined)
    setNote('')
  }

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Log a symptom</h1>
        <p className="mt-4 text-xl leading-relaxed">
          Pick a date, one category and how hard it was today.
        </p>
        <p className="mt-4 rounded-lg border-2 border-amber-300 bg-amber-50 px-4 py-3 font-medium">
          Demo only: please do not enter real personal or health information.
          Entries are saved only in this browser.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-10">
          <div>
            <label htmlFor="date" className="block text-2xl font-semibold">
              Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              value={date}
              max={today}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={errors.date ? 'date-error' : undefined}
              className="mt-3 min-h-14 w-full rounded-lg border-2 border-slate-400 px-4 text-xl sm:w-auto"
            />
            {errors.date && (
              <p id="date-error" className={errorText}>
                {errors.date}
              </p>
            )}
          </div>

          <fieldset
            aria-describedby={errors.category ? 'category-error' : undefined}
          >
            <legend className="text-2xl font-semibold">Category</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {CATEGORIES.map((name) => (
                <label key={name} className={choice}>
                  <input
                    type="radio"
                    name="category"
                    value={name}
                    checked={category === name}
                    onChange={() => setCategory(name)}
                    className="sr-only"
                  />
                  {name}
                </label>
              ))}
            </div>
            {errors.category && (
              <p id="category-error" className={errorText}>
                {errors.category}
              </p>
            )}
          </fieldset>

          <fieldset
            aria-describedby={
              errors.rating ? 'rating-help rating-error' : 'rating-help'
            }
          >
            <legend className="text-2xl font-semibold">
              How hard was it today?
            </legend>
            <p id="rating-help" className="mt-1 text-slate-700">
              1 = easy, 5 = very hard. This is your own rating, not a clinical
              score.
            </p>
            <div className="mt-3 grid grid-cols-5 gap-3">
              {RATINGS.map((value) => (
                <label key={value} className={choice}>
                  <input
                    type="radio"
                    name="rating"
                    value={value}
                    checked={rating === value}
                    onChange={() => setRating(value)}
                    className="sr-only"
                  />
                  {value}
                </label>
              ))}
            </div>
            {errors.rating && (
              <p id="rating-error" className={errorText}>
                {errors.rating}
              </p>
            )}
          </fieldset>

          <div>
            <label htmlFor="note" className="block text-2xl font-semibold">
              Note (optional)
            </label>
            <textarea
              id="note"
              name="note"
              value={note}
              maxLength={NOTE_MAX_LENGTH}
              rows={3}
              onChange={(event) => setNote(event.target.value)}
              aria-describedby="note-count"
              className="mt-3 w-full rounded-lg border-2 border-slate-400 px-4 py-3 text-xl"
            />
            <p id="note-count" className="mt-1 text-slate-700">
              {NOTE_MAX_LENGTH - note.length} characters left
            </p>
          </div>

          <div className="space-y-4">
            <div role="alert">
              {saveFailed && (
                <p className="rounded-lg border-2 border-slate-400 px-4 py-3 text-xl font-semibold">
                  Sorry, the entry could not be saved in this browser. Please
                  try again.
                </p>
              )}
            </div>
            <div role="status">
              {saved && (
                <p className="rounded-lg border-2 border-blue-800 bg-blue-50 px-4 py-3 text-xl font-semibold">
                  Entry saved.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-4">
              <button
                type="submit"
                className="inline-flex min-h-14 items-center rounded-lg bg-blue-800 px-8 text-xl font-semibold text-white hover:bg-blue-900 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
              >
                Save
              </button>
              <Link
                to="/app"
                className="inline-flex min-h-14 items-center rounded-lg border-2 border-blue-800 px-8 text-xl font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
              >
                Back to diary
              </Link>
            </div>
          </div>
        </form>
      </div>
    </main>
  )
}

export default QuickLogPage
