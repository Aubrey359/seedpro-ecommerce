import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { Container, inputClass } from './ui'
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
      ['WhatsApp chat', 'https://web.whatsapp.com/send?phone=254719332102&text=Hello%2C%20I%20need%20to%20know%20more%20about%3A'],
      ['Kabati, Muranga County', '/about'],
    ],
  },
  {
    title: 'Seed Pro Africa',
    links: [
      ['About us', '/about'],
      ['Our products', '/shop'],
      ['Latest news', '/about'],
      ['Contact us', '/about'],
    ],
  },
]

export function Footer() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setState('sending')
    try {
      const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) })
      setState(response.ok ? 'done' : 'error')
    } catch {
      setState('error')
    }
  }

  return (
    <footer className="mt-24 border-t-2 border-brown bg-brown-soft/40">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="max-w-md">
            <h2 className="font-display text-[36px] leading-[1.05]">Get in touch with Seed Pro Africa</h2>
            <p className="mt-3 text-[15px] text-muted">Call +254 719 332 102, email info@seedpro.co.ke, or WhatsApp us. Mon – Fri, 8:00 am to 5:00 pm. This demo does not save addresses or send email.</p>
            {state === 'done' ? (
              <p className="mt-6 inline-flex h-12 items-center rounded-control bg-surface-2 px-5 text-[15px]">Demo complete. No subscription was saved.</p>
            ) : (
              <form onSubmit={submit} className="mt-6 flex gap-2">
                <label className="sr-only" htmlFor="newsletter">
                  Email
                </label>
                <input id="newsletter" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
                <button type="submit" aria-label="Subscribe" disabled={state === 'sending'} className="slant-btn grid size-12 shrink-0 place-items-center bg-brown text-white transition-colors hover:bg-brown-strong">
                  <ArrowRight className="size-4" />
                </button>
              </form>
            )}
            {state === 'error' && <p className="mt-2 text-[13px] text-accent">Could not submit. Check your email and try again.</p>}
          </div>
          <div className="grid grid-cols-3 gap-6">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-[13px] font-medium">{col.title}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map(([label, to]) => (
                    <li key={label}>
                      {/^https?:|^tel:|^mailto:/.test(to) ? (
                        <a href={to} className="text-[14px] text-muted transition-colors hover:text-fg" target={to.startsWith('http') ? '_blank' : undefined} rel={to.startsWith('http') ? 'noreferrer' : undefined}>
                          {label}
                        </a>
                      ) : (
                        <Link to={to} className="text-[14px] text-muted transition-colors hover:text-fg">
                          {label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="text-[13px] text-faint">© {new Date().getFullYear()} Seed Pro Africa Ltd. Premium fertilizers for Kenyan farms.</p>
          <Logo imgClassName="h-16" />
        </div>
      </Container>
    </footer>
  )
}
