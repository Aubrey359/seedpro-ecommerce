import { MessageCircle } from 'lucide-react'

import { useT } from '../../i18n'
import { useCounty } from '../../lib/county'
import { cx } from '../lib/cx'
import { countWhatsapp } from '../lib/visits'
import { orderMessage, whatsappLink, type OrderLine } from '../lib/whatsapp'

/** Opens WhatsApp with the order already written out for the sales desk. */
export function WhatsappOrder({ lines, slug, className }: { lines: OrderLine[]; /** The product, when it is a single one; leave out for the bag. */ slug?: string; className?: string }) {
  const t = useT()
  const { county } = useCounty()
  const link = slug ? `${location.origin}/product/${slug}` : undefined
  return (
    <a
      href={whatsappLink(orderMessage(lines, county, t, link))}
      target="_blank"
      rel="noreferrer"
      onClick={() => countWhatsapp(slug ?? 'bag')}
      className={cx('inline-flex h-12 items-center justify-center gap-2 rounded-control border-2 border-accent px-4 text-[15px] font-medium text-accent transition-colors hover:bg-accent hover:text-white', className)}
    >
      <MessageCircle className="size-[18px]" />
      {t('Order on WhatsApp')}
    </a>
  )
}
