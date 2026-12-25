import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'

import { formatPostDate, postBySlug, posts, type Block } from '../../data/posts'
import { useProducts } from '../../lib/productsContext'
import { PostCard } from '../components/PostCard'
import { ProductCard } from '../components/ProductCard'
import { BackLink, ButtonLink, Container, Reveal } from '../components/ui'

const SITE = 'Seed Pro Africa'

function usePageTitle(title: string, description?: string) {
  useEffect(() => {
    const previousTitle = document.title
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = meta?.content
    document.title = `${title} | ${SITE}`
    if (meta && description) meta.content = description
    return () => {
      document.title = previousTitle
      if (meta && previousDescription !== undefined) meta.content = previousDescription
    }
  }, [title, description])
}

export function Blog() {
  usePageTitle('Blog', 'Farm tips, product guides and news from Seed Pro Africa.')
  const [first, ...rest] = posts
  return (
    <Container className="pt-10 sm:pt-16">
      <BackLink to="/" label="Home" />
      <div className="mt-6 max-w-3xl">
        <p className="eyebrow">The SeedPro blog</p>
        <h1 className="font-display mt-3 text-balance text-[38px] leading-[1] sm:text-[58px]">Farm tips and news</h1>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted">How to get the most from SeedPro fertilizers, which product suits which job, and what is new at our branches.</p>
      </div>
      {first && (
        <Reveal className="mt-12">
          <PostCard post={first} large />
        </Reveal>
      )}
      {rest.length > 0 && (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.05}>
              <PostCard post={post} />
            </Reveal>
          ))}
        </div>
      )}
    </Container>
  )
}

function ProductRow({ slugs }: { slugs: string[] }) {
  const { bySlug } = useProducts()
  const items = slugs.map((s) => bySlug(s)).filter((p): p is NonNullable<typeof p> => Boolean(p))
  if (!items.length) return null
  return (
    <div className="my-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
      {items.map((product, i) => (
        <ProductCard key={product.slug} product={product} index={i} />
      ))}
    </div>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return <p className="mt-5 text-[17px] leading-[1.7] text-fg/85">{block.text}</p>
    case 'h2':
      return <h2 className="font-display mt-12 text-[26px] leading-[1.15] sm:text-[30px]">{block.text}</h2>
    case 'list':
      return (
        <ul className="mt-5 flex flex-col gap-2.5 text-[17px] leading-[1.6] text-fg/85">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden className="mt-[0.6em] size-2 shrink-0 -skew-x-12 bg-accent" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="mt-6 flex flex-col gap-4">
          {block.items.map((item, i) => (
            <li key={item} className="flex gap-4 text-[17px] leading-[1.6] text-fg/85">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-maroon text-[14px] font-semibold text-white">{i + 1}</span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ol>
      )
    case 'note':
      return <p className="mt-8 border-l-4 border-leaf bg-accent-soft px-5 py-4 text-[16px] font-medium leading-relaxed text-accent-strong">{block.text}</p>
    case 'products':
      return <ProductRow slugs={block.slugs} />
  }
}

export function BlogPost() {
  const { slug } = useParams()
  const post = postBySlug(slug)
  usePageTitle(post?.title ?? 'Blog', post?.excerpt)
  if (!post) return <Navigate to="/blog" replace />
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 2)
  return (
    <Container className="pt-10 sm:pt-16">
      <BackLink to="/blog" label="All articles" />
      <article className="mx-auto mt-6 max-w-3xl">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
          <span className="slant-tag bg-maroon px-2.5 py-0.5 font-semibold text-white">{post.topic}</span>
          <time dateTime={post.date} className="text-muted">
            {formatPostDate(post.date)}
          </time>
        </p>
        <h1 className="font-display mt-4 text-balance text-[34px] leading-[1.04] sm:text-[48px]">{post.title}</h1>
        <p className="mt-5 text-[19px] leading-relaxed text-muted">{post.excerpt}</p>
        <div className="image-frame slant-cut mt-10 aspect-[16/9]">
          <img src={post.image} alt={post.imageAlt} className="size-full object-cover object-[50%_35%]" />
        </div>
        <div className="mt-4">
          {post.body.map((block, i) => (
            <BlockView key={i} block={block} />
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-4 rounded-card bg-forest p-7 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-[22px]">Questions about your crop?</p>
            <p className="mt-1 text-[15px] text-white/75">Call or WhatsApp the sales desk on +254 719 332 102.</p>
          </div>
          <ButtonLink to="/shop" variant="light">
            Shop products
          </ButtonLink>
        </div>
      </article>
      {more.length > 0 && (
        <section className="mx-auto mt-20 max-w-5xl">
          <h2 className="font-display text-[26px]">More from the blog</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </Container>
  )
}
