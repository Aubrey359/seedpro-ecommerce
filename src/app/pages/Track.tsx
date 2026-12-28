import { Check, Phone, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router'

import { useLang, useT } from '../../i18n'
import { BackLink, Button, Container, inputClass } from '../components/ui'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'

type Status = 'new' | 'confirmed' | 'fulfilled' | 'dispatched' | 'delivered' | 'cancelled'
type Order = { reference: string; status: Status; paid: boolean; total: number; placedAt: string }

const steps: { status: Status; title: string; body: string }[] = [
  { status: 'new', title: 'Order received', body: 'We have your order and will call you to confirm it.' },
  { status: 'confirmed', title: 'Confirmed', body: 'We have confirmed the order and the drop-off point.' },
  { status: 'fulfilled', title: 'Packed', body: 'Your products are packed and ready to leave the branch.' },
  { status: 'dispatched', title: 'On the way', body: 'Your order has left the branch.' },
  { status: 'delivered', title: 'Delivered', body: 'Your order has arrived. Thank you for choosing SeedPro.' },
]

export function Track() {
  const t = useT()
  // Arriving from the confirmation page: the number and phone are already known.
  const known = (useLocation() as { state?: { reference?: string; phone?: string } | null }).state
  const [reference, setReference] = useState(known?.reference ?? '')
  const [phone, setPhone] = useState(known?.phone ?? '')
  const [state, setState] = useState<{ kind: 'idle' | 'looking' } | { kind: 'found'; order: Order } | { kind: 'error'; message: string }>({ kind: 'idle' })
  const run = useRef(0)

  const look = useCallback(async (ref: string, tel: string) => {
    const mine = ++run.current
    setState({ kind: 'looking' })
    let next: typeof state
    try {
      const response = await fetch('/api/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reference: ref, phone: tel }) })
      const body = (await response.json().catch(() => null)) as (Order & { error?: string }) | null
      next = response.ok && body?.status ? { kind: 'found', order: body } : { kind: 'error', message: body?.error ?? 'Something went wrong. Please try again.' }
    } catch {
      next = { kind: 'error', message: 'No connection. Check your internet and try again.' }
    }
    if (mine === run.current) setState(next)
  }, [])

  const started = useRef(false)
  useEffect(() => {
    if (started.current || !known?.reference || !known.phone) return
    started.current = true
    void look(known.reference, known.phone)
  }, [known, look])

  function submit(e: FormEvent) {
    e.preventDefault()
    void look(reference, phone)
  }

  return (
    <Container className="pt-10 sm:pt-14">
      <BackLink to="/" label={t('Home')} />
      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h1 className="font-display text-[35px] sm:text-[45px]">{t('Track your order')}</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">{t('Your order number was on the screen when you ordered. It looks like WEB-000012.')}</p>
          <form onSubmit={submit} className="mt-7 grid gap-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium">{t('Order number')}</span>
              <input required maxLength={40} autoCapitalize="characters" autoCorrect="off" className={inputClass} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="WEB-000012" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium">{t('Phone number you ordered with')}</span>
              <input type="tel" required maxLength={40} className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="07xx xxx xxx" />
            </label>
            <Button type="submit" size="lg" loading={state.kind === 'looking'}>
              {state.kind === 'looking' ? t('Looking for your order…') : t('Find my order')}
            </Button>
          </form>
          {state.kind === 'error' && (
            <p role="alert" className="mt-4 rounded-control bg-maroon-soft px-4 py-3 text-[14.5px] text-maroon">
              {t(state.message)}
            </p>
          )}
        </div>
        <div role="status">{state.kind === 'found' && <Progress order={state.order} />}</div>
      </div>
    </Container>
  )
}

function Progress({ order }: { order: Order }) {
  const t = useT()
  const { lang } = useLang()
  const money = useMoney()
  const at = steps.findIndex((s) => s.status === order.status)
  const placed = new Date(order.placedAt)
  return (
    <section className="rounded-card border border-line bg-surface p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-line pb-5">
        <div>
          <h2 className="font-display text-[24px] tabular-nums">{order.reference}</h2>
          {!Number.isNaN(placed.getTime()) && (
            <p className="mt-1 text-[14px] text-muted">
              {t('Ordered on {date}', { date: placed.toLocaleDateString(lang === 'sw' ? 'sw-KE' : 'en-KE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Nairobi' }) })}
            </p>
          )}
        </div>
        <div className="sm:text-right">
          <p className="text-[19px] font-semibold tabular-nums text-accent-strong">{money(order.total)}</p>
          <p className="mt-1 text-[14px] text-muted">{order.paid ? t('Paid') : t('Pay on delivery')}</p>
        </div>
      </div>

      {order.status === 'cancelled' ? (
        <div className="flex gap-4 pt-6">
          <span className="round grid size-9 shrink-0 place-items-center rounded-full bg-maroon text-white">
            <X className="size-5" />
          </span>
          <div>
            <p className="pt-1.5 text-[16px] font-semibold">{t('Order cancelled')}</p>
            <p className="mt-1 text-[14.5px] text-muted">{t('This order was cancelled. If that is a surprise, call us and we will help.')}</p>
          </div>
        </div>
      ) : (
        <ol className="pt-6">
          {steps.map((step, i) => {
            const done = i < at || order.status === 'delivered'
            const current = i === at
            return (
              <li key={step.status} aria-current={current ? 'step' : undefined} className="relative flex gap-4 pb-7 last:pb-0">
                {i < steps.length - 1 && <span aria-hidden className={cx('absolute bottom-0 left-[17px] top-9 w-0.5', i < at ? 'bg-accent' : 'bg-line')} />}
                <span className={cx('round relative grid size-9 shrink-0 place-items-center rounded-full border-2', done ? 'border-accent bg-accent text-white' : current ? 'border-accent bg-accent-soft' : 'border-line bg-surface')}>
                  {done ? <Check className="size-5" /> : current ? <span className="round size-3 rounded-full bg-accent" /> : null}
                </span>
                <div className="pt-1.5">
                  <p className={cx('text-[16px] leading-tight', done || current ? 'font-semibold' : 'text-muted')}>{t(step.title)}</p>
                  {current && <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{t(step.body)}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <a href="tel:+254719332102" className="mt-7 flex items-center gap-2 border-t border-line pt-5 text-[14.5px] font-medium text-accent">
        <Phone className="size-4" />
        {t('Questions about this order? Call {phone}', { phone: '+254 719 332 102' })}
      </a>
    </section>
  )
}
