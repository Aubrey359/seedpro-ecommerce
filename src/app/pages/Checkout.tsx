import { Check } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'

import { COUNTIES } from '../../data/counties'
import { SHIPPING_FEE, imageFor } from '../../data/products'
import { useT } from '../../i18n'
import { LeafLoader, Photo } from '../components/loading'
import { MpesaPay, usePaymentOptions } from '../components/MpesaPay'
import { BackLink, Button, ButtonLink, Container, inputClass } from '../components/ui'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { useCounty } from '../../lib/county'

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
    </label>
  )
}

export function Checkout() {
  const t = useT()
  const cart = useCart()
  const money = useMoney()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  // The same county the prices are for: changing it here re-prices the bag.
  const { county: chosenCounty, setCounty } = useCounty()
  const county = chosenCounty ?? ''
  const [town, setTown] = useState('')
  const [landmark, setLandmark] = useState('')
  const [notes, setNotes] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  // Once the order is placed the cart is emptied on purpose, so the guard
  // below must not bounce to the shop before the confirmation renders.
  const placed = useRef(false)
  const payments = usePaymentOptions()
  const canPayNow = Boolean(payments && (payments.mpesa || payments.bank))

  // A saved bag can hold products that only the ERP catalogue knows, so wait
  // for it to load before deciding the bag is empty.
  if (!placed.current && cart.loading && cart.lines.length > 0) {
    return <Container className="flex min-h-[50vh] items-center justify-center">
        <p className="flex flex-col items-center gap-4 text-[15px] text-muted" role="status">
          <LeafLoader className="size-10 text-accent" />
          {t('Loading your bag…')}
        </p>
      </Container>
  }
  if (!placed.current && cart.items.length === 0) return <Navigate to="/shop" replace />

  const shipping = SHIPPING_FEE
  const total = cart.subtotal + shipping

  async function submit(e: FormEvent) {
    e.preventDefault()
    setState('sending')
    setError('')
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email.trim() || undefined,
          phone: phone,
          delivery: { county, town, landmark },
          notes: notes || undefined,
          items: cart.items.map((i) => ({ id: i.slug, option: i.option, quantity: i.quantity })),
        }),
      })
      const body = (await response.json().catch(() => null)) as { reference?: string; total?: number; error?: string } | null
      if (!response.ok || !body?.reference) throw new Error(body?.error ?? 'Something went wrong.')
      const summary: OrderSummary = { reference: body.reference, email: email, phone: phone, total: body.total ?? total }
      rememberOrder(summary)
      placed.current = true
      cart.clear()
      navigate(`/order/${body.reference}`, { state: summary })
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  return (
    <Container className="pt-10 sm:pt-14">
      <BackLink to="/shop" label={t('Back to shop')} />
      <h1 className="font-display mt-4 text-[35px] sm:text-[45px]">{t('Checkout')}</h1>
      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">
        <form onSubmit={submit} className="flex flex-col gap-10">
          <section>
            <h2 className="text-[16px] font-medium">{t('Contact')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t('Name')} className="block sm:col-span-2">
                <input required className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </Field>
              <Field label={t('Email (optional)')} className="block">
                <input type="email" maxLength={200} className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </Field>
              <Field label={t('Phone (for delivery)')} className="block">
                <input type="tel" required className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="07xx xxx xxx" />
              </Field>
            </div>
          </section>
          <section>
            <h2 className="text-[16px] font-medium">{t('Delivery')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t('County (prices follow the branch that serves it)')} className="block">
                <select required className={inputClass} value={county} onChange={(e) => setCounty(e.target.value)} autoComplete="address-level1">
                  <option value="" disabled>
                    {t('Choose a county')}
                  </option>
                  {COUNTIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t('Town or area')} className="block">
                <input required maxLength={80} className={inputClass} value={town} onChange={(e) => setTown(e.target.value)} autoComplete="address-level2" placeholder={t('e.g. Kabati')} />
              </Field>
              <Field label={t('Landmark or drop-off point')} className="block sm:col-span-2">
                <input required maxLength={160} className={inputClass} value={landmark} onChange={(e) => setLandmark(e.target.value)} autoComplete="street-address" placeholder={t('e.g. Next to Kabati market, or the stage name')} />
              </Field>
              <Field label={t('Notes for the sales desk (optional)')} className="block sm:col-span-2">
                <textarea maxLength={500} rows={3} className={`${inputClass} h-auto py-3`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('Crop, best time to call, or anything else we should know')} />
              </Field>
            </div>
          </section>
          <p className="rounded-card border border-line bg-surface p-5 text-[14px] text-muted">
            {t('We record this order straight away and call the number above to confirm delivery.')}{' '}
            {canPayNow ? t('Once it is placed you can pay with M-Pesa straight away, or pay on delivery.') : t('Payment is on delivery.')}
          </p>
          {state === 'error' && <p role="alert" className="text-[14px] text-maroon">{t(error)}</p>}
          <Button type="submit" size="lg" loading={state === 'sending'} className="w-full sm:w-auto">
            {state === 'sending' ? t('Placing your order…') : t('Place order')}
          </Button>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-line bg-surface p-6">
            <h2 className="text-[16px] font-medium">{t('Order summary')}</h2>
            <ul className="mt-4 divide-y divide-line">
              {cart.items.map((item) => (
                <li key={`${item.slug}-${item.option ?? ''}`} className="flex items-center gap-4 py-3">
                  <span className="relative size-16 shrink-0">
                    <span className="image-frame relative block size-full rounded-[14px]">
                      <Photo src={imageFor(item.product, item.option)} alt="" sizes="64px" />
                    </span>
                    <span className="round absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-fg px-1.5 text-[11px] font-semibold tabular-nums text-bg">{item.quantity}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{item.product.name}</span>
                    {item.option && <span className="block text-[13px] text-muted">{item.option}</span>}
                  </span>
                  <span className="tabular-nums">{money(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[14.5px]">
              <div className="flex justify-between">
                <dt className="text-muted">{t('Subtotal')}</dt>
                <dd className="tabular-nums">{money(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{t('Shipping')}</dt>
                <dd className="tabular-nums">{money(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-[16px] font-medium">
                <dt>{t('Total')}</dt>
                <dd className="tabular-nums">{money(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  )
}

type OrderSummary = { reference: string; email: string; phone: string; total: number }

// Kept for this browser tab, so reloading the confirmation page still offers
// the M-Pesa step. The order number alone is not enough to pay: the ERP also
// checks the phone on the order.
const orderKey = (reference: string) => `seedpro:order:${reference}`

function rememberOrder(summary: OrderSummary) {
  try {
    sessionStorage.setItem(orderKey(summary.reference), JSON.stringify(summary))
  } catch {
    // Private mode or storage full: the page still works from router state.
  }
}

function recallOrder(reference: string | undefined): OrderSummary | null {
  if (!reference) return null
  try {
    const saved = JSON.parse(sessionStorage.getItem(orderKey(reference)) ?? 'null') as OrderSummary | null
    return saved?.reference === reference ? saved : null
  } catch {
    return null
  }
}

export function OrderConfirmed() {
  const t = useT()
  const { reference } = useParams()
  const location = useLocation() as { state?: OrderSummary }
  const state = location.state && location.state.reference === reference ? location.state : recallOrder(reference)
  return (
    <Container className="pt-16 sm:pt-24">
      <BackLink to="/" label={t('Home')} />
      <div className="mx-auto mt-8 max-w-md text-center">
        <span className="slant-tag mx-auto grid size-14 place-items-center bg-accent text-white">
          <Check className="size-6" />
        </span>
        <h1 className="font-display mt-6 text-[35px] leading-[1.02] sm:text-[45px]">{t('Order received')}</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-muted">
          {state ? (
            <>
              {t('Your order number is')} <span className="font-medium text-fg">{state.reference}</span>. {t('We have sent it to our sales desk and will call you to confirm delivery and payment.')}
            </>
          ) : (
            t('Your order has been received. We will call you to confirm delivery and payment.')
          )}
        </p>
        {state?.phone && Number.isFinite(state.total) && <MpesaPay reference={state.reference} total={state.total} phone={state.phone} />}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/track" state={{ reference, phone: state?.phone }}>
            {t('Track this order')}
          </ButtonLink>
          <ButtonLink to="/shop" variant="secondary">
            {t('Continue shopping')}
          </ButtonLink>
        </div>
        <p className="mt-10 text-[13px] text-faint">
          {t('Questions? Call')} <a href="tel:+254719332102" className="underline underline-offset-4">+254 719 332 102</a> {t('or')} <a href="https://wa.me/254719332102" target="_blank" rel="noreferrer" className="underline underline-offset-4">{t('WhatsApp us')}</a>
        </p>
      </div>
    </Container>
  )
}
