import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { hasPriceRange } from '../../data/products'
import { usePosts, useT } from '../../i18n'
import { useProducts } from '../../lib/productsContext'
import { searchPosts, searchProducts } from '../../lib/search'
import { useMoney } from '../lib/currency'
import { useScrollLock } from '../lib/scrollLock'
import { LeafLoader, Photo, Skeleton } from './loading'

const suggestions = ['NPK', 'Foliar', 'Calcium', 'Milk replacer', 'Lime', 'Goat']
const SHOWN = 6

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open && <Panel onClose={onClose} />}</AnimatePresence>
}

function Panel({ onClose }: { onClose: () => void }) {
  const t = useT()
  const posts = usePosts()
  const { products, loading } = useProducts()
  const money = useMoney()
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  // Search a moment after typing stops; the leaf loader runs until then.
  const [query, setQuery] = useState('')
  useEffect(() => {
    const id = window.setTimeout(() => setQuery(text.trim()), 280)
    return () => window.clearTimeout(id)
  }, [text])
  const searching = text.trim() !== '' && (loading || text.trim() !== query)

  const found = useMemo(() => (query ? searchProducts(products, query) : []), [products, query])
  const articles = useMemo(() => searchPosts(posts, query).slice(0, 2), [posts, query])

  useScrollLock()
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    const opener = document.activeElement
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  const shopUrl = `/shop?q=${encodeURIComponent(text.trim())}`
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    onClose()
    navigate(shopUrl)
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-forest/50 p-2 backdrop-blur-[2px] sm:px-6 sm:pt-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={t('Search')}
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -16, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-dialog bg-surface shadow-drawer sm:max-h-[78vh]"
      >
        <form role="search" onSubmit={submit} className="flex h-16 shrink-0 items-center gap-3 border-b border-line pl-5 pr-3">
          {searching ? <LeafLoader className="size-5 text-accent" /> : <Search className="size-5 shrink-0 text-muted" />}
          <input
            ref={input}
            type="search"
            enterKeyHint="search"
            maxLength={80}
            aria-label={t('Search products and guides')}
            placeholder={t('Search products and guides')}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-[17px] placeholder:text-faint focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" aria-label={t('Close search')} onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-control hover:bg-surface-2">
            <X className="size-5" />
          </button>
        </form>
        <span className="sr-only" role="status">
          {searching ? t('Searching') : query ? t('{count} products found', { count: found.length }) : ''}
        </span>

        <div className="overflow-y-auto overscroll-contain p-3">
          {!text.trim() ? (
            <div className="p-2">
              <p className="text-[13px] font-medium text-muted">{t('Try searching for')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setText(t(s))
                      input.current?.focus()
                    }}
                    className="h-10 rounded-control border border-line-strong px-4 text-[14px] transition-colors hover:border-accent hover:bg-accent-soft"
                  >
                    {t(s)}
                  </button>
                ))}
              </div>
            </div>
          ) : searching ? (
            <div aria-hidden>
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 p-2">
                  <Skeleton className="size-14 shrink-0 rounded-[10px]" />
                  <div className="flex-1">
                    <Skeleton className="h-3.5 w-2/5" />
                    <Skeleton className="mt-2 h-3 w-3/5" />
                  </div>
                  <Skeleton className="h-3.5 w-16" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              {found.length === 0 && (
                <div className="px-2 py-8 text-center">
                  <p className="font-display break-words text-[20px]">{t('No products match “{query}”', { query })}</p>
                  <p className="mt-2 text-[14px] text-muted">
                    <a href="tel:+254719332102" className="hover:text-accent">
                      {t('Try a shorter word, or call +254 719 332 102 and we will help you find it.')}
                    </a>
                  </p>
                </div>
              )}
              <ul>
                {found.slice(0, SHOWN).map((p) => (
                  <li key={p.slug}>
                    <Link to={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-[12px] p-2 transition-colors hover:bg-surface-2">
                      <span className="image-frame relative size-14 shrink-0 rounded-[10px]">
                        <Photo src={p.image} alt="" sizes="56px" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium leading-snug">{p.name}</span>
                        <span className="block truncate text-[13px] text-muted">{p.short}</span>
                      </span>
                      <span className="shrink-0 text-right text-[14px] font-semibold tabular-nums text-accent-strong">
                        {hasPriceRange(p) && <span className="block text-[12px] font-normal text-muted">{t('from')}</span>}
                        {money(p.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {found.length > SHOWN && (
                <Link to={shopUrl} onClick={onClose} className="mt-1 flex h-11 items-center gap-2 rounded-[12px] px-2 text-[14px] font-medium text-accent hover:bg-surface-2">
                  {t('See all {count} products', { count: found.length })}
                  <ArrowRight className="size-4" />
                </Link>
              )}
              {articles.length > 0 && (
                <div className="mt-2 border-t border-line pt-3">
                  <p className="px-2 text-[13px] font-medium text-muted">{t('From the blog')}</p>
                  {articles.map((post) => (
                    <Link key={post.slug} to={`/blog/${post.slug}`} onClick={onClose} className="block rounded-[12px] p-2 text-[15px] font-medium hover:bg-surface-2">
                      {post.title}
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
