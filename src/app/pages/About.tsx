import { useT } from '../../i18n'
import { photoSet } from '../../lib/photos'
import { whatsappLink } from '../lib/whatsapp'
import { BackLink, ButtonLink, Container, Reveal } from '../components/ui'

export function About() {
  const t = useT()
  return (
    <Container className="pt-10 sm:pt-16">
      <BackLink to="/" label={t('Home')} />
      <div className="mt-6 max-w-3xl">
        <p className="text-[14px] text-muted">{t('About us')}</p>
        <h1 className="font-display mt-3 text-balance text-[38px] leading-[1] sm:text-[58px]">{t('Who we are')}</h1>
      </div>

      <Reveal className="image-frame slant-cut mt-12 aspect-[16/9]">
        <img {...photoSet('/images/lookbook.jpg', '(min-width: 1280px) 1216px, calc(100vw - 40px)')} alt={t('Fertilizer granules over dark farm soil')} className="size-full object-cover" />
      </Reveal>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_2fr]">
        <Reveal>
          <p className="font-display text-[26px] leading-[1.1]">{t('At Seed Pro Africa Ltd, we specialize in providing premium fertilizers crafted to enhance crop yields and nourish soil health.')}</p>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-5 text-[17px] leading-relaxed text-muted">
          <p>
            {t('With a commitment to innovation and sustainability, we manufacture products that empower farmers to cultivate healthy, bountiful harvests. Our dedication to quality, reliability, and environmental stewardship drives us to continually exceed expectations, ensuring a greener, more prosperous future for agriculture.')}
          </p>
          <p>
            {t('We provide customized solutions for crops of all kinds, from field grade fertilizers and foliar liquids to water-soluble NPK, animal supplements, propagation materials and soil conditioners.')}
          </p>
          <ButtonLink to="/shop" className="mt-2 self-start">
            {t('Shop our products')}
          </ButtonLink>
        </Reveal>
      </div>

      <div className="mt-20 grid gap-10 border-t border-line pt-10 lg:grid-cols-2">
        <Reveal>
          <p className="text-[14px] text-muted">{t('Our vision')}</p>
          <p className="font-display mt-3 text-[20px] leading-[1.2]">
            {t('To be the leader in sustainable fertilizer solutions, pioneering agricultural innovation to nourish crops, empower farmers, and foster a thriving, resilient food ecosystem.')}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-[14px] text-muted">{t('Our mission')}</p>
          <p className="font-display mt-3 text-[20px] leading-[1.2]">
            {t('To revolutionize agriculture through cutting-edge fertilizer technologies and sustainable practices. We are dedicated to providing African farmers with premium, environmentally responsible fertilizers that optimize yields, promote soil health, and contribute to a more food-secure future.')}
          </p>
        </Reveal>
      </div>

      <div className="mt-20">
        <Reveal>
          <p className="text-[14px] text-muted">{t('Our company values')}</p>
          <h2 className="font-display mt-3 text-[29px] leading-[1.05]">{t('What we stand for')}</h2>
        </Reveal>
        <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Innovation', 'Continuously enhance fertilizer technology to boost productivity, efficiency, and sustainability.'],
            ['Customer satisfaction', 'Deliver exceptional products and support, ensuring farmers achieve success and long-term trust.'],
            ['High yields', 'Help farmers achieve top yields with advanced fertilizers tailored to their needs.'],
            ['Soil health', 'Promote soil fertility and resilience through sustainable fertilizers and strategies.'],
            ['Sustainability', 'Advance eco-friendly practices to preserve natural resources for future generations.'],
          ].map(([title, body], i) => (
            <Reveal key={title} delay={i * 0.06}>
              <div className="rounded-card border border-line bg-surface p-6">
                <dt className="text-[15px] font-medium">{t(title)}</dt>
                <dd className="mt-2 text-[14px] leading-relaxed text-muted">{t(body)}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>

      <div className="mt-20 grid gap-8 border-t border-line pt-10 sm:grid-cols-2">
        <div>
          <p className="text-[14px] text-muted">{t('Contact')}</p>
          <ul className="mt-4 flex flex-col gap-2 text-[15px]">
            <li>+254 719 332 102</li>
            <li>info@seedpro.co.ke</li>
            <li>{t('Mon – Fri: 8:00 am – 5:00 pm')}</li>
            <li>Kabati, Muranga County, Kenya</li>
          </ul>
        </div>
        <div>
          <p className="text-[14px] text-muted">{t('Follow us')}</p>
          <ul className="mt-4 flex flex-col gap-2 text-[15px]">
            <li><a href="https://www.facebook.com/Seedprofessional/" target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-fg">Facebook</a></li>
            <li><a href="https://x.com/Cocopeatkenya" target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-fg">X (Twitter)</a></li>
            <li><a href="https://www.youtube.com/channel/UCON7h_GUjIIqrixB_qexQag" target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-fg">YouTube</a></li>
            <li><a href={whatsappLink(t('Hello, I need to know more about:'))} target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-fg">WhatsApp</a></li>
          </ul>
        </div>
      </div>
    </Container>
  )
}