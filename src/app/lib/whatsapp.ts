import type { Translate } from '../../i18n'
import { SHIPPING_FEE } from '../../data/products'
import { formatKes } from './currency'

const NUMBER = '254719332102'
export const whatsappLink = (text: string) => `https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`

export type OrderLine = { name: string; option?: string; quantity: number; price: number }

/** An order ready to send to the sales desk, one product to a line. */
export function orderMessage(lines: OrderLine[], county: string | null, t: Translate, link?: string): string {
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0)
  return [
    t('Hello SeedPro, I would like to order:'),
    '',
    ...lines.map((l) => `• ${l.quantity} × ${l.name}${l.option ? ` (${l.option})` : ''}: ${formatKes(l.price * l.quantity)}`),
    '',
    `${t('Products')}: ${formatKes(total)}`,
    `${t('Delivery')}: ${formatKes(SHIPPING_FEE)}`,
    `${t('Total')}: ${formatKes(total + SHIPPING_FEE)}`,
    ...(county ? [`${t('County')}: ${county}`] : []),
    ...(link ? ['', link] : []),
  ].join('\n')
}
