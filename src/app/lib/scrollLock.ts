import { useEffect } from 'react'

// Counted, because one window can still be fading out as the next one opens
// (menu, then search): the page stays still until the last of them has gone.
let locks = 0

/** Keeps the page behind a window from scrolling while the window is open. */
export function useScrollLock(active = true) {
  useEffect(() => {
    if (!active) return
    if (++locks === 1) document.body.style.overflow = 'hidden'
    return () => {
      if (--locks === 0) document.body.style.overflow = ''
    }
  }, [active])
}
