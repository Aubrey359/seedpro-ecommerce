import { useCallback, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { useProducts } from '../../lib/productsContext'
import { LeafLoader } from '../components/loading'
import { Button, Container, inputClass } from '../components/ui'
import { cx } from '../lib/cx'

// Visitor numbers, for SeedPro staff only: sign-in is the ERP's own, and the ERP
// decides who may read them. In English only, like the ERP.

type Day = { day: string; visitors: number; views: number; orders: number }
type Report = { days: Day[]; products: { slug: string; views: number; bag: number; whatsapp: number }[]; pages: { path: string; views: number }[]; whatsapp: number }

const ranges = [7, 30, 90]
const pageNames: Record<string, string> = { '/': 'Home', '/shop': 'Shop', '/guide': 'Crop guide', '/track': 'Track order', '/about': 'About', '/blog': 'Blog', '/checkout': 'Checkout', '/order': 'Order placed' }
const count = (n: number) => n.toLocaleString('en-KE')
const dayName = (iso: string, long?: boolean) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', weekday: long ? 'long' : undefined, timeZone: 'UTC' })

export function Stats() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // Kept in memory only: closing or reloading the page signs out.
  const [token, setToken] = useState<string | null>(null)
  const [days, setDays] = useState(7)
  const [report, setReport] = useState<Report | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async (key: string, range: number) => {
    const response = await fetch(`/api/stats?days=${range}`, { headers: { authorization: `Bearer ${key}` }, cache: 'no-store' })
    const body = (await response.json().catch(() => null)) as (Report & { error?: string }) | null
    if (response.status === 401) setToken(null)
    if (!response.ok || !body?.days) throw new Error(body?.error ?? 'The numbers could not be loaded.')
    setReport(body)
  }, [])

  async function attempt(work: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await work()
    } catch (err) {
      setError(err instanceof TypeError ? 'No connection. Please try again.' : err instanceof Error ? err.message : 'Something went wrong.')
    }
    setBusy(false)
  }

  const signIn = (e: FormEvent) => {
    e.preventDefault()
    void attempt(async () => {
      const response = await fetch('/api/stats/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) })
      const body = (await response.json().catch(() => null)) as { token?: string; error?: string } | null
      if (!response.ok || !body?.token) throw new Error(body?.error ?? 'Sign-in did not work.')
      await load(body.token, days)
      setPassword('')
      setToken(body.token)
    })
  }

  if (!token || !report) {
    return (
      <Container className="pt-14 sm:pt-20">
        <form onSubmit={signIn} className="mx-auto grid max-w-md gap-4 rounded-card border border-line bg-surface p-6 shadow-soft sm:p-8">
          <h1 className="font-display text-[29px]">Website visitors</h1>
          <p className="text-[15px] text-muted">For SeedPro staff. Sign in with your ERP email and password.</p>
          <label className="mt-2 block">
            <span className="mb-1.5 block text-[13px] font-medium">Email</span>
            <input type="email" required className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Password</span>
            <input type="password" required className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>
          {error && (
            <p role="alert" className="text-[14px] text-maroon">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" loading={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Container>
    )
  }

  const total = (key: 'visitors' | 'views' | 'orders') => report.days.reduce((sum, d) => sum + d[key], 0)
  const figures = [
    ['Visitors', total('visitors')],
    ['Pages opened', total('views')],
    ['WhatsApp orders started', report.whatsapp],
    ['Website orders', total('orders')],
  ] as const
  return (
    <Container className="pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[35px] sm:text-[45px]">Website visitors</h1>
        <div className="flex items-center gap-1 rounded-control bg-surface-2 p-1">
          {busy && <LeafLoader className="mx-2 size-5 text-accent" label="Loading" />}
          {ranges.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={range === days}
              disabled={busy}
              onClick={() =>
                void attempt(async () => {
                  await load(token, range)
                  setDays(range)
                })
              }
              className={cx('h-10 rounded-[8px] px-4 text-[14px] font-medium', range === days ? 'bg-accent text-white' : 'text-muted hover:text-fg')}
            >
              {range} days
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-[14px] text-maroon">
          {error}
        </p>
      )}
      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 border-y border-line py-7 lg:grid-cols-4">
        {figures.map(([label, n]) => (
          <div key={label}>
            <dt className="text-[14px] text-muted">{label}</dt>
            <dd className="font-display mt-1.5 text-[38px] tabular-nums">{count(n)}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10">
        <h2 className="text-[19px] font-semibold">Visitors each day</h2>
        {total('visitors') === 0 ? <p className="mt-3 text-[15px] text-muted">No visitors counted in these {days} days yet.</p> : <Days days={report.days} />}
      </section>

      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
        <Products rows={report.products} />
        <section>
          <h2 className="text-[19px] font-semibold">Other pages</h2>
          {report.pages.length === 0 && <p className="mt-3 text-[15px] text-muted">Nothing yet.</p>}
          <ul className="mt-3 divide-y divide-line">
            {report.pages.map((p) => (
              <li key={p.path} className="flex justify-between gap-4 py-3 text-[15px]">
                <span className="min-w-0 truncate">{pageNames[p.path] ?? p.path.replace('/blog/', 'Blog: ').replaceAll('-', ' ')}</span>
                <span className="tabular-nums text-muted">{count(p.views)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="mt-12 text-[13px] text-muted">A person is counted once a day on each phone or computer. No names or phone numbers are kept with these numbers.</p>
    </Container>
  )
}

function Days({ days }: { days: Day[] }) {
  const [at, setAt] = useState(days.length - 1)
  const shown = days[Math.min(at, days.length - 1)]
  const most = Math.max(...days.map((d) => d.visitors))
  return (
    <>
      <p className="mt-2 text-[15px] text-muted" aria-live="polite">
        <span className="font-semibold text-fg">{dayName(shown.day, true)}</span>: {count(shown.visitors)} visitors, {count(shown.views)} pages, {count(shown.orders)} orders
      </p>
      <div className="mt-4 flex h-44 items-stretch border-b border-line-strong">
        {days.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-label={`${dayName(d.day, true)}: ${d.visitors} visitors`}
            onClick={() => setAt(i)}
            onMouseEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            className="group flex min-w-0 flex-1 items-end px-px sm:px-0.5"
          >
            <span className={cx('w-full rounded-t-[4px] transition-colors', d === shown ? 'bg-maroon' : 'bg-accent group-hover:bg-maroon')} style={{ height: d.visitors ? `max(3px, ${(d.visitors / most) * 100}%)` : 0 }} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[13px] text-muted">
        <span>{dayName(days[0].day)}</span>
        <span>{dayName(days[days.length - 1].day)}</span>
      </div>
    </>
  )
}

function Products({ rows }: { rows: Report['products'] }) {
  const { bySlug } = useProducts()
  return (
    <section className="min-w-0">
      <h2 className="text-[19px] font-semibold">Products people look at</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-[15px] text-muted">Nothing yet.</p>
      ) : (
        <table className="mt-3 w-full text-[15px]">
          <thead>
            <tr className="border-b border-line-strong text-[13px] text-muted">
              <th className="py-2 text-left font-medium">Product</th>
              <th className="py-2 pl-3 text-right font-medium">Opened</th>
              <th className="py-2 pl-3 text-right font-medium">Bag</th>
              <th className="py-2 pl-3 text-right font-medium">WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className="border-b border-line">
                <td className="py-3">
                  <Link to={`/product/${r.slug}`} className="font-medium hover:text-accent">
                    {bySlug(r.slug)?.name ?? r.slug}
                  </Link>
                </td>
                <td className="py-3 pl-3 text-right tabular-nums">{count(r.views)}</td>
                <td className="py-3 pl-3 text-right tabular-nums">{count(r.bag)}</td>
                <td className="py-3 pl-3 text-right tabular-nums">{count(r.whatsapp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
