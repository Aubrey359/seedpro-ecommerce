import { useCallback, useEffect, useRef, useState } from 'react'

/** Feedback for an instant action: a short loader, the action, then a tick. */
export function useQuickAction(action: () => void): { phase: 'idle' | 'busy' | 'done'; run: () => void } {
  const [phase, setPhase] = useState<'idle' | 'busy' | 'done'>('idle')
  const latest = useRef(action)
  const timer = useRef<number | undefined>(undefined)
  const busy = useRef(false)
  useEffect(() => {
    latest.current = action
  })
  // Only the tick is cancelled on unmount: a tapped "Add to bag" must still land.
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const run = useCallback(() => {
    if (busy.current) return
    busy.current = true
    window.clearTimeout(timer.current)
    setPhase('busy')
    window.setTimeout(() => {
      busy.current = false
      latest.current()
      setPhase('done')
      timer.current = window.setTimeout(() => setPhase('idle'), 1500)
    }, 420)
  }, [])

  return { phase, run }
}
