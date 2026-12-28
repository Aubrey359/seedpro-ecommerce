import { AnimatePresence, motion } from 'motion/react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { useT } from '../../i18n'
import { searchProducts } from '../../lib/search'
import { useProducts } from '../../lib/productsContext'
import { categories as staticCategories, type Category } from '../../data/products'
import { LeafLoader, ProductCardSkeletons, Skeleton } from '../components/loading'
import { ProductCard } from '../components/ProductCard'
import { BackLink, Button, Container, inputClass } from '../components/ui'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { CountyPicker } from '../components/CountyPicker'

const categoryOptions: { key: Category; label: string }[] = staticCategories.map(({ key, label }) => ({ key, label }))
const sortOptions = [
  { key: 'featured', label: 'Featured' },
  { key: 'new', label: 'Newest' },
  { key: 'price-asc', label: 'Price, low to high' },
  { key: 'price-desc', label: 'Price, high to low' },
]

export function Shop() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const money = useMoney()
  const { products, loading } = useProducts()
  const priceOptions = [
    { key: '', label: t('Any price') },
    { key: '0-250', label: t('Under {price}', { price: money(250) }) },
    { key: '250-1000', label: t('{from} to {to}', { from: money(250), to: money(1000) }) },
    { key: '1000-3000', label: t('{from} to {to}', { from: money(1000), to: money(3000) }) },
    { key: '3000-', label: t('Over {price}', { price: money(3000) }) },
  ]
  const [mobileOpen, setMobileOpen] = useState(false)
  const category = params.get('category') ?? ''
  const price = params.get('price') ?? ''
  const sort = params.get('sort') ?? 'featured'
  const query = params.get('q') ?? ''

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) v ? merged.set(k, v) : merged.delete(k)
    setParams(merged, { replace: true })
  }

  // What is typed goes into the address a moment after typing stops, so a
  // search can be shared or bookmarked. The leaf loader runs in between.
  const [text, setText] = useState(query)
  const committed = useRef(query)
  useEffect(() => {
    if (query === committed.current) return
    committed.current = query // searched from the header, or a menu link cleared it
    setText(query)
  }, [query])
  const searching = text.trim() !== query
  useEffect(() => {
    const next = text.trim()
    if (next === query) return
    const id = window.setTimeout(() => {
      committed.current = next
      const merged = new URLSearchParams(params)
      if (next) merged.set('q', next)
      else merged.delete('q')
      setParams(merged, { replace: true })
    }, 350)
    return () => window.clearTimeout(id)
  }, [text, query, params, setParams])

  const list = useMemo(() => {
    let items = searchProducts(products, query).filter((p) => !category || p.category === category)
    if (price) {
      const [min, max] = price.split('-').map((v) => (v === '' ? undefined : Number(v)))
      items = items.filter((p) => (min === undefined || p.price >= min) && (max === undefined || p.price < max))
    }
    if (sort === 'price-asc') items = [...items].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') items = [...items].sort((a, b) => b.price - a.price)
    if (sort === 'new') items = [...items].sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0))
    // A search keeps its best matches first.
    if (sort === 'featured' && !query) items = [...items].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    return items
  }, [products, query, category, price, sort])

  const title = query ? t('Results for “{query}”', { query }) : t(categoryOptions.find((c) => c.key === category)?.label ?? 'All products')
  const activeCount = (category ? 1 : 0) + (price ? 1 : 0)

  const filters = (
    <div className="flex flex-col gap-8">
      <FilterGroup label={t('Category')}>
        {[{ key: '', label: 'Everything' }, ...categoryOptions].map((c) => (
          <FilterOption key={c.key} active={category === c.key} onClick={() => update({ category: c.key })}>
            {t(c.label)}
            <span className="ml-auto text-[12.5px] tabular-nums text-faint">{!loading && (c.key ? products.filter((p) => p.category === c.key).length : products.length)}</span>
          </FilterOption>
        ))}
      </FilterGroup>
      <FilterGroup label={t('Price')}>
        {priceOptions.map((p) => (
          <FilterOption key={p.key} active={price === p.key} onClick={() => update({ price: p.key })}>
            {p.label}
          </FilterOption>
        ))}
      </FilterGroup>
    </div>
  )

  return (
    <Container className="pt-10 sm:pt-14">
      <BackLink to="/" label={t('Home')} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[14px] text-muted">{t('Shop')}</p>
          <h1 className="font-display mt-2 break-words text-[32px] sm:text-[45px]">
            {title} {loading ? <Skeleton className="inline-block! h-6 w-9" /> : <span className="text-[24px] text-faint">{list.length}</span>}
          </h1>
          <div className="mt-3 md:hidden">
            <CountyPicker label={t('Prices for')} />
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
          <label className="relative min-w-0 flex-1 basis-full sm:basis-auto md:w-72 md:flex-none">
            <span className="sr-only">{t('Search products')}</span>
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-accent">
              {searching ? <LeafLoader className="size-[18px]" /> : <Search className="size-4 text-muted" />}
            </span>
            <input
              type="search"
              enterKeyHint="search"
              maxLength={80}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('Search products')}
              className={cx(inputClass, 'h-10! pl-10! pr-10! text-[16px]! md:text-[14px]! [&::-webkit-search-cancel-button]:hidden')}
            />
            {text && (
              <button type="button" aria-label={t('Clear search')} onClick={() => setText('')} className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-control text-muted hover:text-fg">
                <X className="size-4" />
              </button>
            )}
          </label>
          <span className="sr-only" role="status">
            {searching ? t('Searching') : query && !loading ? t('{count} products found', { count: list.length }) : ''}
          </span>
          <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <SlidersHorizontal />
            {t('Filters')}{activeCount > 0 && ` (${activeCount})`}
          </Button>
          <label className="relative">
            <span className="sr-only">{t('Sort')}</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })} className="h-10 appearance-none rounded-[12px] border border-line-strong bg-transparent pl-4 pr-9 text-[14px] focus:border-fg focus:outline-none">
              {sortOptions.map((s) => (
                <option key={s.key} value={s.key}>
                  {t(s.label)}
                </option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </label>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-24">{filters}</div>
        </aside>
        <div>
          <motion.div layout className={cx('grid grid-cols-2 gap-3 transition-opacity duration-200 sm:gap-4 lg:gap-5 xl:grid-cols-3', searching && 'opacity-50')}>
            {loading && <ProductCardSkeletons count={9} />}
            <AnimatePresence mode="popLayout">
              {!loading && list.map((p, i) => (
                <motion.div key={p.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
                  <ProductCard product={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {!loading && list.length === 0 && (
            <div className="py-24 text-center">
              <p className="font-display text-[26px]">{query ? t('No products match “{query}”', { query }) : t('Nothing in this range yet')}</p>
              {query && <p className="mt-2 text-[14.5px] text-muted">{t('Try a shorter word, or call +254 719 332 102 and we will help you find it.')}</p>}
              <Button variant="secondary" className="mt-6" onClick={() => update({ category: '', price: '', q: '' })}>
                {query ? t('Show all products') : t('Clear filters')}
              </Button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-50 bg-fg/30 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)}>
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-2 bottom-2 rounded-dialog bg-bg p-6 shadow-drawer"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-[22px]">{t('Filters')}</p>
                <button type="button" aria-label={t('Close')} onClick={() => setMobileOpen(false)} className="grid size-10 place-items-center rounded-control hover:bg-surface-2">
                  <X className="size-5" />
                </button>
              </div>
              <div className="mt-6">{filters}</div>
              <Button className="mt-8 w-full" onClick={() => setMobileOpen(false)}>
                {t(list.length === 1 ? 'Show {count} product' : 'Show {count} products', { count: list.length })}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Container>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[13px] font-medium">{label}</p>
      <ul className="mt-3 flex flex-col gap-0.5">{children}</ul>
    </div>
  )
}

function FilterOption({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cx('flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-[14px] transition-colors', active ? 'bg-accent-soft font-medium text-accent' : 'text-muted hover:text-fg')}
      >
        {children}
      </button>
    </li>
  )
}
