import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { hasPriceRange, type Product } from '../../data/products'
import { useT } from '../../i18n'
import { useProducts } from '../../lib/productsContext'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { Photo, ProductCardSkeletons } from './loading'
import { Container, SectionTitle } from './ui'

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
  const t = useT()
  const { bySlug, loading, refreshing } = useProducts()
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
    if (reduce || paused || loading) return
    const id = window.setInterval(() => {
      const next = indexRef.current >= products.length - 1 ? 0 : indexRef.current + 1
      setIndex(next)
      scrollToIndex(next)
    }, 4200)
    return () => window.clearInterval(id)
  }, [reduce, paused, loading, products.length, scrollToIndex])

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
    <section className="pt-16 sm:pt-24">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <div>
            <SectionTitle eyebrow={t('The range')} title={t('See what goes in the bag')} />
          </div>
          <div className="hidden shrink-0 gap-2 sm:flex">
            <button
              type="button"
              aria-label={t('Previous products')}
              onClick={() => step(-1)}
              className="grid size-11 place-items-center rounded-control border border-line-strong text-muted transition-colors hover:border-fg hover:text-fg"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label={t('Next products')}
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
          {loading ? (
            <ProductCardSkeletons count={5} className="w-[78vw] shrink-0 sm:w-[300px] lg:w-[310px]" />
          ) : products.map((product) => (
            <Link key={product.slug} to={`/product/${product.slug}`} className="group w-[78vw] shrink-0 snap-start sm:w-[300px] lg:w-[310px]">
              <div className="image-frame slant-cut relative aspect-[4/5]">
                <Photo src={product.image} alt={product.name} sizes="(min-width: 640px) 310px, 78vw" className="group-hover:scale-[1.04]" />
                {product.badge && (
                  <span className="slant-tag absolute left-3 top-3 bg-maroon px-3 py-1 text-[12px] font-semibold text-white">
                    {t(product.badge)}
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-medium">{product.name}</h3>
                  <p className="mt-0.5 truncate text-[13px] text-muted">{product.short}</p>
                </div>
                <p className={cx('shrink-0 text-[15px] font-semibold tabular-nums text-accent-strong', refreshing && 'animate-pulse')}>
                  {hasPriceRange(product) && <span className="mr-1 text-[13px] font-normal text-muted">{t('from')}</span>}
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
                aria-label={t('Go to {name}', { name: product.name })}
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
