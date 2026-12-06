import { type ReactNode } from 'react'

/** Every price in src/data/products.ts is in Kenyan shillings (KES). */
export const KES_PER_USD = 130

export const formatKes = (kes: number) => `KSh ${Math.round(kes).toLocaleString('en-KE')}`

export function CurrencyProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}

/** For components that only need to format prices. */
export const useMoney = () => formatKes