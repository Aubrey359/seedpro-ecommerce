import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'

import { FREE_SHIPPING_AT, categoryLabel, priceFor } from '../../data/products'
import { useProducts } from '../../lib/productsContext'
import { ProductCard } from '../components/ProductCard'
import { Button, Container, Stepper } from '../components/ui'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'

export function Product() {
  const { slug } = useParams()
  const { bySlug, products } = useProducts()
  const product = slug ? bySlug(slug) : undefined
  const cart = useCart()
  const money = useMoney()
  const [option, setOption] = useState<string | undefined>(product?.options?.values[0].label)
  const [quantity, setQuantity] = useState(1)
  const [view, setView] = useState(0)
  const [added, setAdded] = useState(false)
  const [open, setOpen] = useState<number | null>(0)

  useEffect(() => {
    setOption(product?.options?.values[0].label)
    setQuantity(1)
    setView(0)
    window.scrollTo({ top: 0 })
  }, [product])

  if (!product) return <Navigate to="/shop" replace />

  // One photo, three framings: a full view and two closer crops read as a
  // small gallery until you add real detail shots.
  const views = [
    { label: 'Front', style: {} },
    { label: 'Detail', style: { transform: 'scale(1.8)', transformOrigin: '50% 35%' } },
    { label: 'Texture', style: { transform: 'scale(2.4)', transformOrigin: '50% 70%' } },
  ]
  const related = products.filter((p) => p.slug !== product.slug && (p.category === product.category || p.featured)).slice(0, 4)
  const unitPrice = priceFor(product, option)
  const sections = [
    { title: 'Details', body: product.details },
    { title: 'How to apply', body: [product.materials] },
    { title: 'Shipping and returns', body: [`Ships in 2 to 4 working days from the blending plant. Free over ${money(FREE_SHIPPING_AT)}.`, 'Unopened sacks can be returned within 30 days. Our 60-day grow guarantee covers the rest.'] },
  ]

  function add() {
    cart.add(product!, option, quantity)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <Container className="pt-6 sm:pt-10">
      <Link to="/shop" className="inline-flex h-9 items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg">
        <ArrowLeft className="size-4" />
        Shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="grid grid-cols-[64px_1fr] gap-3 sm:gap-4">
          <div className="flex flex-col gap-3">
            {views.map((v, i) => (
              <button
                key={v.label}
                type="button"
                aria-label={v.label}
                onClick={() => setView(i)}
                className={cx('image-frame slant-tag aspect-[3/4] border-2 transition-colors', view === i ? 'border-accent' : 'border-transparent')}
              >
                <img src={product.image} alt="" className="size-full object-contain" style={v.style} />
              </button>
            ))}
          </div>
          <div className="image-frame slant-cut relative aspect-[3/4]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={view}
                src={product.image}
                alt={product.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 size-full object-contain"
                style={views[view].style}
              />
            </AnimatePresence>
            {product.badge && <span className="slant-tag absolute left-4 top-4 bg-accent/95 px-3.5 py-1 text-[12px] font-medium text-white backdrop-blur">{product.badge}</span>}
          </div>
        </div>

        <div className="lg:pt-4">
          <p className="text-[14px] text-muted">{categoryLabel(product.category)}</p>
          <h1 className="font-display mt-2 text-[44px] leading-[1] sm:text-[56px]">{product.name}</h1>
          <p className="mt-4 text-[22px] tabular-nums">{money(unitPrice)}</p>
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
                    onClick={() => setOption(v.label)}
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
          <p className="mt-3 text-[13px] text-faint">Free shipping over {money(FREE_SHIPPING_AT)}. 60-day grow guarantee.</p>

          <ul className="mt-10 divide-y divide-line border-y border-line">
            {sections.map((s, i) => {
              const isOpen = open === i
              return (
                <li key={s.title}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)} className="flex h-14 w-full items-center justify-between text-left text-[15px] font-medium">
                    {s.title}
                    {isOpen ? <Minus className="size-4 text-muted" /> : <Plus className="size-4 text-muted" />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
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
        <h2 className="font-display text-[36px] sm:text-[44px]">You may also like</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </section>
    </Container>
  )
}
