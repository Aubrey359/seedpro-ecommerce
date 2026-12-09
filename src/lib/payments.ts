import { useEffect, useState } from 'react'

export type PaymentOptions = { mpesa: boolean; bank: boolean; sandbox: boolean }

let request: Promise<PaymentOptions> | null = null

function load(): Promise<PaymentOptions> {
  request ??= fetch('/api/payments', { signal: AbortSignal.timeout(8000) })
    .then((r) => (r.ok ? (r.json() as Promise<PaymentOptions>) : { mpesa: false, bank: false, sandbox: true }))
    .catch(() => {
      request = null
      return { mpesa: false, bank: false, sandbox: true }
    })
  return request
}

// While the ERP's M-Pesa is in sandbox (test) mode, customers aren't offered
// it: staff try it by opening the site once with ?test-payments=1.
function testingAllowed(): boolean {
  try {
    if (new URLSearchParams(location.search).get('test-payments') === '1') sessionStorage.setItem('seedpro.test-payments', '1')
    return sessionStorage.getItem('seedpro.test-payments') === '1'
  } catch {
    return false
  }
}

/** Whether customers can pay for an order with M-Pesa; null while loading. */
export function useMpesaAvailable(): { available: boolean | null; sandbox: boolean } {
  const [state, setState] = useState<{ available: boolean | null; sandbox: boolean }>({ available: null, sandbox: false })
  useEffect(() => {
    let live = true
    load().then((o) => live && setState({ available: o.mpesa && (!o.sandbox || testingAllowed()), sandbox: o.sandbox }))
    return () => {
      live = false
    }
  }, [])
  return state
}
