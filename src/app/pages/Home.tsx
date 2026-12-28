import { motion } from 'motion/react'
import { ArrowRight, Headset, Leaf, MessageCircle, Plus, Sprout, Truck, Wallet } from 'lucide-react'
import { Link } from 'react-router'

import { usePosts, useT } from '../../i18n'
import { photoSet } from '../../lib/photos'
import { useBooted } from '../lib/boot'
import { useProducts } from '../../lib/productsContext'
import { categories as staticCategories, SHIPPING_FEE } from '../../data/products'
import { GuidePicker } from '../components/GuidePicker'
import { useAdviceUrl } from '../components/Nav'
import { Photo, ProductCardSkeletons } from '../components/loading'
import { PostCard } from '../components/PostCard'
import { ProductCard } from '../components/ProductCard'
import { ProductSlider } from '../components/ProductSlider'
import { useMoney } from '../lib/currency'
import { ButtonLink, Container, Reveal, SectionTitle } from '../components/ui'

const ease = [0.22, 1, 0.36, 1] as const

const orderSteps = [
  {
    title: 'Pick your products',
    body: 'Shop by crop or browse the full range. Every pack size and price sits on the product page, so you know what a bag costs before you order.',
  },
  {
    title: 'We call to confirm',
    body: 'Place the order and our sales desk calls the number you leave to confirm the quantity, the drop-off point and the total.',
  },
  {
    title: 'Pay on delivery',
    body: 'We deliver to your farm or the nearest pickup point, countrywide. You pay when the goods arrive.',
  },
]

const faqs = [
  {
    q: 'Do you deliver outside Muranga?',
    a: 'Yes — we deliver countrywide, for a flat KSh 1,000 per order.',
  },
  {
    q: 'How do I pay for an order?',
    a: 'Payment is on delivery. Our sales desk calls to confirm the order and the total first, so there is nothing to pay online.',
  },
  {
    q: 'Can I buy smaller packs?',
    a: 'Many lines come in small packs — 100 ml and 250 ml foliar bottles, 250 g water-soluble sachets and 1 kg licks — alongside the 25 kg and 50 kg sacks.',
  },
  {
    q: 'Which fertilizer suits my crop?',
    a: 'Tell us the crop, the growth stage and, if you have one, the soil test. Call or WhatsApp +254 719 332 102 and an agronomist will point you to the right blend.',
  },
  {
    q: 'Can I collect from the store?',
    a: 'Yes. Ask for collection when we call to confirm and pick the order up from Kabati, Muranga County, instead of paying delivery.',
  },
]

