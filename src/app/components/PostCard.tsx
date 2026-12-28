import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import { useLang } from '../../i18n'
import { photoSet } from '../../lib/photos'
import { formatPostDate, type Post } from '../../data/posts'

export function PostCard({ post, large }: { post: Post; large?: boolean }) {
  const { lang, t } = useLang()
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={
        large
          ? 'group grid overflow-hidden rounded-card border border-line bg-surface shadow-soft transition-colors hover:border-accent lg:grid-cols-[1.15fr_1fr]'
          : 'group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft transition-colors hover:border-accent'
      }
    >
      <div className={large ? 'image-frame relative aspect-[16/10] lg:aspect-auto lg:min-h-[360px]' : 'image-frame relative aspect-[16/10]'}>
        <img {...photoSet(post.image, large ? '(min-width: 1024px) 660px, calc(100vw - 40px)' : '(min-width: 1024px) 400px, calc(100vw - 40px)')} alt={post.imageAlt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]" />
      </div>
      <div className={large ? 'flex flex-col justify-center p-7 sm:p-10' : 'flex flex-1 flex-col p-6'}>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
          <span className="slant-tag bg-maroon px-2.5 py-0.5 font-semibold text-white">{t(post.topic)}</span>
          <time dateTime={post.date} className="text-muted">
            {formatPostDate(post.date, lang)}
          </time>
        </p>
        <h2 className={large ? 'font-display mt-4 text-balance text-[28px] leading-[1.08] sm:text-[36px]' : 'font-display mt-4 text-balance text-[21px] leading-[1.15]'}>{post.title}</h2>
        <p className={large ? 'mt-4 text-[16px] leading-relaxed text-muted' : 'mt-3 text-[14px] leading-relaxed text-muted'}>{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-semibold text-accent">
          {t('Read the article')}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
