import { AnimatePresence, motion } from 'motion/react'
import { Home, Info, LayoutGrid, MapPin, MessageCircle, Newspaper, Phone, Search, ShoppingBag, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'

import { categories, type Category } from '../../data/products'
import { branchFor, useBranchMap } from '../../lib/branches'
import { useCounty } from '../../lib/county'
import { useProducts } from '../../lib/productsContext'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { useScrollLock } from '../lib/scrollLock'
import { LeafLoader, Photo } from './loading'
import { Logo, phoneHref, whatsappUrl } from './Nav'

const pages: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/shop', label: 'All products', icon: LayoutGrid },
  { to: '/blog', label: 'Farm tips', icon: Newspaper },
  { to: '/about', label: 'About us', icon: Info },
]

// Shorter than the shop's own labels, to fit two to a row on a small phone.
const shortLabel: Record<Category, string> = {
  fertilizer: 'Field grade',
  soluble: 'Soluble',
  foliar: 'Foliar',
  livestock: 'Animal',
  lime: 'Soil',
  salt: 'Salts',
}

export function MobileMenu({ open, onClose, onSearch }: { open: boolean; onClose: () => void; onSearch: () => void }) {
  return <AnimatePresence>{open && <Panel onClose={onClose} onSearch={onSearch} />}</AnimatePresence>
}

function Panel({ onClose, onSearch }: { onClose: () => void; onSearch: () => void }) {
  const cart = useCart()
  const money = useMoney()
  const { products, loading, refreshing } = useProducts()
  const { county, chooseLocation } = useCounty()
  const { map } = useBranchMap(!!county)
  const branch = branchFor(map, county)
  const { pathname, search } = useLocation()
  const here = pathname + search

  useScrollLock()
  const closeButton = useRef<HTMLButtonElement>(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    closeButton.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-forest/55 backdrop-blur-[2px] lg:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        initial={{ x: -32, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -32, opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-2 left-2 flex w-[calc(100%-16px)] max-w-[370px] flex-col overflow-hidden rounded-dialog bg-surface shadow-drawer"
      >
        <div aria-hidden className="brand-ribbon h-1.5 shrink-0" />
        <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-3">
          <Logo imgClassName="h-12" />
          <button ref={closeButton} type="button" aria-label="Close menu" onClick={onClose} className="grid size-11 place-items-center rounded-control bg-surface-2 transition-colors hover:bg-line">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-3">
          <button type="button" onClick={onSearch} className="mt-1 flex h-12 w-full items-center gap-3 rounded-control border border-line-strong px-4 text-left text-[15px] text-muted transition-colors hover:border-accent">
            <Search className="size-[18px] text-accent" />
            Search products
          </button>

          <button
            type="button"
            onClick={() => {
              onClose()
              chooseLocation()
            }}
            className="mt-2.5 flex w-full items-center gap-3 rounded-control bg-accent-soft px-4 py-3 text-left"
          >
            {refreshing ? <LeafLoader className="size-5 text-accent" label="Updating prices" /> : <MapPin className="size-5 shrink-0 text-accent" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold">{county ? `Prices for ${county}` : 'Where are you close to?'}</span>
              <span className="block truncate text-[13px] text-muted">{branch ? `Served by our ${branch} branch` : 'Choose your nearest branch'}</span>
            </span>
            <span className="text-[14px] font-medium text-accent">{county ? 'Change' : 'Choose'}</span>
          </button>

          <nav aria-label="Product types" className="mt-4">
            <p className="px-1 text-[13px] font-medium text-muted">Shop by type</p>
            <ul className="mt-2 grid grid-cols-2 gap-2">
              {categories.map((c) => {
                const to = `/shop?category=${c.key}`
                const count = products.filter((p) => p.category === c.key).length
                return (
                  <li key={c.key} className="min-w-0">
                    <Link
                      to={to}
                      onClick={onClose}
                      aria-current={here === to ? 'page' : undefined}
                      className={cx('flex items-center gap-2.5 rounded-[12px] border p-1.5 pr-1 max-[359px]:gap-2 transition-colors', here === to ? 'border-accent bg-accent-soft' : 'border-line hover:border-accent')}
                    >
                      <span className="image-frame relative size-12 shrink-0 rounded-[8px] max-[359px]:size-9">
                        <Photo src={c.image} alt="" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] font-semibold leading-tight">{shortLabel[c.key]}</span>
                        {!loading && (
                          <span className="mt-0.5 block text-[12.5px] text-muted">
                            {count} {count === 1 ? 'product' : 'products'}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <nav aria-label="Pages" className="mt-4 border-t border-line pt-3">
            <ul className="grid grid-cols-2 gap-x-2">
              {pages.map(({ to, label, icon: Icon }) => {
                const active = to === '/blog' ? pathname.startsWith('/blog') : here === to
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={cx('flex h-12 items-center gap-2.5 rounded-control px-1.5 text-[15px] font-semibold transition-colors', active ? 'text-accent' : 'hover:bg-surface-2')}
                    >
                      <span className={cx('grid size-9 shrink-0 place-items-center rounded-[10px]', active ? 'bg-accent text-white' : 'bg-surface-2 text-accent')}>
                        <Icon className="size-[18px]" />
                      </span>
                      {label}
                    </Link>
                  </li>
                )
              })}
            </ul>
            {cart.count > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  cart.setOpen(true)
                }}
                className="flex h-12 w-full items-center gap-2.5 rounded-control px-1.5 text-left text-[15px] font-semibold transition-colors hover:bg-surface-2"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-maroon text-white">
                  <ShoppingBag className="size-[18px]" />
                </span>
                <span className="flex-1">
                  Your bag <span className="font-normal text-muted">({cart.count})</span>
                </span>
                <span className="tabular-nums text-accent-strong">{money(cart.subtotal)}</span>
              </button>
            )}
          </nav>
        </div>

        <div className="shrink-0 bg-forest px-5 pb-4 pt-3.5 text-white">
          <p className="text-[15px] font-semibold">Need advice for your crop?</p>
          <p className="mt-0.5 text-[13px] text-white/70">Mon – Fri, 8:00 am to 5:00 pm</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <a href={phoneHref} aria-label="Call +254 719 332 102" className="flex h-11 items-center justify-center gap-2 rounded-control bg-leaf text-[15px] font-semibold text-forest transition-colors hover:bg-white">
              <Phone className="size-4" />
              Call us
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-control border border-white/35 text-[15px] font-semibold transition-colors hover:border-white">
              <MessageCircle className="size-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
