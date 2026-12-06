import { motion } from 'motion/react'
import { ArrowRight, Leaf, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router'

import { useProducts } from '../../lib/productsContext'
import { categories as staticCategories } from '../../data/products'
import { ProductCard } from '../components/ProductCard'
import { Scroll3D } from '../components/Scroll3D'
import { useMoney } from '../lib/currency'
import { ButtonLink, Container, Reveal, SectionTitle } from '../components/ui'

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  const money = useMoney()
  const { products, bySlug } = useProducts()
  const categories = staticCategories
  const featured = products.filter((p) => p.featured)
  const newArrivals = ['dap-plus', 'suregrow-standard-20-20-20', 'calmagzinc', 'surelick-nyama'].map((s) => bySlug(s)).filter(Boolean) as typeof products
  return (
    <>
      {/* Hero */}
      <section className="pt-10 sm:pt-16">
        <Container>
          <div className="grid items-end gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div className="pb-4">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease }}
                className="slant-tag inline-flex items-center gap-2 bg-accent-soft px-3.5 py-1 text-[13px] font-medium text-accent"
              >
                <span aria-hidden className="size-1.5 -skew-x-12 bg-accent" />
Welcome to Seed Pro Africa Ltd
              </motion.p>
              <h1 className="font-display mt-4 text-[56px] leading-[0.98] sm:text-[80px] lg:text-[96px]">
                {[{ text: 'Enhancing your' }, { text: 'farming image' }].map((line, i) => (
                  <span key={line.text} className="block overflow-hidden pb-[0.18em] -mb-[0.18em]">
                    <motion.span className="block" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 1.2, delay: 0.1 + i * 0.16, ease }}>
                      {line.text}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.65, ease }} className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">
At Seed Pro Africa Ltd, we specialize in providing premium fertilizers crafted to enhance crop yields and nourish soil health. With a commitment to innovation and sustainability, we manufacture products that empower farmers to cultivate healthy, bountiful harvests.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.8, ease }} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/shop" size="lg" className="w-full sm:w-auto">
                  Shop products
                  <ArrowRight />
                </ButtonLink>
                <ButtonLink to="/about" size="lg" variant="secondary" className="w-full sm:w-auto">
                  Discover more
                </ButtonLink>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 0.25, ease }}
              className="relative"
            >
              <div aria-hidden className="stripe-field absolute -inset-x-4 -bottom-4 top-8 -skew-y-2 bg-accent-soft" />
              <div className="image-frame slant-cut relative aspect-[4/3] lg:aspect-[5/4]">
                <img src="/images/hero.jpg" alt="Fertilizer sacks at the edge of a maize field in late afternoon light" className="size-full object-cover" fetchPriority="high" />
              </div>
              <Link
                to="/product/dap-plus"
                className="absolute bottom-4 left-4 flex items-center gap-3 rounded-[16px] bg-surface/90 py-2 pl-2 pr-4 text-[13px] shadow-soft backdrop-blur transition-colors hover:bg-surface"
              >
                <span className="image-frame size-10 rounded-[12px]">
                  <img src="/images/crop-fertilizer.jpg" alt="" className="size-full object-cover" />
                </span>
                <span>
                  <span className="block font-medium">DAP Plus</span>
                  <span className="text-muted">{money(products[0].price)}</span>
                </span>
                <ArrowRight className="size-4 text-muted" />
              </Link>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 3D scroll showcase */}
      <Scroll3D />

      {/* New arrivals */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow="Across the range"
              title="Lines we keep in stock"
              action={
                <Link to="/shop" className="hidden items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg sm:inline-flex">
                  View all
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {newArrivals.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} priority={i < 2} />
            ))}
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
            {categories.map((c, i) => (
              <Reveal key={c.key} delay={i * 0.08}>
                <Link to={`/shop?category=${c.key}`} className="group image-frame slant-cut relative block aspect-[4/5]">
                  <img src={c.image} alt={c.label} className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 rounded-[18px] bg-surface/90 p-4 backdrop-blur">
                    <div>
                      <p className="font-display text-[26px] leading-none">{c.label}</p>
                      <p className="mt-1.5 text-[13px] text-muted">{c.blurb}</p>
                    </div>
                    <span className="slant-tag grid size-9 shrink-0 place-items-center bg-accent text-white transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Editorial */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <div className="slant-cut grid items-center gap-10 bg-brown-soft/70 p-5 sm:p-8 lg:grid-cols-2 lg:gap-16 lg:p-12">
            <Reveal className="image-frame slant-cut aspect-[4/3]">
              <img src="/images/lookbook.jpg" alt="A handful of fertilizer granules held over dark farm soil" className="size-full object-cover" loading="lazy" />
            </Reveal>
            <Reveal delay={0.1} className="lg:pr-8">
              <p className="text-[14px] text-muted">Who we are</p>
              <h2 className="font-display mt-3 text-balance text-[40px] leading-[1.02] sm:text-[52px]">Transforming agriculture with high-quality fertilizers</h2>
              <p className="mt-5 text-pretty text-[16px] leading-relaxed text-muted">
                Our dedication to quality, reliability and environmental stewardship drives us to continually exceed expectations, ensuring a greener, more prosperous future for agriculture. Our mission is to revolutionize agriculture through cutting-edge fertilizer technologies and sustainable practices.
              </p>
              <ButtonLink to="/about" variant="secondary" className="mt-8">
                Learn more about us
              </ButtonLink>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Bestsellers */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle eyebrow="Loved for a reason" title="What farmers reorder" />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
            {featured.slice(0, 6).map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <ButtonLink to="/shop" variant="secondary" size="lg">
              Shop everything
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle eyebrow="What they're talking about us" title="Our testimonials" />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { quote: 'Using SeedPro fertilizers has been a game-changer for my farm. My maize yields have doubled in just one season, and the crops are healthier than ever. I highly recommend SeedPro to any farmer looking to maximize productivity.', name: 'John Mwangi', role: 'Maize Farmer' },
              { quote: 'As an advocate for sustainable farming, I was thrilled to discover SeedPro\'s eco-friendly fertilizers. They not only improved my soil health but also aligned perfectly with my mission to farm responsibly. Thank you, SeedPro!', name: 'Grace Atieno', role: 'Organic Farmer' },
              { quote: 'SeedPro fertilizers offer incredible value for money. I\'ve seen significant improvements in crop quality and yield without breaking the bank. It\'s the best investment I\'ve made for my farm.', name: 'Lucy Chebet', role: 'Wheat Farmer' },
            ].map(({ quote, name, role }, i) => (
              <Reveal key={name} delay={i * 0.08}>
                <blockquote className="flex h-full flex-col gap-4 rounded-card border border-line bg-surface p-6">
                  <p className="text-[15px] leading-relaxed text-muted">“{quote}”</p>
                  <footer className="mt-auto">
                    <p className="text-[14px] font-medium">{name}</p>
                    <p className="text-[13px] text-faint">{role}</p>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Promises */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <ul className="grid gap-4 border-y border-line py-10 sm:grid-cols-3">
            {[
              { icon: Leaf, title: 'Boosts yield', body: 'Proven to increase crop output by up to 50%.' },
              { icon: ShieldCheck, title: 'Eco-friendly solutions', body: 'Promoting sustainable farming practices.' },
              { icon: Truck, title: 'Expert support', body: 'Agronomy experts ready to assist you.' },
            ].map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <li className="flex items-start gap-4">
                  <span className="slant-tag grid size-11 shrink-0 place-items-center bg-accent-soft text-accent">
                    <Icon className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-medium">{title}</p>
                    <p className="mt-0.5 text-[14px] text-muted">{body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
    </>
  )
}
