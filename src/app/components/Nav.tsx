import { AnimatePresence, motion } from 'motion/react'
import { Menu, Search, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { useT } from '../../i18n'
import { useCart } from '../lib/cart'
import { cx } from '../lib/cx'
import { whatsappLink } from '../lib/whatsapp'
import { CountyPicker } from './CountyPicker'
import { LanguageSwitch } from './LanguageSwitch'
import { MobileMenu } from './MobileMenu'
import { SearchDialog } from './SearchDialog'

const links = [
  { to: '/shop', label: 'Shop' },
  { to: '/shop?category=fertilizer', label: 'Field grade' },
  { to: '/shop?category=foliar', label: 'Foliar' },
  { to: '/shop?category=livestock', label: 'Animal' },
  { to: '/guide', label: 'Crop guide' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
]

export const phoneHref = 'tel:+254719332102'
/** A WhatsApp chat that starts by asking for advice, in the customer's language. */
export const useAdviceUrl = () => whatsappLink(useT()('Hello, I need advice on the right fertilizer for my crop:'))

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
  const t = useT()
  const cart = useCart()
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
      <div className="bg-maroon text-[12.5px] text-white/85">
        <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <span className="truncate">
            {t('Call us')} <a href={phoneHref} className="font-medium text-white">+254 719 332 102</a>
            <span className="hidden md:inline"> · info@seedpro.co.ke · Kabati, Muranga County, Kenya</span>
          </span>
          <span className="flex shrink-0 items-center gap-6">
            <Link to="/track" className="hidden font-medium transition-colors hover:text-white sm:inline">
              {t('Track your order')}
            </Link>
            <LanguageSwitch className="transition-colors hover:text-white" />
          </span>
        </div>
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
                    'inline-flex h-9 items-center rounded-[10px] px-2.5 text-[14px] xl:px-3.5 font-medium transition-colors hover:bg-surface-2',
                    isActive && l.to === location.pathname + location.search ? 'bg-accent text-white hover:bg-accent-strong' : 'text-fg/80 hover:text-fg',
                  )
                }
              >
                {t(l.label)}
              </NavLink>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-1">
            <div className="mr-1 hidden md:block lg:max-xl:[&_[data-label]]:sr-only">
              <CountyPicker label={t('Prices for')} />
            </div>
            <button
              type="button"
              aria-label={t('Search products')}
              onClick={() => setSearching(true)}
              className="inline-flex size-10 items-center justify-center gap-2.5 rounded-control text-[14px] text-fg transition-colors hover:bg-surface-2 xl:mr-1 xl:w-44 xl:justify-start xl:border xl:border-line-strong xl:px-3 xl:text-muted xl:hover:border-fg"
            >
              <Search className="size-5 xl:size-4" />
              <span className="hidden xl:inline">{t('Search products')}</span>
            </button>
            <button
              type="button"
              aria-label={t('Bag, {count} items', { count: cart.count })}
              onClick={() => cart.setOpen(true)}
              className="relative inline-flex h-10 items-center gap-2 rounded-control px-3 text-[14px] transition-colors hover:bg-surface-2"
            >
              <ShoppingBag className="size-5" />
              <span className="hidden sm:inline lg:max-xl:sr-only">{t('Bag')}</span>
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
            <button type="button" aria-label={t('Menu')} onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-control hover:bg-surface-2 lg:hidden">
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchDialog open={searching} onClose={() => setSearching(false)} />

      <MobileMenu
        open={open}
        onClose={() => setOpen(false)}
        onSearch={() => {
          setOpen(false)
          setSearching(true)
        }}
      />
    </>
  )
}
