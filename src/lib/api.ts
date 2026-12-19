import type { Entry, NewEntry } from './entries.ts'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const SIGNED_OUT = 'logged:signed-out'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    // The session ended (for example after 7 days): go back to Sign in.
    if (response.status === 401) window.dispatchEvent(new Event(SIGNED_OUT))
    throw new ApiError(response.status, body.error ?? 'Request failed')
  }
  return body as T
}

// Entries come back in the order they were saved.
export const listEntries = () => request<Entry[]>('/api/entries')

export const getEntry = (id: string) =>
  request<Entry>(`/api/entries/${encodeURIComponent(id)}`)

export const createEntry = (entry: NewEntry) =>
  request<Entry>('/api/entries', {
    method: 'POST',
    body: JSON.stringify(entry),
  })

export const updateEntry = (id: string, entry: NewEntry) =>
  request<Entry>(`/api/entries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(entry),
  })

export const deleteEntry = (id: string) =>
  request<{ deleted: true }>(`/api/entries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })

export const addDemoEntries = () =>
  request<Entry[]>('/api/entries/demo', { method: 'POST' })
