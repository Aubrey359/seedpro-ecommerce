import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { hasPriceRange, type Product } from '../../data/products'
import { useProducts } from '../../lib/productsContext'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { Container } from './ui'

// Products shown in the sliding range strip, in display order.
const featuredSlugs = [
  'dap-plus',
  'npk-26-6-6',
  'siri-planta',
  'suregrow-standard-20-20-20',
  'surelick-nyama',
  'calmagzinc',
]

export function ProductSlider() {
  const { bySlug } = useProducts()
  const money = useMoney()
  const reduce = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(0)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const products = featuredSlugs.map((slug) => bySlug(slug)).filter((p): p is Product => Boolean(p))

  const scrollToIndex = useCallback((next: number) => {
    const track = trackRef.current
    if (!track) return
    const card = track.children[Math.max(0, Math.min(next, track.children.length - 1))] as HTMLElement | undefined
    if (!card) return
    track.scrollTo({
      left: card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft,
      behavior: 'smooth',
    })
  }, [])

  useEffect(() => {
    indexRef.current = index
  }, [index])

  // Slide one card along every few seconds, looping at the end.
  useEffect(() => {
    if (reduce || paused) return
    const id = window.setInterval(() => {
      const next = indexRef.current >= products.length - 1 ? 0 : indexRef.current + 1
      setIndex(next)
      scrollToIndex(next)
    }, 4200)
    return () => window.clearInterval(id)
  }, [reduce, paused, products.length, scrollToIndex])

  function step(direction: -1 | 1) {
    const next = Math.max(0, Math.min(indexRef.current + direction, products.length - 1))
    setIndex(next)
    scrollToIndex(next)
  }

  function handleScroll() {
    const track = trackRef.current
    if (!track) return
    const left = track.getBoundingClientRect().left
    let nearest = 0
    let nearestDistance = Number.POSITIVE_INFINITY
    Array.from(track.children).forEach((child, i) => {
      const distance = Math.abs(child.getBoundingClientRect().left - left)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearest = i
      }
    })
    if (nearest !== indexRef.current) setIndex(nearest)
  }

  return (
    <section className="pt-24 sm:pt-32">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="mb-2 flex items-center gap-2 text-[13px] text-muted">
              <span aria-hidden className="h-2.5 w-2.5 -skew-x-12 bg-accent" />
              The range
            </p>
            <h2 className="font-display text-balance text-[29px] sm:text-[35px]">See what goes in the bag</h2>
          </div>
          <div className="hidden shrink-0 gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous products"
              onClick={() => step(-1)}
              className="grid size-11 place-items-center rounded-control border border-line-strong text-muted transition-colors hover:border-fg hover:text-fg"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next products"
              onClick={() => step(1)}
              className="grid size-11 place-items-center rounded-control border border-line-strong text-muted transition-colors hover:border-fg hover:text-fg"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={handleScroll}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <Link key={product.slug} to={`/product/${product.slug}`} className="group w-[78vw] shrink-0 snap-start sm:w-[300px] lg:w-[310px]">
              <div className="image-frame slant-cut relative aspect-[4/5]">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="size-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
                {product.badge && (
                  <span className="slant-tag absolute left-3 top-3 bg-accent/95 px-3 py-1 text-[12px] font-medium text-white backdrop-blur">
                    {product.badge}
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-medium">{product.name}</h3>
                  <p className="mt-0.5 truncate text-[13px] text-muted">{product.short}</p>
                </div>
                <p className="shrink-0 text-[15px] tabular-nums">
                  {hasPriceRange(product) && <span className="mr-1 text-[13px] text-muted">from</span>}
                  {money(product.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            {products.map((product, i) => (
              <button
                key={product.slug}
                type="button"
                aria-label={`Go to ${product.name}`}
                aria-current={i === index}
                onClick={() => {
                  setIndex(i)
                  scrollToIndex(i)
                }}
                className={cx(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === index ? 'w-6 bg-accent' : 'w-1.5 bg-line-strong hover:bg-muted',
                )}
              />
            ))}
          </div>
          <p className="text-[12px] tabular-nums text-faint">
            {String(index + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
          </p>
        </div>
      </Container>
    </section>
  )
}
