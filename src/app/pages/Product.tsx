import { AnimatePresence, motion } from 'motion/react'
import { Check, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useParams } from 'react-router'

import { SHIPPING_FEE, categoryLabel, priceFor, type Photo as PhotoData, type Product as ProductData } from '../../data/products'
import { useLang, useT } from '../../i18n'
import { photoSet } from '../../lib/photos'
import { useProducts } from '../../lib/productsContext'
import { LeafLoader, Photo, Skeleton } from '../components/loading'
import { ProductCard } from '../components/ProductCard'
import { BackLink, Button, Container, Stepper } from '../components/ui'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { useQuickAction } from '../lib/quickAction'
import { countBag } from '../lib/visits'
import { CountyPicker } from '../components/CountyPicker'
import { WhatsappOrder } from '../components/WhatsappOrder'

export function Product() {
  const { slug } = useParams()
  const { bySlug, loading } = useProducts()
  // Only the ERP knows some products, so wait for its list before giving up on one.
  if (loading) return <ProductSkeleton />
  const product = slug ? bySlug(slug) : undefined
  if (!product) return <Navigate to="/shop" replace />
  return <ProductView key={product.slug} product={product} />
}

function ProductSkeleton() {
  const t = useT()
  return (
    <Container className="pt-6 sm:pt-10">
      <BackLink to="/shop" label={t('Shop')} />
      <span className="sr-only" role="status">
        {t('Loading product')}
      </span>
      <div aria-hidden className="mt-4 grid gap-8 sm:mt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="grid gap-3 sm:grid-cols-[64px_minmax(0,1fr)] sm:gap-4">
          <div className="hidden flex-col gap-3 sm:flex">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="aspect-[3/4] rounded-[10px]" />
            ))}
          </div>
          <Skeleton className="slant-cut aspect-[4/5] rounded-none sm:aspect-[3/4]" />
        </div>
        <div className="lg:pt-4">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="mt-4 h-10 w-3/4" />
          <Skeleton className="mt-5 h-7 w-28" />
          <Skeleton className="mt-8 h-3.5 w-full" />
          <Skeleton className="mt-3 h-3.5 w-11/12" />
          <Skeleton className="mt-3 h-3.5 w-2/3" />
          <div className="mt-9 flex gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-11 w-28 rounded-control" />
            ))}
          </div>
          <Skeleton className="mt-8 h-12 w-full rounded-control" />
        </div>
      </div>
    </Container>
  )
}

