import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { COUNTIES } from '../data/counties'

// Prices differ by branch, and each county is served by one branch. The
// customer's county is remembered on this device so every page shows the
// same prices that checkout will charge.
const KEY = 'seedpro.county'

type CountyState = { county: string | null; setCounty: (county: string) => void }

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
  const setCounty = useCallback((value: string) => {
    if (!(COUNTIES as readonly string[]).includes(value)) return
    setState(value)
    try {
      localStorage.setItem(KEY, value)
    } catch {
      // private mode: keep it for this visit only
    }
  }, [])
  const value = useMemo(() => ({ county, setCounty }), [county, setCounty])
  return <CountyContext.Provider value={value}>{children}</CountyContext.Provider>
}

export function useCounty(): CountyState {
  const ctx = useContext(CountyContext)
  if (!ctx) throw new Error('useCounty outside CountyProvider')
  return ctx
}
