import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { COUNTIES } from '../data/counties'

// Prices differ by branch, and each county is served by one branch. The
// customer's county is remembered on this device so every page shows the
// same prices that checkout will charge.
const KEY = 'seedpro.county'

type CountyState = {
  county: string | null
  setCounty: (county: string) => void
  /** True while the customer is choosing their location again. */
  choosing: boolean
  /** Open the "which branch are you close to?" window. */
  chooseLocation: (open?: boolean) => void
}

const CountyContext = createContext<CountyState | null>(null)

function saved(): string | null {
  try {
    const value = localStorage.getItem(KEY)
    return value && (COUNTIES as readonly string[]).includes(value) ? value : null
  } catch {
    return null
  }
}

export function CountyProvider({ children }: { children: ReactNode }) {
  const [county, setState] = useState<string | null>(saved)
  const [choosing, setChoosing] = useState(false)
  const chooseLocation = useCallback((open = true) => setChoosing(open), [])
  const setCounty = useCallback((value: string) => {
    if (!(COUNTIES as readonly string[]).includes(value)) return
    setState(value)
    setChoosing(false)
    try {
      localStorage.setItem(KEY, value)
    } catch {
      // private mode: keep it for this visit only
    }
  }, [])
  const value = useMemo(() => ({ county, setCounty, choosing, chooseLocation }), [county, setCounty, choosing, chooseLocation])
  return <CountyContext.Provider value={value}>{children}</CountyContext.Provider>
}

export function useCounty(): CountyState {
  const ctx = useContext(CountyContext)
  if (!ctx) throw new Error('useCounty outside CountyProvider')
  return ctx
}
