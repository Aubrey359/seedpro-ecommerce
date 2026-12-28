import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link } from 'react-router'

import { useT } from '../../i18n'
import { cx } from '../lib/cx'
import { LeafLoader } from './loading'

type Variant = 'primary' | 'secondary' | 'ghost' | 'light' | 'outline-light'
type Size = 'md' | 'lg' | 'sm'

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,color,transform,border-color] duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0'
const variants: Record<Variant, string> = {
  primary: 'slant-btn bg-accent text-white hover:bg-accent-strong',
  secondary: 'border-2 border-accent bg-transparent text-accent hover:bg-accent hover:text-white',
  ghost: 'text-muted hover:text-fg',
  // For dark bands and photos.
  light: 'slant-btn bg-leaf text-forest font-semibold hover:bg-white',
  'outline-light': 'border border-white/40 bg-white/5 text-white backdrop-blur hover:border-white hover:bg-white/10',
}
// Heights pair with inputs: sm 40, md 48, lg 56.
const sizes: Record<Size, string> = {
  sm: 'h-10 rounded-[12px] px-4 text-[14px]',
  md: 'h-12 rounded-control px-6 text-[15px]',
  lg: 'h-14 rounded-[16px] px-7 text-[16px]',
}

type Props = { variant?: Variant; size?: Size; className?: string; children: ReactNode; loading?: boolean }

export function Button({ variant = 'primary', size = 'md', className, children, loading, ...rest }: Props & ComponentPropsWithoutRef<'button'>) {
  const t = useT()
  return (
    <button type="button" className={cx(base, variants[variant], sizes[size], className)} {...rest} disabled={loading || rest.disabled} aria-busy={loading || undefined}>
      {loading && <LeafLoader className="size-5!" label={t('Working')} />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', size = 'md', className, children, to, ...rest }: Props & { to: string } & Omit<ComponentPropsWithoutRef<typeof Link>, 'to'>) {
  return (
    <Link to={to} className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </Link>
  )
}

export const inputClass =
  'h-12 w-full min-w-0 rounded-control border border-line-strong bg-surface px-4 text-[15px] text-fg placeholder:text-faint transition-colors focus:border-accent focus:outline-none'

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('mx-auto w-full max-w-[1280px] px-5 sm:px-8', className)}>{children}</div>
}

// A plain link rather than history.back(): arriving on a shared link should
// still lead somewhere sensible, never off the site.
export function BackLink({ to = '/', label, className }: { to?: string; label?: string; className?: string }) {
  const t = useT()
  return (
    <Link to={to} className={cx('inline-flex h-9 items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg', className)}>
      <ArrowLeft className="size-4" />
      {label ?? t('Home')}
    </Link>
  )
}

export function Reveal({ children, delay = 0, className, y = 20 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function SectionTitle({ eyebrow, title, action, className }: { eyebrow?: string; title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('flex items-end justify-between gap-6', className)}>
      <div>
        {eyebrow && (
          <p className="eyebrow mb-3 flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-6 bg-maroon" />
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-balance text-[29px] sm:text-[35px]">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Stepper({ value, onChange, min = 1, className }: { value: number; onChange: (v: number) => void; min?: number; className?: string }) {
  const t = useT()
  return (
    <div className={cx('grid h-12 grid-cols-[48px_1fr_48px] items-center rounded-control border border-line-strong text-[15px]', className)}>
      <button type="button" aria-label={t('Decrease')} onClick={() => onChange(Math.max(min, value - 1))} className="h-full rounded-l-control text-muted transition-colors hover:text-fg">
        −
      </button>
      <span className="text-center tabular-nums">{value}</span>
      <button type="button" aria-label={t('Increase')} onClick={() => onChange(value + 1)} className="h-full rounded-r-control text-muted transition-colors hover:text-fg">
        +
      </button>
    </div>
  )
}
