import { secondaryButton } from '../styles.ts'

export function Loading({ what }: { what: string }) {
  return (
    <p role="status" className="mt-10 text-xl">
      Loading {what}…
    </p>
  )
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="mt-10">
      <p className="text-xl font-semibold">
        Sorry, your diary could not be loaded. Please try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`mt-4 ${secondaryButton}`}
      >
        Try again
      </button>
    </div>
  )
}
