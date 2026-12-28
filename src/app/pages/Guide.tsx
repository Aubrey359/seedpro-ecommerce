import { MessageCircle, Phone } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'

import { guide } from '../../data/guide'
import { useT } from '../../i18n'
import { useProducts } from '../../lib/productsContext'
import { GuidePicker } from '../components/GuidePicker'
import { ProductCardSkeletons } from '../components/loading'
import { ProductCard } from '../components/ProductCard'
import { BackLink, Container } from '../components/ui'
import { whatsappLink } from '../lib/whatsapp'

export function Guide() {
  const t = useT()
  const [params] = useSearchParams()
  const { bySlug, loading } = useProducts()
  const entry = guide.find((g) => g.key === params.get('for'))
  const results = useRef<HTMLElement>(null)

  // On a phone the answer is below the choices, so bring it into view.
  useEffect(() => {
    if (entry) results.current?.scrollIntoView({ block: 'start' })
  }, [entry])

  return (
    <Container className="pt-10 sm:pt-14">
      <BackLink to="/" label={t('Home')} />
      <h1 className="font-display mt-4 text-balance text-[35px] leading-[1.02] sm:text-[50px]">{t('What are you growing or keeping?')}</h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted">{t('Choose one and we will show the SeedPro products made for it, stage by stage.')}</p>
      <GuidePicker chosen={entry?.key} className="mt-9" />

      {entry && (
        <section ref={results} aria-labelledby="guide-for" className="scroll-mt-24 pt-14">
          <h2 id="guide-for" className="font-display text-[29px] sm:text-[38px]">
            {t(entry.label)}
          </h2>
          {entry.stages.map((stage) => (
            <div key={stage.title} className="mt-8 border-t border-line pt-6">
              <h3 className="text-[19px] font-semibold">{t(stage.title)}</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
                {loading ? (
                  <ProductCardSkeletons count={stage.picks.length} />
                ) : (
                  stage.picks.map((pick, i) => {
                    const product = bySlug(pick.slug)
                    return product && <ProductCard key={pick.slug} product={{ ...product, short: t(pick.why) }} index={i} />
                  })
                )}
              </div>
            </div>
          ))}
          <div className="mt-12 rounded-card bg-forest p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
            <div>
              <p className="font-display text-[22px]">{t('Not sure how much to use?')}</p>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/75">{t('This guide is a starting point. Your soil, the season and the animal all matter, so ask us before a big order. A soil test helps.')}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-0 sm:shrink-0">
              <a href="tel:+254719332102" className="inline-flex h-12 items-center gap-2 rounded-control bg-leaf px-5 text-[15px] font-semibold text-forest transition-colors hover:bg-white">
                <Phone className="size-4" />
                {t('Call us')}
              </a>
              <a
                href={whatsappLink(t('Hello SeedPro, I need advice on: {topic}', { topic: t(entry.label) }))}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-control border border-white/35 px-5 text-[15px] font-semibold transition-colors hover:border-white"
              >
                <MessageCircle className="size-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </section>
      )}
    </Container>
  )
}
