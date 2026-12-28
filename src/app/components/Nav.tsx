import { AnimatePresence, motion } from 'motion/react'
import { Menu, MessageCircle, Phone, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { SHIPPING_FEE } from '../../data/products'
import { useCart } from '../lib/cart'
import { cx } from '../lib/cx'
import { useMoney } from '../lib/currency'
import { CountyPicker } from './CountyPicker'
import { SearchDialog } from './SearchDialog'

const links = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/shop?category=fertilizer', label: 'Field grade' },
  { to: '/shop?category=foliar', label: 'Foliar' },
  { to: '/shop?category=livestock', label: 'Animal' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
]

const phoneHref = 'tel:+254719332102'
const whatsappUrl =
  'https://wa.me/254719332102?text=Hello%2C%20I%20need%20advice%20on%20the%20right%20fertilizer%20for%20my%20crop%3A'

export function Logo({ className, imgClassName }: { className?: string; imgClassName?: string }) {
  return (
    <Link to="/" aria-label="SeedPro Africa Ltd — home" className={cx('inline-flex items-center', className)}>
      <img
        src="/images/seedpro-logo.svg"
        alt="SeedPro Africa Ltd"
        className={cx('h-12 w-auto shrink-0 object-contain', imgClassName)}
        width={1154}
        height={732}
      />
    </Link>
  )
}

export function Nav() {
  const cart = useCart()
  const money = useMoney()
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
    setSearching(false)
  }, [location])
  // "/" opens the search, unless the customer is typing or another window is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role="dialog"]')) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return
      e.preventDefault()
      setSearching(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <div className="flex h-9 items-center justify-center bg-maroon px-4 text-center text-[12.5px] text-white/85">
        <span>
          Call anytime <a href={phoneHref} className="font-medium text-white">+254 719 332 102</a>
          <span className="hidden sm:inline"> · info@seedpro.co.ke · Kabati, Muranga County, Kenya</span>
        </span>
      </div>
      <header className={cx('sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300', scrolled ? 'border-b border-line bg-surface/90 shadow-[0_1px_12px_rgb(20_36_26/0.06)] backdrop-blur-xl' : 'border-b border-line bg-surface')}>
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <Logo imgClassName="h-11 sm:h-12" />

          <nav className="hidden items-center gap-0.5 lg:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cx(
                    'inline-flex h-9 items-center rounded-[10px] px-3.5 text-[14px] font-medium transition-colors hover:bg-surface-2',
                    isActive && l.to === location.pathname + location.search ? 'bg-accent text-white hover:bg-accent-strong' : 'text-fg/80 hover:text-fg',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-1">
            <div className="mr-1 hidden md:block">
              <CountyPicker label="Prices for" />
            </div>
            <button
              type="button"
              aria-label="Search products"
              onClick={() => setSearching(true)}
              className="inline-flex size-10 items-center justify-center gap-2.5 rounded-control text-[14px] text-fg transition-colors hover:bg-surface-2 xl:mr-1 xl:w-44 xl:justify-start xl:border xl:border-line-strong xl:px-3 xl:text-muted xl:hover:border-fg"
            >
              <Search className="size-5 xl:size-4" />
              <span className="hidden xl:inline">Search products</span>
            </button>
            <button
              type="button"
              aria-label={`Bag, ${cart.count} items`}
              onClick={() => cart.setOpen(true)}
              className="relative inline-flex h-10 items-center gap-2 rounded-control px-3 text-[14px] transition-colors hover:bg-surface-2"
            >
              <ShoppingBag className="size-5" />
              <span className="hidden sm:inline">Bag</span>
              <AnimatePresence>
                {cart.count > 0 && (
                  <motion.span
                    key={cart.count}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="round grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-semibold tabular-nums text-white"
                  >
                    {cart.count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button type="button" aria-label="Menu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-control hover:bg-surface-2 lg:hidden">
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchDialog open={searching} onClose={() => setSearching(false)} />

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 bg-fg/30 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.nav
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-2 left-2 flex w-[300px] flex-col rounded-dialog bg-bg p-5 shadow-drawer"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Logo imgClassName="h-10" />
                <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-control hover:bg-surface-2">
                  <X className="size-5" />
                </button>
              </div>
              <CountyPicker className="mt-5" onOpen={() => setOpen(false)} />
              <ul className="mt-4 flex flex-col gap-0.5">
                {links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="flex h-11 items-center rounded-control px-3 font-display text-[20px] hover:bg-surface-2">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-3 border-t border-line pt-5">
                <a href={phoneHref} className="flex items-center gap-3 text-[14px] text-muted transition-colors hover:text-fg">
                  <Phone className="size-4 shrink-0" />
                  +254 719 332 102
                </a>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-[14px] text-muted transition-colors hover:text-fg">
                  <MessageCircle className="size-4 shrink-0" />
                  WhatsApp the sales desk
                </a>
                <p className="text-[13px] leading-relaxed text-faint">Countrywide delivery, a flat {money(SHIPPING_FEE)} per order.</p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
