import { useState, type FormEvent, type ReactNode } from 'react'
import {
  CATEGORIES,
  NOTE_MAX_LENGTH,
  RATINGS,
  todayString,
  validateEntry,
  type Category,
  type EntryErrors,
  type NewEntry,
} from '../lib/entries.ts'
import { primaryButton } from '../styles.ts'

// One large, tappable choice. The real radio input stays in the page (hidden
// visually) so keyboard and screen reader users get normal radio behaviour.
const choice =
  'relative flex min-h-14 cursor-pointer items-center justify-center rounded-lg border-2 border-slate-400 bg-white px-4 text-xl font-semibold text-slate-900 has-[:checked]:border-blue-800 has-[:checked]:bg-blue-800 has-[:checked]:text-white has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-800'

const errorText = 'mt-2 font-semibold text-red-800'

type EntryFormProps = {
  // Starting values. A new entry starts with today's date and nothing picked.
  initial?: NewEntry
  // Saves the entry. If it fails, the form shows a friendly error.
  onSave: (entry: NewEntry) => Promise<void>
  // When set, this message is shown after saving and the form is cleared
  // for the next entry.
  savedMessage?: string
  // The second button next to Save, for example "Back to diary".
  secondaryAction: ReactNode
  // Called when the user presses Escape.
  onEscape?: () => void
}

function EntryForm({
  initial,
  onSave,
  savedMessage,
  secondaryAction,
  onEscape,
}: EntryFormProps) {
  const today = todayString()
  const [date, setDate] = useState(initial?.date ?? today)
  const [category, setCategory] = useState<Category | undefined>(
    initial?.category,
  )
  const [rating, setRating] = useState<number | undefined>(initial?.rating)
  const [note, setNote] = useState(initial?.note ?? '')
  const [errors, setErrors] = useState<EntryErrors>({})
  const [saved, setSaved] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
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
    setSaving(true)
    try {
      await onSave({ ...entry, category: category!, rating: rating! })
    } catch {
      setSaved(false)
      setSaveFailed(true)
      return
    } finally {
      setSaving(false)
    }
    setSaveFailed(false)
    if (!savedMessage) return
    setSaved(true)
    setDate(today)
    setCategory(undefined)
    setRating(undefined)
    setNote('')
  }

  return (
    <>
      <p className="rounded-lg border-2 border-amber-300 bg-amber-50 px-4 py-3 font-medium">
        Demo only: please do not enter real personal or health information.
        Entries are saved in a test database.
      </p>

      <form
        onSubmit={handleSubmit}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && onEscape) onEscape()
        }}
        noValidate
        className="mt-6 space-y-10"
      >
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
                Sorry, the entry could not be saved. Please try again.
              </p>
            )}
          </div>
          <div role="status">
            {saved && (
              <p className="rounded-lg border-2 border-blue-800 bg-blue-50 px-4 py-3 text-xl font-semibold">
                {savedMessage}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="submit"
              aria-disabled={saving}
              className={primaryButton}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            {secondaryAction}
          </div>
        </div>
      </form>
    </>
  )
}

export default EntryForm
