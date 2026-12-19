import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Pages load data asynchronously; give slow machines (and CI) time to
// finish before a "findBy" gives up.
configure({ asyncUtilTimeout: 3000 })

// Vitest globals are off, so Testing Library cannot register cleanup itself.
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

// jsdom does not support <dialog> popups yet (real browsers do), so give
// tests a simple stand-in: open and close, with the same "close" event.
if (
  typeof HTMLDialogElement !== 'undefined' &&
  !HTMLDialogElement.prototype.showModal
) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}
