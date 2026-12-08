import { MapPin } from 'lucide-react'

import { COUNTIES } from '../../data/counties'
import { useCounty } from '../../lib/county'
import { cx } from '../lib/cx'

/** Which county the customer is buying for. Prices follow the branch that serves it. */
export function CountyPicker({ className, label = 'Prices for', compact }: { className?: string; label?: string; compact?: boolean }) {
  const { county, setCounty } = useCounty()
  return (
    <label className={cx('inline-flex items-center gap-2 text-[14px]', className)}>
      <MapPin className="size-4 shrink-0 text-accent" aria-hidden />
      <span className={cx('whitespace-nowrap text-muted', compact && 'sr-only')}>{label}</span>
      <select
        value={county ?? ''}
        onChange={(e) => setCounty(e.target.value)}
        className={cx(
          'h-9 min-w-0 cursor-pointer rounded-[10px] border border-line-strong bg-surface pl-2.5 pr-7 text-[14px] font-medium text-fg transition-colors hover:border-fg focus:border-accent focus:outline-none',
          !county && 'text-accent',
        )}
        aria-label="Your county"
      >
        <option value="" disabled>
          Choose your county
        </option>
        {COUNTIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </label>
  )
}
