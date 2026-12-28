import { motion } from 'motion/react'
import { Check, Plus } from 'lucide-react'
import { Link } from 'react-router'

import { hasPriceRange, type Product } from '../../data/products'
import { useT } from '../../i18n'
import { useProducts } from '../../lib/productsContext'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'
import { useQuickAction } from '../lib/quickAction'
import { countBag } from '../lib/visits'
import { LeafLoader, Photo } from './loading'

export function ProductCard({ product, index = 0, priority }: { product: Product; index?: number; priority?: boolean }) {
  const t = useT()
  const cart = useCart()
  const money = useMoney()
  const { refreshing } = useProducts()
  const pack = product.options?.values[0].label
  const { phase, run } = useQuickAction(() => {
    cart.add(product, pack)
    countBag(product.slug)
  })

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -4% 0px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-[box-shadow,border-color] duration-300 hover:border-line-strong hover:shadow-soft"
    >
      <div className="image-frame relative aspect-[4/5]">
        <Photo src={product.image} alt="" loading={priority ? 'eager' : 'lazy'} className="group-hover:scale-[1.04]" />
        {product.badge && (
          <span className={cx('slant-tag absolute left-3 top-3 px-3 py-1 text-[11.5px] font-semibold', product.badge === 'Low stock' ? 'bg-accent-soft text-accent' : 'bg-maroon text-white')}>{t(product.badge)}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <h3 className="line-clamp-3 text-[15px] font-semibold leading-snug">
          {/* The link covers the whole card; the bag button sits above it. */}
          <Link to={`/product/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted">{product.short}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className={cx('min-w-0 text-[16px] font-semibold leading-tight tabular-nums text-accent-strong', refreshing && 'animate-pulse')}>
            {product.compareAt && <span className="mr-2 text-faint line-through">{money(product.compareAt)}</span>}
            {hasPriceRange(product) && <span className="block text-[12px] font-normal text-muted">{t('from')}</span>}
            {money(product.price)}
          </p>
          <button
            type="button"
            onClick={run}
            aria-busy={phase === 'busy' || undefined}
            aria-label={phase === 'done' ? t('{name} added to bag', { name: product.name }) : t('Add {name} to bag', { name: product.name + (pack ? `, ${pack},` : '') })}
            className={cx(
              'round relative z-10 grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-200 active:scale-90',
              phase === 'idle' ? 'bg-accent-soft text-accent hover:bg-accent hover:text-white' : 'bg-accent text-white',
            )}
          >
            {phase === 'busy' ? <LeafLoader className="size-5" /> : phase === 'done' ? <Check className="size-5" /> : <Plus className="size-5" />}
          </button>
        </div>
      </div>
    </motion.article>
  )
}
