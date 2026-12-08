import { motion } from 'motion/react'
import { ArrowRight, Headset, Leaf, MessageCircle, Plus, Sprout, Truck, Wallet } from 'lucide-react'
import { Link } from 'react-router'

import { useProducts } from '../../lib/productsContext'
import { categories as staticCategories, SHIPPING_FEE } from '../../data/products'
import { ProductCard } from '../components/ProductCard'
import { ProductSlider } from '../components/ProductSlider'
import { useMoney } from '../lib/currency'
import { ButtonLink, Container, Reveal, SectionTitle } from '../components/ui'

const ease = [0.22, 1, 0.36, 1] as const

const whatsappUrl =
  'https://wa.me/254719332102?text=Hello%2C%20I%20need%20advice%20on%20the%20right%20fertilizer%20for%20my%20crop%3A'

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
  const money = useMoney()
  const { products, bySlug } = useProducts()
  const categories = staticCategories
  // Several products share a photo; show each photo once so the grid doesn't repeat itself.
  const featured = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].filter(
    (p, i, all) => all.findIndex((q) => q.image === p.image) === i,
  )
  const newArrivals = ['dap-plus', 'suregrow-standard-20-20-20', 'calmagzinc', 'surelick-nyama'].map((s) => bySlug(s)).filter(Boolean) as typeof products
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest text-white">
        <img src="/images/lookbook.jpg" alt="" aria-hidden className="absolute inset-0 -z-10 size-full object-cover object-[70%_50%]" fetchPriority="high" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-forest via-forest/85 to-forest/20" />
        <Container className="py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl">
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[13px] font-medium backdrop-blur">
              <Leaf className="size-3.5 text-accent-soft" />
              Seed Pro Africa Ltd · Kabati, Muranga County
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.1, ease }} className="font-display mt-6 text-balance text-[44px] sm:text-[60px] lg:text-[68px]">
              Premium fertilizers for <span className="text-[#9fe0b4]">healthier, bigger harvests</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25, ease }} className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/80">
              Field-grade blends, water-soluble NPK, foliar feeds and animal supplements, made to enhance crop yields and nourish soil health. Ordered online, delivered countrywide, paid on delivery.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.4, ease }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/shop" size="lg" variant="light" className="w-full sm:w-auto">
                Shop products
                <ArrowRight />
              </ButtonLink>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex h-14 items-center justify-center gap-2 rounded-[16px] border border-white/40 bg-white/5 px-7 text-[16px] font-medium backdrop-blur transition-colors hover:border-white hover:bg-white/10">
                <MessageCircle className="size-4" />
                Ask an agronomist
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
              { icon: Sprout, title: `${products.length}+ products`, body: 'Fertilizers, feeds and supplements' },
              { icon: Truck, title: 'Countrywide delivery', body: `A flat ${money(SHIPPING_FEE)} per order` },
              { icon: Wallet, title: 'Pay on delivery', body: 'We call to confirm every order' },
              { icon: Headset, title: 'Agronomist support', body: 'Advice on +254 719 332 102' },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-center gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-accent-soft text-accent">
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

      {/* Sliding product range */}
      <ProductSlider />

      {/* Delivery promise */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <div className="slant-cut relative overflow-hidden bg-forest px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
              <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
                <div>
                  <p className="flex items-center gap-2 text-[13px] uppercase tracking-[0.16em] text-white/60">
                    <Truck className="size-4" />
                    Countrywide delivery
                  </p>
                  <h2 className="font-display mt-4 text-balance text-[30px] leading-[1.02] sm:text-[40px]">
                    Delivered countrywide for a flat {money(SHIPPING_FEE)}
                  </h2>
                  <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/70">
                    Every order gets a call to confirm the drop-off point, and payment is on delivery.
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <ButtonLink to="/shop" size="lg" variant="light">
                    Shop the range
                    <ArrowRight />
                  </ButtonLink>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-14 items-center justify-center gap-2 rounded-[16px] border border-white/30 px-7 text-[16px] font-medium text-white transition-colors hover:border-white"
                  >
                    <MessageCircle className="size-4" />
                    Ask an agronomist
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* New arrivals */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow="Just landed"
              title="New arrivals"
              action={
                <Link to="/shop" className="hidden items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg sm:inline-flex">
                  View all
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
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
                  <img src={c.image} alt={c.label} className="size-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 rounded-[18px] bg-surface/90 p-4 backdrop-blur">
                    <div>
                      <p className="font-display text-[21px] leading-none">{c.label}</p>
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
          <div className="slant-cut grid items-center gap-10 border border-line bg-surface p-5 shadow-soft sm:p-8 lg:grid-cols-2 lg:gap-16 lg:p-12">
            <Reveal className="image-frame slant-cut aspect-[4/3]">
              <img src="/images/siri-planta.jpg" alt="A 50 kg bag of SeedPro Siri Planta in a freshly prepared field" className="size-full object-cover" loading="lazy" />
            </Reveal>
            <Reveal delay={0.1} className="lg:pr-8">
              <p className="eyebrow">Who we are</p>
              <h2 className="font-display mt-3 text-balance text-[32px] leading-[1.02] sm:text-[42px]">Transforming agriculture with high-quality fertilizers</h2>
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
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-5">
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

      {/* How ordering works */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle eyebrow="From bag to farm" title="How ordering works" />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {orderSteps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.08}>
                <div className="flex h-full flex-col rounded-card border border-line bg-surface p-7 shadow-soft">
                  <span className="grid size-11 place-items-center rounded-full bg-accent text-[15px] font-semibold text-white">{i + 1}</span>
                  <h3 className="mt-5 text-[17px] font-semibold">{step.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{step.body}</p>
                </div>
              </Reveal>
            ))}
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
                <blockquote className="flex h-full flex-col gap-4 rounded-card border border-line bg-surface p-7 shadow-soft">
                  <span aria-hidden className="text-[40px] font-bold leading-none text-accent">“</span>
                  <p className="-mt-4 text-[15px] leading-relaxed text-fg/80">{quote}</p>
                  <footer className="mt-auto">
                    <p className="text-[14px] font-semibold">{name}</p>
                    <p className="text-[13px] text-faint">{role}</p>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow mb-3 flex items-center gap-2">
                <span aria-hidden className="h-0.5 w-6 bg-accent" />
                Good to know
              </p>
              <h2 className="font-display text-balance text-[29px] sm:text-[35px]">Before you order</h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
                The questions we get on the phone every day — delivery, payment and pack sizes.
              </p>
              <ButtonLink to="/about" variant="secondary" className="mt-6">
                Talk to us
              </ButtonLink>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="border-t border-line">
                {faqs.map(({ q, a }) => (
                  <details key={q} className="group border-b border-line py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium marker:hidden [&::-webkit-details-marker]:hidden">
                      {q}
                      <Plus className="size-4 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted">{a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

    </>
  )
}
