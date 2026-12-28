import { useSyncExternalStore } from 'react'

// The opening screen itself is in index.html, so it shows before this script
// has loaded. This decides when to take it away: once the logo has had time to
// finish drawing and the first screen's font and photo are in, or after
// MAX_WAIT on a slow connection. Products do not hold it up; they have their
// own skeletons.
const FIRST_VISIT_MS = 1700
const REPEAT_MS = 500
const MAX_WAIT_MS = 4500
const SEEN = 'seedpro.opened'

const root = document.documentElement
let booted = !root.classList.contains('booting')
let started = false
const listeners = new Set<() => void>()

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function firstOpenInThisTab(): boolean {
  try {
    if (sessionStorage.getItem(SEEN)) return false
    sessionStorage.setItem(SEEN, '1')
  } catch {
    // Private mode: treat every load as the first.
  }
  return true
}

function photo(src: string): Promise<unknown> {
  const img = new Image()
  img.src = src
  return img.decode().catch(() => null)
}

export async function finishBoot() {
  if (started || booted) return
  started = true
  const minimum = firstOpenInThisTab() ? FIRST_VISIT_MS : REPEAT_MS
  const ready = Promise.all([document.fonts.ready, location.pathname === '/' ? photo('/images/lookbook.jpg') : null])
  // performance.now() counts from the start of the page load, which is when the screen appeared.
  await Promise.all([wait(minimum - performance.now()), Promise.race([ready, wait(MAX_WAIT_MS - performance.now())])])
  const screen = document.getElementById('boot')
  screen?.classList.add('ready')
  await wait(180)
  screen?.classList.add('done')
  booted = true
  listeners.forEach((notify) => notify())
  await wait(700)
  root.classList.remove('booting')
  screen?.remove()
}

/** False while the opening screen covers the page. */
export function useBooted(): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => booted,
  )
}
