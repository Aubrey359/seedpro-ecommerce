import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'

import { hasPriceRange, type Product } from '../../data/products'
import { useCart } from '../lib/cart'
import { useMoney } from '../lib/currency'
import { cx } from '../lib/cx'

export function ProductCard({ product, index = 0, priority }: { product: Product; index?: number; priority?: boolean }) {
  const cart = useCart()
  const money = useMoney()
  const [added, setAdded] = useState(false)

  function quickAdd(e: React.MouseEvent) {
    e.preventDefault()
    cart.add(product, product.options?.values[0].label)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.9, delay: (index % 4) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group h-full"
    >
      <Link to={`/product/${product.slug}`} className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft">
        <div className="image-frame relative aspect-[4/5]">
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            className="size-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
          {product.badge && (
            <span
              className={cx(
                'absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11.5px] font-semibold backdrop-blur',
                product.badge === 'Low stock' ? 'bg-accent-soft/90 text-accent' : 'bg-accent/95 text-white',
              )}
            >
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={quickAdd}
            className={cx(
              'absolute inset-x-3 bottom-3 h-11 rounded-control translate-y-2 bg-accent text-[14px] font-medium text-white opacity-0 transition-[opacity,transform,background-color] duration-300 hover:bg-accent-strong group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100',
              added && 'bg-fg hover:bg-fg',
            )}
          >
            {added ? 'Added to bag' : 'Add to bag'}
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold">{product.name}</h3>
            <p className="mt-0.5 truncate text-[13px] text-muted">{product.short}</p>
          </div>
          <p className="mt-auto text-[16px] font-semibold tabular-nums text-accent-strong">
            {product.compareAt && <span className="mr-2 text-faint line-through">{money(product.compareAt)}</span>}
            {hasPriceRange(product) && <span className="mr-1 text-[12.5px] font-normal text-muted">from</span>}
            {money(product.price)}
          </p>
        </div>
      </Link>
    </motion.article>
  )
}
