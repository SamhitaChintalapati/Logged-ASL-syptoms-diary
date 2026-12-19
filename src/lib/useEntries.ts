import { useCallback, useEffect, useState } from 'react'
import { listEntries } from './api.ts'
import type { Entry } from './entries.ts'

export type EntriesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; entries: Entry[] }

// Loads the signed-in user's entries from the API.
export function useEntries() {
  const [state, setState] = useState<EntriesState>({ status: 'loading' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    listEntries()
      .then((entries) => current && setState({ status: 'ready', entries }))
      .catch(() => current && setState({ status: 'error' }))
    return () => {
      current = false
    }
  }, [version])

  const reload = useCallback(() => {
    setState({ status: 'loading' })
    setVersion((v) => v + 1)
  }, [])

  // Change the loaded list after a successful save or delete.
  const change = useCallback((update: (entries: Entry[]) => Entry[]) => {
    setState((s) =>
      s.status === 'ready'
        ? { status: 'ready', entries: update(s.entries) }
        : s,
    )
  }, [])

  return { state, reload, change }
}
