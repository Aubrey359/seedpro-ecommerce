import { AnimatePresence, motion } from 'motion/react'
import { ShoppingBag, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'

import { SHIPPING_FEE, imageFor } from '../../data/products'
import { useT } from '../../i18n'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { useScrollLock } from '../lib/scrollLock'
import { Photo, Skeleton } from './loading'
import { Button } from './ui'
import { WhatsappOrder } from './WhatsappOrder'

export function CartDrawer() {
  const t = useT()
  const cart = useCart()
  const money = useMoney()
  const navigate = useNavigate()

  useScrollLock(cart.open)
  useEffect(() => {
    if (!cart.open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [cart])

  return (
    <AnimatePresence>
      {cart.open && (
        <motion.div
          className="fixed inset-0 z-50 bg-fg/30 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && cart.setOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-label={t('Your bag')}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-2 right-2 flex w-[calc(100%-16px)] max-w-[440px] flex-col rounded-dialog bg-bg shadow-drawer"
          >
            <header className="flex h-16 items-center justify-between border-b border-line px-6">
              <h2 className="font-display text-[21px]">
                {t('Your bag')} {cart.count > 0 && <span className="ml-1.5 font-sans text-[14px] text-muted">{cart.count}</span>}
              </h2>
              <button type="button" aria-label={t('Close')} onClick={() => cart.setOpen(false)} className="grid size-10 place-items-center rounded-control transition-colors hover:bg-surface-2">
                <X className="size-5" />
              </button>
            </header>

            {cart.loading && cart.lines.length > 0 ? (
              <div className="flex-1 px-6 py-5">
                <span className="sr-only" role="status">
                  {t('Loading your bag')}
                </span>
                {cart.lines.map((line) => (
                  <div key={`${line.slug}-${line.option ?? ''}`} className="flex gap-4 py-4">
                    <Skeleton className="size-[88px] shrink-0 rounded-[16px]" />
                    <div className="flex flex-1 flex-col">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="mt-2 h-3 w-1/3" />
                      <Skeleton className="mt-auto h-9 w-[104px] rounded-[11px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : cart.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="round grid size-16 place-items-center rounded-full bg-accent-soft text-accent">
                  <ShoppingBag className="size-7" />
                </span>
                <p className="mt-4 font-display text-[22px]">{t('Nothing here yet')}</p>
                <p className="mt-1 text-[14px] text-muted">{t('Pick a feed and get growing.')}</p>
                <Button
                  variant="secondary"
                  className="mt-6"
                  onClick={() => {
                    cart.setOpen(false)
                    navigate('/shop')
                  }}
                >
                  {t('Browse the shop')}
                </Button>
              </div>
            ) : (
              <>
                <div className="px-6 pt-5">
                  <p className="text-[13px] text-muted">{t('Countrywide delivery, a flat {fee} per order.', { fee: money(SHIPPING_FEE) })}</p>
                </div>

                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6 py-2">
                  <AnimatePresence initial={false}>
                    {cart.items.map((item) => (
                      <motion.li
                        key={`${item.slug}-${item.option ?? ''}`}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex gap-4 py-4">
                          <Link to={`/product/${item.slug}`} onClick={() => cart.setOpen(false)} className="image-frame relative size-[88px] shrink-0 rounded-[16px]">
                            <Photo src={imageFor(item.product, item.option)} alt="" sizes="88px" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-[15px] font-medium">{item.product.name}</p>
                                {item.option && <p className="text-[13px] text-muted">{item.option}</p>}
                              </div>
                              <p className="shrink-0 tabular-nums">{money(item.lineTotal)}</p>
                            </div>
                            <div className="mt-auto flex items-center justify-between">
                              <div className="grid h-9 grid-cols-[36px_32px_36px] items-center rounded-[11px] border border-line-strong text-[14px]">
                                <button type="button" aria-label={t('Decrease')} onClick={() => cart.setQuantity(item.slug, item.option, item.quantity - 1)} className="h-full text-muted hover:text-fg">
                                  −
                                </button>
                                <motion.span key={item.quantity} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.18 }} className="text-center tabular-nums">
                                  {item.quantity}
                                </motion.span>
                                <button type="button" aria-label={t('Increase')} onClick={() => cart.setQuantity(item.slug, item.option, item.quantity + 1)} className="h-full text-muted hover:text-fg">
                                  +
                                </button>
                              </div>
                              <button type="button" onClick={() => cart.remove(item.slug, item.option)} className="text-[13px] text-muted underline-offset-4 hover:text-fg hover:underline">
                                {t('Remove')}
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <footer className="border-t border-line px-6 py-5">
                  <div className="flex items-center justify-between text-[15px]">
                    <span className="text-muted">{t('Subtotal')}</span>
                    <span className="tabular-nums">{money(cart.subtotal)}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-faint">{t('Delivery is added at checkout.')}</p>
                  <Button
                    size="lg"
                    className="mt-4 w-full"
                    onClick={() => {
                      cart.setOpen(false)
                      navigate('/checkout')
                    }}
                  >
                    {t('Checkout')}
                  </Button>
                  <WhatsappOrder className="mt-2.5 w-full" lines={cart.items.map((i) => ({ name: i.product.name, option: i.option, quantity: i.quantity, price: i.price }))} />
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
