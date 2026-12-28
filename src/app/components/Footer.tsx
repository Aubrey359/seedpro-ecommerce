import { MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router'

import { useT } from '../../i18n'
import { cx } from '../lib/cx'
import { whatsappLink } from '../lib/whatsapp'
import { Container } from './ui'
import { Logo } from './Nav'

const columns = [
  {
    title: 'Shop',
    links: [
      ['All products', '/shop'],
      ['Field grade fertilizers', '/shop?category=fertilizer'],
      ['Water-soluble NPK', '/shop?category=soluble'],
      ['Foliar liquid fertilizers', '/shop?category=foliar'],
      ['Animal supplements', '/shop?category=livestock'],
      ['Soil conditioners', '/shop?category=lime'],
      ['Salts', '/shop?category=salt'],
    ],
  },
  {
    title: 'Contact',
    links: [
      ['+254 719 332 102', 'tel:+254719332102'],
      ['info@seedpro.co.ke', 'mailto:info@seedpro.co.ke'],
      ['WhatsApp chat', 'whatsapp'],
      ['Kabati, Muranga County', 'https://www.google.com/maps/search/?api=1&query=Seed+Pro+Africa+Kabati+Muranga'],
    ],
  },
  {
    title: 'Seed Pro Africa',
    links: [
      ['About us', '/about'],
      ['Crop and livestock guide', '/guide'],
      ['Track your order', '/track'],
      ['Blog', '/blog'],
    ],
  },
]

const contactButton = 'inline-flex h-12 items-center gap-2 px-5 text-[15px] font-medium transition-colors [&_svg]:size-4'

export function Footer() {
  const t = useT()
  const whatsappUrl = whatsappLink(t('Hello, I need to know more about:'))
  return (
    <footer id="contact" className="mt-16 scroll-mt-24 sm:mt-24 bg-forest text-white">
      <div aria-hidden className="brand-ribbon h-1.5" />
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="max-w-md">
            <h2 className="font-display text-[29px] leading-[1.05]">{t('Get in touch with Seed Pro Africa')}</h2>
            <p className="mt-3 text-[15px] text-white/70">{t('Call +254 719 332 102, email info@seedpro.co.ke, or WhatsApp us. Mon – Fri, 8:00 am to 5:00 pm.')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="tel:+254719332102" className={cx(contactButton, 'slant-btn bg-leaf text-forest hover:bg-white')}>
                <Phone />
                {t('Call the sales desk')}
              </a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className={cx(contactButton, 'rounded-control border border-white/30 text-white hover:border-white')}>
                <MessageCircle />
                {t('WhatsApp us')}
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title} className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/50">{t(col.title)}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map(([label, target]) => {
                    const to = target === 'whatsapp' ? whatsappUrl : target
                    return (
                    <li key={label}>
                      {/^https?:|^tel:|^mailto:|^#/.test(to) ? (
                        <a href={to} className="text-[14px] text-white/75 transition-colors hover:text-white" target={to.startsWith('http') ? '_blank' : undefined} rel={to.startsWith('http') ? 'noreferrer' : undefined}>
                          {t(label)}
                        </a>
                      ) : (
                        <Link to={to} className="text-[14px] text-white/75 transition-colors hover:text-white">
                          {t(label)}
                        </Link>
                      )}
                    </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
          <p className="text-[13px] text-white/50">© {new Date().getFullYear()} Seed Pro Africa Ltd. {t('Premium fertilizers for Kenyan farms.')}</p>
          <Logo className="rounded-[12px] bg-white px-3 py-1.5" imgClassName="h-12" />
        </div>
      </Container>
    </footer>
  )
}
