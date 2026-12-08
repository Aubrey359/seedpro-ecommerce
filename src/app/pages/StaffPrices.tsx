import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import { Check, Loader2, LogOut, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'

import { COUNTIES } from '../../data/counties'
import { Button, Container, inputClass } from '../components/ui'
import { cx } from '../lib/cx'
import { useMoney } from '../lib/currency'

// Website prices per branch, edited by the CEO (any branch) and branch
// managers (their own branch). Staff sign in with their ERP login; the
// database's row-level security decides what each login may change, so this
// page can't grant more than the ERP already allows.

type Role = 'admin' | 'manager' | 'cashier' | 'storekeeper' | 'accountant' | 'hr' | 'fleet' | 'pending'
type Profile = { id: string; full_name: string | null; email: string | null; role: Role; branch_id: string | null; is_active: boolean }
type Branch = { id: string; name: string; is_active: boolean; is_main: boolean }
type ProductRow = { id: string; sku: string; name: string; pack_size: string | null; sell_price: number }

let clientPromise: Promise<SupabaseClient> | null = null
function client(): Promise<SupabaseClient> {
  clientPromise ??= fetch('/api/staff-config')
    .then((r) => (r.ok ? (r.json() as Promise<{ url: string; key: string }>) : Promise.reject(new Error('The ERP is not connected.'))))
    .then(({ url, key }) => createClient(url, key, { auth: { persistSession: true, storageKey: 'seedpro-staff' } }))
  clientPromise.catch(() => (clientPromise = null))
  return clientPromise
}

function friendly(message: string): string {
  if (/row-level security|permission denied|violates row/i.test(message)) return 'Your login is not allowed to change that. Managers can only change prices for their own branch.'
  if (/check constraint/i.test(message)) return 'Enter a price above zero.'
  if (/invalid login credentials/i.test(message)) return 'That email and password do not match an ERP login.'
  return message
}

export function StaffPrices() {
  const [sb, setSb] = useState<SupabaseClient | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [fatal, setFatal] = useState('')

  useEffect(() => {
    document.title = 'Website prices · SeedPro staff'
    let unsub: (() => void) | undefined
    client()
      .then(async (c) => {
        setSb(c)
        const { data } = await c.auth.getSession()
        setUser(data.session?.user ?? null)
        setReady(true)
        unsub = c.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null)).data.subscription.unsubscribe
      })
      .catch((e: Error) => setFatal(e.message))
    return () => unsub?.()
  }, [])

  return (
    <Container className="pb-10 pt-10 sm:pt-14">
      <p className="eyebrow">Staff</p>
      <h1 className="font-display mt-2 text-[32px] sm:text-[40px]">Website prices</h1>
      {fatal ? (
        <p className="mt-6 text-[15px] text-muted">{fatal}</p>
      ) : !ready || !sb ? (
        <Loader2 className="mt-8 size-5 animate-spin text-muted" />
      ) : user ? (
        <Editor sb={sb} user={user} />
      ) : (
        <SignIn sb={sb} />
      )}
    </Container>
  )
}

function SignIn({ sb }: { sb: SupabaseClient }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setError(friendly(error.message))
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="mt-8 flex max-w-sm flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-soft">
      <p className="text-[14px] text-muted">Sign in with your SeedPro ERP email and password. Only the CEO and branch managers can change prices.</p>
      <label>
        <span className="mb-1.5 block text-[13px] font-medium">Email</span>
        <input type="email" required autoComplete="username" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        <span className="mb-1.5 block text-[13px] font-medium">Password</span>
        <input type="password" required autoComplete="current-password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="text-[14px] text-red-700">{error}</p>}
      <Button type="submit" loading={busy}>
        Sign in
      </Button>
    </form>
  )
}

