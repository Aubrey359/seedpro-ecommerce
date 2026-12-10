import { AnimatePresence, motion } from 'motion/react'
import { Check, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'

import { SHIPPING_FEE, categoryLabel, priceFor, type Photo } from '../../data/products'
import { useProducts } from '../../lib/productsContext'
import { ProductCard } from '../components/ProductCard'
import { BackLink, Button, Container, Stepper } from '../components/ui'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { CountyPicker } from '../components/CountyPicker'

export function Product() {
  const { slug } = useParams()
  const { bySlug, products } = useProducts()
  const product = slug ? bySlug(slug) : undefined
  const cart = useCart()
  const money = useMoney()
  const [option, setOption] = useState<string | undefined>(product?.options?.values[0].label)
  const [quantity, setQuantity] = useState(1)
  const [view, setView] = useState(() => Math.max(0, product?.gallery?.findIndex((p) => p.option === product.options?.values[0].label) ?? 0))
  const [added, setAdded] = useState(false)
  const [open, setOpen] = useState<number | null>(0)

  useEffect(() => {
    const first = product?.options?.values[0].label
    setOption(first)
    setQuantity(1)
    // Open on the photo of the pack that is selected, when there is one.
    setView(Math.max(0, product?.gallery?.findIndex((p) => p.option === first) ?? 0))
    window.scrollTo({ top: 0 })
  }, [product])

  if (!product) return <Navigate to="/shop" replace />

  // Real photos where we have them; otherwise one photo in three framings (a
  // full view and two closer crops) reads as a small gallery.
  const views: (Photo & { style: React.CSSProperties })[] = product.gallery?.length
    ? product.gallery.map((photo) => ({ ...photo, style: {} }))
    : [
        { src: product.image, label: 'Front', style: {} },
        { src: product.image, label: 'Detail', style: { transform: 'scale(1.8)', transformOrigin: '50% 35%' } },
        { src: product.image, label: 'Texture', style: { transform: 'scale(2.4)', transformOrigin: '50% 70%' } },
      ]
  const current = views[view] ?? views[0]
  const choose = (label: string) => {
    setOption(label)
    // Show the bottle for the pack chosen, when we have its photo.
    const i = views.findIndex((v) => v.option === label)
    if (i >= 0) setView(i)
  }
  const related = products.filter((p) => p.slug !== product.slug && (p.category === product.category || p.featured)).slice(0, 4)
  const unitPrice = priceFor(product, option)
  const sections = [
    { title: 'Details', body: product.details },
    { title: 'How to apply', body: [product.materials] },
    {
      title: 'Delivery and support',
      body: [
        `Sent from the SeedPro branch that serves your county. We call to confirm the delivery day. Delivery is a flat ${money(SHIPPING_FEE)} per order, countrywide.`,
        'If something is wrong with your order, call us on +254 719 332 102 and we will sort it out.',
      ],
    },
  ]

  function add() {
    cart.add(product!, option, quantity)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <Container className="pt-6 sm:pt-10">
      <BackLink to="/shop" label="Shop" />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="grid grid-cols-[64px_1fr] gap-3 sm:gap-4">
          {/* As tall as the main photo; scrolls when there are more photos. */}
          <div className="relative">
            <div className="absolute inset-0 flex flex-col gap-3 overflow-y-auto [scrollbar-width:none]">
              {views.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  aria-label={v.label}
                  onClick={() => setView(i)}
                  className={cx('image-frame slant-tag aspect-[3/4] shrink-0 border-2 transition-colors', view === i ? 'border-accent' : 'border-transparent')}
                >
                  <img src={v.src} alt="" className="size-full object-contain" style={v.style} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
          <div className="image-frame slant-cut relative aspect-[3/4]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={view}
                src={current.src}
                alt={current.option ? `${product.name}, ${current.option}` : product.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 size-full object-contain"
                style={current.style}
              />
            </AnimatePresence>
            {product.badge && <span className="slant-tag absolute left-4 top-4 bg-accent/95 px-3.5 py-1 text-[12px] font-medium text-white backdrop-blur">{product.badge}</span>}
          </div>
        </div>

        <div className="lg:pt-4">
          <p className="text-[14px] text-muted">{categoryLabel(product.category)}</p>
          <h1 className="font-display mt-2 text-[35px] leading-[1] sm:text-[45px]">{product.name}</h1>
          <p className="mt-4 text-[22px] tabular-nums">{money(unitPrice)}</p>
          <CountyPicker className="mt-3" label="Price for" />
          <p className="mt-6 text-pretty text-[16px] leading-relaxed text-muted">{product.description}</p>

          {product.options && (
            <div className="mt-8">
              <p className="text-[14px] font-medium">
                {product.options.name} <span className="ml-1 font-normal text-muted">{option}</span>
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
                      option === v.label ? 'slant-tag border-accent bg-accent text-white' : 'slant-tag border-line-strong text-fg hover:border-accent',
                    )}
                  >
                    {v.label}
                    <span className={cx('tabular-nums', option === v.label ? 'text-white/75' : 'text-muted')}>{money(v.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 grid grid-cols-[144px_1fr] gap-3">
            <Stepper value={quantity} onChange={setQuantity} />
            <Button size="md" onClick={add} className={cx('h-12 w-full', added && 'bg-fg hover:bg-fg')}>
              {added ? (
                <>
                  <Check />
                  Added to bag
                </>
              ) : (
                `Add to bag for ${money(unitPrice * quantity)}`
              )}
            </Button>
          </div>
          <p className="mt-3 text-[13px] text-faint">Countrywide delivery, flat {money(SHIPPING_FEE)}. We call to confirm every order.</p>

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

      <section className="pt-24 sm:pt-32">
        <h2 className="font-display text-[29px] sm:text-[35px]">You may also like</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </section>
    </Container>
  )
}