function ProductView({ product }: { product: ProductData }) {
  const { lang, t } = useLang()
  const { products, refreshing } = useProducts()
  const cart = useCart()
  const money = useMoney()
  const packs = product.options?.values
  const [picked, setPicked] = useState(packs?.[0].label)
  // New prices can bring a different set of packs; never keep one that is gone.
  const option = packs?.some((v) => v.label === picked) ? picked : packs?.[0].label
  const [quantity, setQuantity] = useState(1)
  // Open on the photo of the pack that is selected, when there is one.
  const [view, setView] = useState(() => Math.max(0, product.gallery?.findIndex((p) => p.option === option) ?? 0))
  const [open, setOpen] = useState<number | null>(0)
  const { phase, run: add } = useQuickAction(() => {
    cart.add(product, option, quantity)
    countBag(product.slug)
  })

  // Real photos where we have them; otherwise one photo in three framings (a
  // full view and two closer crops) reads as a small gallery.
  const views: (PhotoData & { style: React.CSSProperties })[] = product.gallery?.length
    ? product.gallery.map((photo) => ({ ...photo, style: {} }))
    : [
        { src: product.image, label: 'Front', style: {} },
        { src: product.image, label: 'Detail', style: { transform: 'scale(1.8)', transformOrigin: '50% 35%' } },
        { src: product.image, label: 'Texture', style: { transform: 'scale(2.4)', transformOrigin: '50% 70%' } },
      ]
  const current = views[view] ?? views[0]
  const choose = (label: string) => {
    setPicked(label)
    // Show the bottle for the pack chosen, when we have its photo.
    const i = views.findIndex((v) => v.option === label)
    if (i >= 0) setView(i)
  }
  const related = products.filter((p) => p.slug !== product.slug && (p.category === product.category || p.featured)).slice(0, 4)
  const unitPrice = priceFor(product, option)
  const sections = [
    { title: t('Details'), body: product.details },
    { title: product.category === 'livestock' || product.category === 'salt' ? t('How to use') : t('How to apply'), body: [product.materials] },
    {
      title: t('Delivery and support'),
      body: [
        t('Sent from the SeedPro branch that serves your county. We call to confirm the delivery day. Delivery is a flat {fee} per order, countrywide.', { fee: money(SHIPPING_FEE) }),
        t('If something is wrong with your order, call us on +254 719 332 102 and we will sort it out.'),
      ],
    },
  ]

  return (
    <Container className="pt-6 sm:pt-10">
      <BackLink to="/shop" label={t('Shop')} />

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-8 sm:mt-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[64px_minmax(0,1fr)] sm:gap-4">
          {/* A row under the photo on phones; beside it, and as tall as it, from there up. */}
          <div className="relative order-2 sm:order-none">
            <div className="scrollbar-none flex gap-2.5 overflow-auto sm:absolute sm:inset-0 sm:flex-col sm:gap-3">
              {views.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  aria-label={t(v.label)}
                  onClick={() => setView(i)}
                  className={cx('image-frame aspect-[3/4] w-14 shrink-0 rounded-[10px] border-2 transition-colors sm:w-full', view === i ? 'border-accent' : 'border-line hover:border-line-strong')}
                >
                  <img {...photoSet(v.src, 'transform' in v.style ? '130px' : '64px')} alt="" className="size-full object-cover" style={v.style} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
          <div className="image-frame slant-cut relative aspect-[4/5] sm:aspect-[3/4]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0" style={current.style}>
                <Photo src={current.src} sizes={'transform' in current.style ? '(min-width: 1024px) 900px, 200vw' : '(min-width: 1024px) 560px, calc(100vw - 40px)'} alt={current.option ? `${product.name}, ${current.option}` : product.name} />
              </motion.div>
            </AnimatePresence>
            {product.badge && <span className="slant-tag absolute left-4 top-4 bg-maroon px-3.5 py-1 text-[12px] font-semibold text-white">{t(product.badge)}</span>}
          </div>
        </div>

        <div className="min-w-0 lg:pt-4">
          <p className="text-[14px] text-muted">{t(categoryLabel(product.category))}</p>
          <h1 className="font-display mt-2 text-[35px] leading-[1] sm:text-[45px]">{product.name}</h1>
          <p className={cx('mt-4 text-[26px] font-semibold tabular-nums text-accent-strong', refreshing && 'animate-pulse')}>{money(unitPrice)}</p>
          <CountyPicker className="mt-3" label={t('Price for')} />
          <p className="mt-6 text-pretty text-[16px] leading-relaxed text-muted">{product.description}</p>

          {product.options && (
            <div className="mt-8">
              <p className="text-[14px] font-medium">
                {t(product.options.name)} <span className="ml-1 font-normal text-muted">{option}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.options.values.map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => choose(v.label)}
                    aria-pressed={option === v.label}
                    className={cx(
                      'inline-flex h-11 items-center gap-2 rounded-[12px] border px-4 text-[14px] transition-colors',
                      option === v.label ? 'border-accent bg-accent text-white' : 'border-line-strong bg-surface text-fg hover:border-accent',
                    )}
                  >
                    {v.label}
                    <span className={cx('tabular-nums', option === v.label ? 'text-white/75' : 'text-muted')}>{money(v.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 grid grid-cols-[120px_minmax(0,1fr)] gap-3 sm:grid-cols-[144px_minmax(0,1fr)]">
            <Stepper value={quantity} onChange={setQuantity} />
            <Button size="md" onClick={add} aria-busy={phase === 'busy' || undefined} className="h-12 w-full shrink! px-3! sm:px-6!">
              {phase === 'done' ? (
                <>
                  <Check />
                  {t('Added to bag')}
                </>
              ) : (
                <>
                  {phase === 'busy' && <LeafLoader className="size-5!" />}
                  <span className="truncate">
                    {/* Kiswahili is longer, so it needs more room before the full words fit. */}
                    <span className={lang === 'sw' ? 'max-[439px]:hidden' : 'max-[349px]:hidden'}>{t('Add to bag')}</span>
                    <span className={lang === 'sw' ? 'min-[440px]:hidden' : 'min-[350px]:hidden'}>{t('Add')}</span> · {money(unitPrice * quantity)}
                  </span>
                </>
              )}
            </Button>
          </div>
          <WhatsappOrder className="mt-3 w-full" slug={product.slug} lines={[{ name: product.name, option, quantity, price: unitPrice }]} />
          <p className="mt-3 text-[13px] text-faint">{t('Countrywide delivery, flat {fee}. We call to confirm every order.', { fee: money(SHIPPING_FEE) })}</p>

          <ul className="mt-10 divide-y divide-line border-y border-line">
            {sections.map((s, i) => {
              const isOpen = open === i
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex h-14 w-full items-center justify-between text-left text-[15px] font-medium"
                  >
                    {s.title}
                    {isOpen ? <Minus className="size-4 text-muted" /> : <Plus className="size-4 text-muted" />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <ul className="flex flex-col gap-1.5 pb-5 text-[14.5px] leading-relaxed text-muted">
                          {s.body.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <section className="pt-16 sm:pt-24">
        <h2 className="font-display text-[29px] sm:text-[35px]">{t('You may also like')}</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {related.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </section>
    </Container>
  )
}