function Editor({ sb, user }: { sb: SupabaseClient; user: User }) {
  const money = useMoney()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [branches, setBranches] = useState<Branch[]>([])
  const [products, setProducts] = useState<ProductRow[]>([])
  const [branchId, setBranchId] = useState('')
  const [prices, setPrices] = useState<Map<string, number>>(new Map())
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [counties, setCounties] = useState<Map<string, string>>(new Map())
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const isAdmin = profile?.role === 'admin'
  const canEdit = !!profile?.is_active && (profile.role === 'admin' || (profile.role === 'manager' && !!profile.branch_id))
  const mainBranch = branches.find((b) => b.is_main) ?? branches[0]

  useEffect(() => {
    ;(async () => {
      const [p, b, pr, bc] = await Promise.all([
        sb.from('profiles').select('id, full_name, email, role, branch_id, is_active').eq('id', user.id).single(),
        sb.from('branches').select('id, name, is_active, is_main').eq('is_active', true).order('name'),
        sb.from('products').select('id, sku, name, pack_size, sell_price').eq('is_active', true).eq('show_online', true).order('name'),
        sb.from('branch_counties').select('county, branch_id'),
      ])
      const err = p.error ?? b.error ?? pr.error ?? bc.error
      if (err) return setError(friendly(err.message))
      const prof = p.data as Profile
      setProfile(prof)
      setBranches(b.data as Branch[])
      setProducts((pr.data as ProductRow[]).map((r) => ({ ...r, sell_price: Number(r.sell_price) })))
      setCounties(new Map((bc.data as { county: string; branch_id: string }[]).map((r) => [r.county, r.branch_id])))
      const branches = b.data as Branch[]
      setBranchId(prof.role === 'admin' ? (branches.find((x) => x.is_main) ?? branches[0])?.id ?? '' : prof.branch_id ?? '')
    })()
  }, [sb, user.id])

  const loadPrices = useCallback(async () => {
    if (!branchId) return
    const { data, error } = await sb.from('branch_prices').select('product_id, price').eq('branch_id', branchId)
    if (error) return setError(friendly(error.message))
    setPrices(new Map((data as { product_id: string; price: number }[]).map((r) => [r.product_id, Number(r.price)])))
    setDrafts({})
  }, [sb, branchId])
  useEffect(() => {
    loadPrices()
  }, [loadPrices])

  const branchName = branches.find((b) => b.id === branchId)?.name ?? ''
  const servedCounties = useMemo(
    () => COUNTIES.filter((c) => (counties.get(c) ?? mainBranch?.id) === branchId),
    [counties, branchId, mainBranch],
  )
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.includes(q)) : products
  }, [products, query])

  // A draft of '' means "use the standard price" (removes the branch price).
  const changes = Object.entries(drafts).filter(([id, v]) => {
    const current = prices.get(id)
    return v.trim() === '' ? current !== undefined : Number(v) !== current
  })
  const invalid = changes.some(([, v]) => v.trim() !== '' && !(Number(v) > 0))

  async function save() {
    setSaving(true)
    setError('')
    setNotice('')
    const upserts = changes.filter(([, v]) => v.trim() !== '').map(([product_id, v]) => ({ branch_id: branchId, product_id, price: Math.round(Number(v) * 100) / 100 }))
    const removals = changes.filter(([, v]) => v.trim() === '').map(([id]) => id)
    if (upserts.length) {
      const { error } = await sb.from('branch_prices').upsert(upserts)
      if (error) {
        setSaving(false)
        return setError(friendly(error.message))
      }
    }
    if (removals.length) {
      const { error } = await sb.from('branch_prices').delete().eq('branch_id', branchId).in('product_id', removals)
      if (error) {
        setSaving(false)
        return setError(friendly(error.message))
      }
    }
    await loadPrices()
    setSaving(false)
    setNotice(`Saved ${changes.length} price${changes.length === 1 ? '' : 's'} for ${branchName}. The website shows them straight away.`)
  }

  async function assignCounty(county: string, target: string) {
    setError('')
    const result = target === '' ? await sb.from('branch_counties').delete().eq('county', county) : await sb.from('branch_counties').upsert({ county, branch_id: target })
    if (result.error) return setError(friendly(result.error.message))
    setCounties((m) => {
      const next = new Map(m)
      if (target === '') next.delete(county)
      else next.set(county, target)
      return next
    })
  }

  if (!profile) return error ? <p className="mt-6 text-[14px] text-red-700">{error}</p> : <Loader2 className="mt-8 size-5 animate-spin text-muted" />

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        <p className="text-[14px] text-muted">
          Signed in as <span className="font-medium text-fg">{profile.full_name || profile.email}</span>
          {isAdmin ? ' · CEO' : profile.role === 'manager' ? ` · Manager, ${branches.find((b) => b.id === profile.branch_id)?.name ?? ''}` : ''}
        </p>
        <Button variant="secondary" size="sm" onClick={() => sb.auth.signOut()}>
          <LogOut />
          Sign out
        </Button>
      </div>

      {!canEdit ? (
        <p className="mt-6 max-w-lg text-[15px] text-muted">Only the CEO and branch managers can change website prices. Ask the CEO if you need access.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <label className="flex flex-col">
              <span className="mb-1.5 text-[13px] font-medium">Branch</span>
              {isAdmin ? (
                <select
                  className={cx(inputClass, 'w-56')}
                  value={branchId}
                  onChange={(e) => {
                    if (changes.length && !window.confirm('Discard the prices you have not saved?')) return
                    setBranchId(e.target.value)
                  }}
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="flex h-12 items-center text-[16px] font-semibold">{branchName}</span>
              )}
            </label>
            <label className="relative flex-1 sm:max-w-xs">
              <span className="sr-only">Search products</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input className={cx(inputClass, 'pl-10')} placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>
          <p className="mt-3 max-w-3xl text-[13.5px] text-muted">
            Customers in {servedCounties.length ? servedCounties.join(', ') : 'no county yet'} see {branchName} prices. Leave a price empty to use the standard price from the ERP.
          </p>

          <div className="mt-5 overflow-x-auto rounded-card border border-line bg-surface">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="border-b border-line bg-surface-2/60 text-[12.5px] uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 text-right font-semibold">Standard</th>
                  <th className="px-4 py-3 font-semibold">{branchName} price (KSh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((p) => {
                  const current = prices.get(p.id)
                  const draft = drafts[p.id]
                  const value = draft ?? (current !== undefined ? String(current) : '')
                  const changed = draft !== undefined && (draft.trim() === '' ? current !== undefined : Number(draft) !== current)
                  return (
                    <tr key={p.id} className={cx(changed && 'bg-accent-soft/40')}>
                      <td className="px-4 py-2.5">
                        <span className="font-medium">{p.name}</span>
                        <span className="ml-2 text-[12.5px] text-faint">{p.sku}</span>
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-muted">{money(p.sell_price)}</td>
                      <td className="px-4 py-2">
                        <input
                          inputMode="decimal"
                          className={cx(inputClass, 'h-10 w-36 tabular-nums', draft !== undefined && draft.trim() !== '' && !(Number(draft) > 0) && 'border-red-600')}
                          placeholder={`${p.sell_price} (standard)`}
                          value={value}
                          onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value.replace(/[^0-9.]/g, '') }))}
                          aria-label={`${branchName} price for ${p.name}`}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-3 border-t border-line bg-bg/95 py-4 backdrop-blur">
            <Button onClick={save} loading={saving} disabled={!changes.length || invalid}>
              Save {changes.length || ''} change{changes.length === 1 ? '' : 's'}
            </Button>
            {changes.length > 0 && (
              <Button variant="ghost" onClick={() => setDrafts({})}>
                Undo
              </Button>
            )}
            {invalid && <p className="text-[14px] text-red-700">Prices must be numbers above zero.</p>}
            {error && <p className="text-[14px] text-red-700">{error}</p>}
            {notice && (
              <p className="flex items-center gap-1.5 text-[14px] text-accent">
                <Check className="size-4" />
                {notice}
              </p>
            )}
          </div>

          {isAdmin && (
            <section className="mt-12">
              <h2 className="text-[20px] font-semibold">Which branch serves each county</h2>
              <p className="mt-1 max-w-2xl text-[14px] text-muted">
                A customer's county decides which branch's prices they see and which branch receives their order. Counties left on "{mainBranch?.name} (usual)" go to the usual website branch.
              </p>
              <div className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {COUNTIES.map((c) => (
                  <label key={c} className="flex items-center justify-between gap-3 border-b border-line py-2 text-[14px]">
                    <span>{c}</span>
                    <select className="h-9 rounded-[10px] border border-line-strong bg-surface px-2 text-[14px]" value={counties.get(c) ?? ''} onChange={(e) => assignCounty(c, e.target.value)}>
                      <option value="">{mainBranch?.name} (usual)</option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
