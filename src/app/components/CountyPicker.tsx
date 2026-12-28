import { ChevronDown, MapPin } from 'lucide-react'

import { branchFor, useBranchMap } from '../../lib/branches'
import { useCounty } from '../../lib/county'
import { useProducts } from '../../lib/productsContext'
import { cx } from '../lib/cx'
import { LeafLoader } from './loading'

/**
 * Where the customer is buying from. Opens the "Where are you close to?"
 * window, which lists the SeedPro branches first, then counties.
 */
export function CountyPicker({
  className,
  label = 'Prices for',
  compact,
  onOpen,
}: {
  className?: string
  label?: string
  compact?: boolean
  /** Called as the location window opens, e.g. to close the mobile menu. */
  onOpen?: () => void
}) {
  const { county, chooseLocation } = useCounty()
  const { refreshing } = useProducts()
  const { map } = useBranchMap(!!county)
  const branch = branchFor(map, county)
  return (
    <span className={cx('inline-flex min-w-0 items-center gap-2 text-[14px]', className)}>
      {refreshing ? <LeafLoader className="size-4 text-accent" label="Updating prices" /> : <MapPin className="size-4 shrink-0 text-accent" aria-hidden />}
      <span className={cx('whitespace-nowrap text-muted max-[420px]:sr-only', compact && 'sr-only')}>{label}</span>
      <button
        type="button"
        onClick={() => {
          onOpen?.()
          chooseLocation()
        }}
        className={cx(
          'inline-flex h-9 min-w-0 items-center gap-1.5 rounded-[10px] border border-line-strong bg-surface pl-2.5 pr-2 font-medium text-fg transition-colors hover:border-fg focus:border-accent focus:outline-none',
          !county && 'text-accent',
        )}
        aria-label={county ? `Your location: ${county}${branch ? `, ${branch} branch` : ''}. Change` : 'Choose your location'}
      >
        <span className="max-w-[8.5rem] truncate max-[360px]:max-w-[6.5rem]">{county ?? 'Choose location'}</span>
        {branch && <span className="hidden whitespace-nowrap text-[13px] font-normal text-muted lg:inline">· {branch}</span>}
        <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
      </button>
    </span>
  )
}
