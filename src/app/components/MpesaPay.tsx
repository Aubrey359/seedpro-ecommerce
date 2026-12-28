import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useT } from '../../i18n'
import { useMoney } from '../lib/currency'
import { LeafLoader } from './loading'
import { Button, inputClass } from './ui'

export type PaymentOptions = { mpesa: boolean; bank: boolean; sandbox: boolean }

/** Which M-Pesa prompts the ERP has set up; null while loading. Anything
 * other than a clear answer counts as "not set up". */
export function usePaymentOptions(): PaymentOptions | null {
  const [options, setOptions] = useState<PaymentOptions | null>(null)
  useEffect(() => {
    let live = true
    fetch('/api/payments')
      .then((r) => (r.ok ? (r.json() as Promise<Partial<PaymentOptions>>) : null))
      .catch(() => null)
      .then((body: Partial<PaymentOptions> | null) => {
        if (live) setOptions({ mpesa: body?.mpesa === true, bank: body?.bank === true, sandbox: body?.sandbox === true })
      })
    return () => {
      live = false
    }
  }, [])
  return options
}

const POLL_EVERY = 3_000
const POLL_FOR = 150_000

type Target = 'mpesa' | 'bank'
type State =
  | { kind: 'idle' }
  | { kind: 'sending'; target: Target }
  | { kind: 'waiting' }
  | { kind: 'paid'; receipt?: string }
  | { kind: 'failed'; message: string }
  | { kind: 'timeout'; checking?: boolean; note?: string }

type PaymentStatus = { status?: string; receipt?: string; message?: string; error?: string }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function checkPayment(reference: string, phone: string): Promise<PaymentStatus | null> {
  try {
    const r = await fetch(`/api/orders/${encodeURIComponent(reference)}/payment?phone=${encodeURIComponent(phone)}`, { cache: 'no-store' })
    return (await r.json().catch(() => null)) as PaymentStatus | null
  } catch {
    return null
  }
}

/** "Pay with M-Pesa" for an order that is already placed. Hidden unless the
 * ERP says prompts are set up; paying on delivery stays open either way. */
export function MpesaPay({ reference, total, phone: orderPhone }: { reference: string; total: number; phone: string }) {
  const t = useT()
  const money = useMoney()
  const options = usePaymentOptions()
  const [phone, setPhone] = useState(orderPhone)
  const [state, setState] = useState<State>({ kind: 'idle' })
  // Bumped on every new prompt and on unmount, so a stale polling loop stops.
  const run = useRef(0)
  useEffect(() => () => void run.current++, [])

  if (!options || (!options.mpesa && !options.bank)) return null

  function finish(status: PaymentStatus | null): boolean {
    if (status?.status === 'paid') {
      setState({ kind: 'paid', receipt: status.receipt })
      return true
    }
    if (status?.status === 'failed' || status?.status === 'cancelled') {
      setState({ kind: 'failed', message: status.message || (status.status === 'cancelled' ? 'The payment was cancelled on the phone.' : 'The payment did not go through.') })
      return true
    }
    return false
  }

  async function pay(target: Target) {
    const mine = ++run.current
    setState({ kind: 'sending', target })
    type Sent = { status?: string; error?: string }
    try {
      const r = await fetch(`/api/orders/${encodeURIComponent(reference)}/pay`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, target }),
      })
      const sent = (await r.json().catch(() => null)) as Sent | null
      if (!r.ok || sent?.status !== 'sent') throw new Error(sent?.error || 'M-Pesa could not send the prompt.')
    } catch (err) {
      if (mine === run.current) setState({ kind: 'failed', message: err instanceof Error ? err.message : 'M-Pesa could not send the prompt.' })
      return
    }
    if (mine !== run.current) return
    setState({ kind: 'waiting' })
    const until = Date.now() + POLL_FOR
    while (Date.now() < until) {
      await wait(POLL_EVERY)
      if (mine !== run.current) return
      const status = await checkPayment(reference, phone)
      if (mine !== run.current) return
      if (finish(status)) return
    }
    setState({ kind: 'timeout' })
  }

  async function checkAgain() {
    const mine = ++run.current
    setState({ kind: 'timeout', checking: true })
    const status = await checkPayment(reference, phone)
    if (mine !== run.current) return
    if (!finish(status)) setState({ kind: 'timeout', note: 'Still no answer from M-Pesa. If you entered your PIN, wait a minute and check again.' })
  }

  const busy = state.kind === 'sending' || state.kind === 'waiting'

  return (
    <section className="mt-10 rounded-card border border-line bg-surface p-6 text-left">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[16px] font-medium">{t('Pay with M-Pesa')}</h2>
          <p className="mt-1 text-[14px] text-muted">{t('Optional: you can also pay on delivery.')}</p>
        </div>
        {options.sandbox && <span className="shrink-0 rounded-full border border-line-strong px-2.5 py-1 text-[12px] font-medium text-muted">{t('Test mode')}</span>}
      </div>
      <div className="mt-4 flex justify-between border-t border-line pt-4 text-[16px] font-medium">
        <span>{t('Order total')}</span>
        <span className="tabular-nums">{money(total)}</span>
      </div>

      {state.kind === 'paid' ? (
        <div className="mt-5 flex items-start gap-3 rounded-[14px] bg-accent-soft p-4 text-[14.5px]">
          <Check className="mt-0.5 size-5 shrink-0 text-accent" />
          <p>
            {t('Paid. Thank you!')}
            {state.receipt && (
              <>
                {' '}
                {t('M-Pesa code')} <span className="font-medium tabular-nums">{state.receipt}</span>.
              </>
            )}
          </p>
        </div>
      ) : (
        <>
          <label className="mt-5 block">
            <span className="mb-1.5 block text-[13px] font-medium">{t('M-Pesa phone number (the one on the order)')}</span>
            <input type="tel" required className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} disabled={busy} autoComplete="tel" placeholder="07xx xxx xxx" />
          </label>

          {state.kind === 'waiting' && (
            <p className="mt-4 flex items-center gap-2 text-[14.5px]" role="status">
              <LeafLoader className="size-5 text-accent" />
              {t('Check your phone and enter your M-Pesa PIN…')}
            </p>
          )}
          {state.kind === 'failed' && (
            <p className="mt-4 text-[14px] text-maroon" role="alert">
              {t(state.message)}
            </p>
          )}
          {state.kind === 'timeout' && (
            <p className="mt-4 text-[14px] text-muted" role="status">
              {t(state.note ?? 'We have not heard back from M-Pesa yet. If you entered your PIN, check again in a moment.')}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {state.kind === 'timeout' ? (
              <>
                <Button onClick={checkAgain} loading={state.checking}>
                  {t('Check again')}
                </Button>
                <Button variant="secondary" onClick={() => setState({ kind: 'idle' })}>
                  {t('Send a new prompt')}
                </Button>
              </>
            ) : state.kind === 'failed' ? (
              <Button onClick={() => setState({ kind: 'idle' })}>{t('Try again')}</Button>
            ) : (
              <>
                {options.mpesa && (
                  <Button onClick={() => pay('mpesa')} loading={state.kind === 'sending' && state.target === 'mpesa'} disabled={busy}>
                    {t('Pay with M-Pesa')}
                  </Button>
                )}
                {options.bank && (
                  <Button variant={options.mpesa ? 'secondary' : 'primary'} onClick={() => pay('bank')} loading={state.kind === 'sending' && state.target === 'bank'} disabled={busy}>
                    {t('Pay into bank (via M-Pesa)')}
                  </Button>
                )}
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
