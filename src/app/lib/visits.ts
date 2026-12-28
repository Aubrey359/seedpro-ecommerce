import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Tells the server a page was opened or a button used, so the owner can see how
// busy the site is (/stats). Nothing identifies the visitor: the only thing kept
// on the device is the date of the last visit, to count each visitor once a day.
const KEY = 'seedpro.visited'

function firstToday(): boolean {
  try {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' })
    if (localStorage.getItem(KEY) === today) return false
    localStorage.setItem(KEY, today)
    return true
  } catch {
    return false
  }
}

function send(body: { kind: 'view' | 'bag' | 'whatsapp'; key: string; first?: boolean }) {
  if (navigator.webdriver && !new URLSearchParams(location.search).has('count')) return // automated tests
  // keepalive: still sent when the customer is leaving for WhatsApp.
  void fetch('/api/visit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => undefined)
}

export const countBag = (slug: string) => send({ kind: 'bag', key: slug })
/** A product's slug, or "bag" for the whole bag. */
export const countWhatsapp = (key: string) => send({ kind: 'whatsapp', key })

let last = ''
export function useCountViews() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = pathname.replace(/\/+$/, '').replace(/^\/order\/.*/, '/order') || '/'
    if (page === last || page === '/stats') return
    last = page
    send({ kind: 'view', key: page, first: firstToday() })
  }, [pathname])
}
