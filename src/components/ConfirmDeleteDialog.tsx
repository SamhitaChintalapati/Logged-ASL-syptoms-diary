import { useEffect, useRef } from 'react'
import { formatDate, type Entry } from '../lib/entries.ts'
import { primaryButton, secondaryButton } from '../styles.ts'

type ConfirmDeleteDialogProps = {
  entry: Entry
  onConfirm: () => void
  onCancel: () => void
}

// Uses the browser's own <dialog>: it keeps keyboard focus inside while it
// is open and closes when the user presses Escape.
function ConfirmDeleteDialog({
  entry,
  onConfirm,
  onCancel,
}: ConfirmDeleteDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancelButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // In development React runs this twice, so only open it once.
    if (!dialog.current?.open) dialog.current?.showModal()
    // Cancel gets focus first, so pressing Enter by mistake is safe.
    cancelButton.current?.focus()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="delete-title"
      aria-describedby="delete-description"
      onClose={onCancel}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border-2 border-slate-400 bg-white p-6 text-lg text-slate-900 backdrop:bg-slate-900/50"
    >
      <h2 id="delete-title" className="text-2xl font-bold">
        Are you sure?
      </h2>
      <p id="delete-description" className="mt-4 text-xl leading-relaxed">
        This deletes the {entry.category} entry from {formatDate(entry.date)}.
        You cannot undo this.
      </p>
      <div className="mt-6 flex flex-wrap gap-4">
        <button
          type="button"
          ref={cancelButton}
          onClick={() => dialog.current?.close()}
          className={secondaryButton}
        >
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className={primaryButton}>
          Delete
        </button>
      </div>
    </dialog>
  )
}

export default ConfirmDeleteDialog
