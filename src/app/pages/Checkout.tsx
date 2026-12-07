import { Check } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'

import { FREE_SHIPPING_AT, SHIPPING_FEE } from '../../data/products'
import { BackLink, Button, ButtonLink, Container, inputClass } from '../components/ui'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
    </label>
  )
}

export function Checkout() {
  const cart = useCart()
  const money = useMoney()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  // Once the order is placed the cart is emptied on purpose, so the guard
  // below must not bounce to the shop before the confirmation renders.
  const placed = useRef(false)

  if (!placed.current && cart.items.length === 0) return <Navigate to="/shop" replace />

  const shipping = cart.subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE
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
          email: email,
          phone: phone,
          items: cart.items.map((i) => ({ id: i.slug, option: i.option, quantity: i.quantity })),
        }),
      })
      const body = (await response.json().catch(() => null)) as { reference?: string; total?: number; error?: string } | null
      if (!response.ok || !body?.reference) throw new Error(body?.error ?? 'Something went wrong.')
      const summary = { reference: body.reference, email: email, total: body.total ?? total }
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
      <BackLink to="/shop" label="Back to shop" />
      <h1 className="font-display mt-4 text-[44px] sm:text-[56px]">Checkout</h1>
      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">
        <form onSubmit={submit} className="flex flex-col gap-10">
          <section>
            <h2 className="text-[16px] font-medium">Contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Name" className="block sm:col-span-2">
                <input required className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Email" className="block">
                <input type="email" required className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </Field>
              <Field label="Phone (for delivery)" className="block">
                <input type="tel" required className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="07xx xxx xxx" />
              </Field>
            </div>
          </section>
          <p className="rounded-card border border-line bg-surface p-5 text-[14px] text-muted">
            We record this order straight away and call the number above to confirm delivery and payment. Payment is on delivery.
          </p>
          {state === 'error' && <p className="text-[14px] text-accent">{error}</p>}
          <Button type="submit" size="lg" loading={state === 'sending'} className="w-full sm:w-auto">
            Place order
          </Button>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-line bg-surface p-6">
            <h2 className="text-[16px] font-medium">Order summary</h2>
            <ul className="mt-4 divide-y divide-line">
              {cart.items.map((item) => (
                <li key={`${item.slug}-${item.option ?? ''}`} className="flex items-center gap-4 py-3">
                  <span className="image-frame relative size-16 shrink-0 rounded-[14px]">
                    <img src={item.product.image} alt="" className="size-full object-contain" />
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
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{money(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="tabular-nums">{shipping === 0 ? 'Free' : money(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-[16px] font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  )
}

export function OrderConfirmed() {
  const { state } = useLocation() as { state?: { reference: string; email: string; total: number } }
  return (
    <Container className="pt-16 sm:pt-24">
      <BackLink to="/" label="Home" />
      <div className="mx-auto mt-8 max-w-md text-center">
        <span className="slant-tag mx-auto grid size-14 place-items-center bg-accent text-white">
          <Check className="size-6" />
        </span>
        <h1 className="font-display mt-6 text-[44px] leading-[1.02] sm:text-[56px]">Order received</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-muted">
          {state ? (
            <>
              Your order number is <span className="font-medium text-fg">{state.reference}</span>. We have sent it to our sales desk and will call you to confirm delivery and payment.
            </>
          ) : (
            'Your order has been received. We will call you to confirm delivery and payment.'
          )}
        </p>
        <ButtonLink to="/shop" variant="secondary" className="mt-8">
          Continue shopping
        </ButtonLink>
        <p className="mt-10 text-[13px] text-faint">
          Questions? <Link to="/about" className="underline underline-offset-4">Write to us</Link>
        </p>
      </div>
    </Container>
  )
}