export function Home() {
  const t = useT()
  const posts = usePosts()
  const whatsappUrl = useAdviceUrl()
  const money = useMoney()
  const { products, loading } = useProducts()
  const booted = useBooted()
  // The hero comes in as the opening screen lifts, not behind it.
  const shown = booted ? { opacity: 1, y: 0 } : undefined
  const categories = staticCategories
  // Several products share a photo; show each photo once so the grid doesn't repeat itself.
  const featured = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].filter(
    (p, i, all) => all.findIndex((q) => q.image === p.image) === i,
  )
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest text-white">
        <img {...photoSet('/images/lookbook.jpg', '(min-width: 640px) 100vw, 80vw')} alt="" aria-hidden className="absolute inset-0 -z-10 size-full object-cover object-[70%_50%]" fetchPriority="high" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-forest via-forest/85 to-forest/20" />
        <Container className="py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl">
            <motion.p initial={{ opacity: 0, y: 10 }} animate={shown} transition={{ duration: 0.8, ease }} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[13px] font-medium backdrop-blur">
              <Leaf className="size-3.5 text-leaf" />
              Seed Pro Africa Ltd · {t('Kabati, Muranga County')}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={shown} transition={{ duration: 1, delay: 0.1, ease }} className="font-display mt-6 text-balance text-[44px] sm:text-[60px] lg:text-[68px]">
              {t('Premium fertilizers for')} <span className="text-leaf">{t('healthier, bigger harvests')}</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={shown} transition={{ duration: 1, delay: 0.25, ease }} className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/80">
              {t('Field-grade blends, water-soluble NPK, foliar feeds and animal supplements, made to enhance crop yields and nourish soil health. Ordered online, delivered countrywide, paid on delivery.')}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={shown} transition={{ duration: 1, delay: 0.4, ease }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/shop" size="lg" variant="light" className="w-full sm:w-auto">
                {t('Shop products')}
                <ArrowRight />
              </ButtonLink>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex h-14 items-center justify-center gap-2 rounded-[16px] border border-white/40 bg-white/5 px-7 text-[16px] font-medium backdrop-blur transition-colors hover:border-white hover:bg-white/10">
                <MessageCircle className="size-4" />
                {t('Ask an agronomist')}
              </a>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Trust strip */}
      <section className="border-b border-line bg-surface">
        <Container>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 lg:grid-cols-4">
            {[
              { icon: Sprout, title: t('{count} products', { count: products.length }), body: t('Fertilizers, feeds and supplements') },
              { icon: Truck, title: t('Countrywide delivery'), body: t('A flat {fee} per order', { fee: money(SHIPPING_FEE) }) },
              { icon: Wallet, title: t('Pay on delivery'), body: t('We call to confirm every order') },
              { icon: Headset, title: t('Agronomist support'), body: t('Advice on +254 719 332 102') },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-center gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-accent text-white">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">{title}</p>
                  <p className="text-[13px] text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Crop and livestock guide */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <Reveal>
            <SectionTitle eyebrow={t('Crop and livestock guide')} title={t('What are you growing or keeping?')} />
            <GuidePicker className="mt-8" />
          </Reveal>
        </Container>
      </section>

      {/* Categories */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <Reveal>
            <SectionTitle eyebrow={t('The full range')} title={t('Browse by product type')} />
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((c, i) => (
              <Reveal key={c.key} delay={i * 0.05} className="min-w-0">
                <Link to={`/shop?category=${c.key}`} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-[box-shadow,border-color] duration-300 hover:border-accent hover:shadow-soft">
                  <div className="image-frame relative aspect-[5/4] lg:aspect-square">
                    <Photo src={c.image} alt="" className="group-hover:scale-[1.05]" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[15px] font-semibold leading-snug">{t(c.label)}</p>
                    <p className="mt-1 text-[13px] leading-snug text-muted">{t(c.blurb)}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Sliding product range */}
      <ProductSlider />

      {/* Delivery promise */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <Reveal>
            <div className="slant-cut relative overflow-hidden bg-forest px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
              <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
                <div>
                  <p className="flex items-center gap-2 text-[13px] uppercase tracking-[0.16em] text-white/60">
                    <Truck className="size-4" />
                    {t('Countrywide delivery')}
                  </p>
                  <h2 className="font-display mt-4 text-balance text-[30px] leading-[1.02] sm:text-[40px]">
                    {t('Delivered countrywide for a flat {fee}', { fee: money(SHIPPING_FEE) })}
                  </h2>
                  <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/70">
                    {t('Every order gets a call to confirm the drop-off point, and payment is on delivery.')}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <ButtonLink to="/shop" size="lg" variant="light">
                    {t('Shop the range')}
                    <ArrowRight />
                  </ButtonLink>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-14 items-center justify-center gap-2 rounded-[16px] border border-white/30 px-7 text-[16px] font-medium text-white transition-colors hover:border-white"
                  >
                    <MessageCircle className="size-4" />
                    {t('Ask an agronomist')}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Editorial */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <div className="slant-cut grid items-center gap-10 border border-line bg-surface p-5 shadow-soft sm:p-8 lg:grid-cols-2 lg:gap-16 lg:p-12">
            <Reveal className="image-frame slant-cut aspect-[4/3]">
              <img {...photoSet('/images/siri-planta.jpg', '(min-width: 1024px) 540px, calc(100vw - 40px)')} alt={t('A 50 kg bag of SeedPro Siri Planta in a freshly prepared field')} className="size-full object-cover" loading="lazy" />
            </Reveal>
            <Reveal delay={0.1} className="lg:pr-8">
              <p className="eyebrow">{t('Who we are')}</p>
              <h2 className="font-display mt-3 text-balance text-[32px] leading-[1.02] sm:text-[42px]">{t('Transforming agriculture with high-quality fertilizers')}</h2>
              <p className="mt-5 text-pretty text-[16px] leading-relaxed text-muted">
                {t('Our dedication to quality, reliability and environmental stewardship drives us to continually exceed expectations, ensuring a greener, more prosperous future for agriculture. Our mission is to revolutionize agriculture through cutting-edge fertilizer technologies and sustainable practices.')}
              </p>
              <ButtonLink to="/about" variant="secondary" className="mt-8">
                {t('Learn more about us')}
              </ButtonLink>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Bestsellers */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <Reveal>
            <SectionTitle eyebrow={t('Loved for a reason')} title={t('What farmers reorder')} />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-5">
            {loading ? <ProductCardSkeletons count={6} /> : featured.slice(0, 6).map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
          </div>
          <div className="mt-12 flex justify-center">
            <ButtonLink to="/shop" variant="secondary" size="lg">
              {t('Shop everything')}
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* How ordering works */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <Reveal>
            <SectionTitle eyebrow={t('From bag to farm')} title={t('How ordering works')} />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {orderSteps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.08}>
                <div className="flex h-full flex-col rounded-card border border-line bg-surface p-7 shadow-soft">
                  <span className="grid size-11 place-items-center rounded-full bg-maroon text-[15px] font-semibold text-white">{i + 1}</span>
                  <h3 className="mt-5 text-[17px] font-semibold">{t(step.title)}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{t(step.body)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow mb-3 flex items-center gap-2">
                <span aria-hidden className="h-0.5 w-6 bg-maroon" />
                {t('Good to know')}
              </p>
              <h2 className="font-display text-balance text-[29px] sm:text-[35px]">{t('Before you order')}</h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
                {t('The questions we get on the phone every day — delivery, payment and pack sizes.')}
              </p>
              <ButtonLink to="/about" variant="secondary" className="mt-6">
                {t('Talk to us')}
              </ButtonLink>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="border-t border-line">
                {faqs.map(({ q, a }) => (
                  <details key={q} className="group border-b border-line py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium marker:hidden [&::-webkit-details-marker]:hidden">
                      {t(q)}
                      <Plus className="size-4 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted">{t(a)}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* From the blog */}
      <section className="pt-16 sm:pt-24">
        <Container>
          <SectionTitle
            eyebrow={t('From the blog')}
            title={t('Farm tips and guides')}
            action={
              <Link to="/blog" className="hidden items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg sm:inline-flex">
                {t('All articles')}
                <ArrowRight className="size-4" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((post, i) => (
              <Reveal key={post.slug} delay={i * 0.05}>
                <PostCard post={post} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
