import { AlertCircle, Check, Loader2, Smartphone } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'

import { useMpesaAvailable } from '../../lib/payments'
import { useMoney } from '../lib/currency'
import { Button, inputClass } from './ui'

type Status = 'sent' | 'paid' | 'failed' | 'cancelled' | 'none'
type Phase = { kind: 'idle' } | { kind: 'sending' } | { kind: 'waiting'; since: number } | { kind: 'slow' } | { kind: 'paid'; receipt?: string } | { kind: 'failed'; message: string }

const POLL_MS = 4000
const GIVE_UP_MS = 150_000 // M-Pesa prompts expire after about two minutes

/** "0712345678" -> "0712 345 678" for display. */
const pretty = (p: string) => p.replace(/\s+/g, '').replace(/^(\+?\d{4})(\d{3})(\d+)$/, '$1 $2 $3')

/**
 * After checkout: pay the order with an M-Pesa PIN prompt, through the ERP.
 * The prompt goes to the phone number on the order, for the order's total.
 */
export function MpesaPay({ reference, phone: orderPhone, total }: { reference: string; phone?: string; total?: number }) {
  const { available, sandbox } = useMpesaAvailable()
  const money = useMoney()
  const [phone, setPhone] = useState(orderPhone ?? '')
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  useEffect(() => stop, [])

  const check = useCallback(
    async (number: string): Promise<{ status: Status; receipt?: string; message?: string } | null> => {
      try {
        const r = await fetch(`/api/orders/${encodeURIComponent(reference)}/payment?phone=${encodeURIComponent(number)}`, { cache: 'no-store' })
        return r.ok ? ((await r.json()) as { status: Status; receipt?: string; message?: string }) : null
      } catch {
        return null
      }
    },
    [reference],
  )

  const poll = useCallback(
    (number: string, since: number) => {
      stop()
      timer.current = setTimeout(async () => {
        const res = await check(number)
        if (res?.status === 'paid') return setPhase({ kind: 'paid', receipt: res.receipt })
        if (res && (res.status === 'failed' || res.status === 'cancelled')) {
          return setPhase({ kind: 'failed', message: res.message ?? (res.status === 'cancelled' ? 'The payment was cancelled.' : 'The payment did not go through.') })
        }
        if (Date.now() - since > GIVE_UP_MS) return setPhase({ kind: 'slow' })
        poll(number, since)
      }, POLL_MS)
    },
    [check],
  )

  // Coming back to this page: pick up a payment already made or in progress.
  useEffect(() => {
    if (!available || !orderPhone) return
    let live = true
    check(orderPhone).then((res) => {
      if (!live || !res) return
      if (res.status === 'paid') setPhase({ kind: 'paid', receipt: res.receipt })
      else if (res.status === 'sent') {
        setPhase({ kind: 'waiting', since: Date.now() })
        poll(orderPhone, Date.now())
      }
    })
    return () => {
      live = false
    }
  }, [available, orderPhone, check, poll])

  async function send(e?: FormEvent) {
    e?.preventDefault()
    stop()
    setPhase({ kind: 'sending' })
    try {
      const r = await fetch(`/api/orders/${encodeURIComponent(reference)}/pay`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone }),
      })
      const body = (await r.json().catch(() => null)) as { error?: string } | null
      if (!r.ok) {
        if (r.status === 409) {
          // Already paid (or closed): show what the ERP says.
          const res = await check(phone)
          if (res?.status === 'paid') return setPhase({ kind: 'paid', receipt: res.receipt })
        }
        return setPhase({ kind: 'failed', message: body?.error ?? 'Something went wrong. Please try again.' })
      }
      const since = Date.now()
      setPhase({ kind: 'waiting', since })
      poll(phone, since)
    } catch {
      setPhase({ kind: 'failed', message: "We couldn't reach M-Pesa just now. Please try again." })
    }
  }

  async function checkAgain() {
    setPhase({ kind: 'sending' })
    const res = await check(phone)
    if (res?.status === 'paid') return setPhase({ kind: 'paid', receipt: res.receipt })
    if (res?.status === 'sent') {
      setPhase({ kind: 'waiting', since: Date.now() })
      return poll(phone, Date.now())
    }
    setPhase({ kind: 'failed', message: res?.message ?? "We haven't received the payment. You can send the prompt again." })
  }

  if (!available) return null
  const amount = total ? money(total) : 'the order total'

  return (
    <section aria-live="polite" className="mt-8 rounded-card border border-line bg-surface p-5 text-left sm:p-6">
      {phase.kind === 'paid' ? (
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white">
            <Check className="size-5" />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold">Paid with M-Pesa</h2>
            <p className="mt-1 text-[14.5px] text-muted">
              Thank you. {phase.receipt ? <>Your M-Pesa receipt is <span className="font-medium text-fg">{phase.receipt}</span>. </> : null}
              We've marked order {reference} as paid and will call you to arrange delivery.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
              <Smartphone className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[17px] font-semibold">Pay now with M-Pesa</h2>
              <p className="mt-1 text-[14.5px] text-muted">
                Get an M-Pesa prompt on your phone for {amount}. Or pay on delivery: there's nothing more to do.
              </p>
              {sandbox && <p className="mt-1 text-[12.5px] font-medium text-accent">Test mode: no real money is taken.</p>}
            </div>
          </div>

          {phase.kind === 'waiting' ? (
            <div className="mt-5 flex items-start gap-3 rounded-control bg-accent-soft/60 p-4 text-[14.5px]">
              <Loader2 className="mt-0.5 size-5 shrink-0 animate-spin text-accent" />
              <p>
                Check your phone <span className="font-medium">{pretty(phone)}</span> and enter your M-Pesa PIN to pay {amount}. This page updates by itself.
              </p>
            </div>
          ) : phase.kind === 'slow' ? (
            <div className="mt-5 rounded-control bg-surface-2 p-4 text-[14.5px]">
              <p>We haven't heard back from M-Pesa yet. If you entered your PIN, check again; otherwise send a new prompt.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={checkAgain}>
                  Check again
                </Button>
                <Button size="sm" variant="secondary" onClick={() => send()}>
                  Send a new prompt
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={send} className="mt-5">
              {orderPhone ? (
                <p className="text-[14px] text-muted">
                  We'll send the prompt to <span className="font-medium text-fg">{pretty(orderPhone)}</span>, the number on your order.
                </p>
              ) : (
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium">The phone number you ordered with</span>
                  <input type="tel" required className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="07xx xxx xxx" />
                </label>
              )}
              {phase.kind === 'failed' && (
                <p className="mt-3 flex items-start gap-2 text-[14px] text-accent">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {phase.message}
                </p>
              )}
              <Button type="submit" loading={phase.kind === 'sending'} className="mt-4 w-full sm:w-auto">
                {phase.kind === 'failed' ? 'Try again' : 'Send M-Pesa prompt'}
              </Button>
            </form>
          )}
        </>
      )}
    </section>
  )
}
