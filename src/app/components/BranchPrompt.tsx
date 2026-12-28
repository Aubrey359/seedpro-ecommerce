import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ChevronRight, MapPin, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import { COUNTIES } from '../../data/counties'
import { useT } from '../../i18n'
import { branchFor, useBranchMap } from '../../lib/branches'
import { useCounty } from '../../lib/county'
import { useBooted } from '../lib/boot'
import { cx } from '../lib/cx'
import { useScrollLock } from '../lib/scrollLock'
import { LanguageSwitch } from './LanguageSwitch'
import { LeafLoader, Skeleton } from './loading'
import { inputClass } from './ui'

// The county each branch is in, listed first under that branch.
const HOME_COUNTY: Record<string, string> = {
  Kenol: "Murang'a",
  Eldoret: 'Uasin Gishu',
  Nakuru: 'Nakuru',
  Narok: 'Narok',
}

// First visit: ask which SeedPro branch the customer is close to, then their
// county. Prices, and the branch an order goes to, follow that choice. It is
// remembered on the device; the location picker opens this again to change it.
export function BranchPrompt() {
  const t = useT()
  const { county, setCounty, choosing, chooseLocation } = useCounty()
  const { pathname } = useLocation()
  const hidden = pathname.startsWith('/order/')
  const booted = useBooted() // wait for the opening screen to lift
  const open = (!county || choosing) && !hidden && booted
  // A first-time visitor must choose; someone changing location can close it.
  const closable = !!county

  const { map, failed } = useBranchMap(open)
  const [branch, setBranch] = useState<string | null>(null)
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) setBranch(null) // always start from the list of branches
  }, [open])

  useEffect(() => {
    if (!open || !closable) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && chooseLocation(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closable, chooseLocation])

  useScrollLock(open)

  useEffect(() => {
    if (open) dialog.current?.querySelector<HTMLElement>('button, select')?.focus()
  }, [open, map, branch, failed])

  // Every county belongs to exactly one branch; unassigned ones to the usual website branch.
  const groups = useMemo(() => {
    if (!map) return []
    return map.branches.map((name) => ({
      name,
      counties: COUNTIES.filter((c) => (map.counties[c] ?? map.default) === name).sort(
        (a, b) => Number(b === HOME_COUNTY[name]) - Number(a === HOME_COUNTY[name]) || (b === 'Nairobi' ? 1 : 0) - (a === 'Nairobi' ? 1 : 0),
      ),
    }))
  }, [map])

  const chosen = groups.find((g) => g.name === branch)
  const current = branchFor(map, county)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => closable && e.target === e.currentTarget && chooseLocation(false)}
        >
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="branch-prompt-title"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[90vh] w-full min-w-0 max-w-xl flex-col overflow-hidden rounded-dialog bg-surface shadow-drawer"
          >
            <div className="relative bg-forest px-6 pb-5 pt-6 text-white">
              {closable && (
                <button
                  type="button"
                  onClick={() => chooseLocation(false)}
                  aria-label={t('Close')}
                  className="absolute right-3 top-3 grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-5" />
                </button>
              )}
              {!closable && <LanguageSwitch className="absolute right-4 top-3 rounded-control border border-white/35 px-3 text-[13px] hover:border-white" />}
              <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/60 max-[380px]:tracking-normal">
                <MapPin className="size-4" />
                {closable ? t('Change your location') : t('Welcome to SeedPro')}
              </p>
              <h2 id="branch-prompt-title" className="font-display mt-2 pr-8 text-[26px] sm:text-[30px]">
                {chosen ? t('Which county near {branch}?', { branch: chosen.name }) : t('Where are you close to?')}
              </h2>
              <p className="mt-1.5 text-[14px] text-white/75">
                {chosen
                  ? t('Pick your county so we show the right prices and send your order to the right branch.')
                  : t('Choose the SeedPro branch closest to you. Prices and delivery follow your nearest branch.')}
              </p>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6">
              {failed && !map ? (
                // Branches unavailable: ask for the county directly.
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium">{t('Your county')}</span>
                  <select className={inputClass} defaultValue="" onChange={(e) => setCounty(e.target.value)}>
                    <option value="" disabled>
                      {t('Choose your county')}
                    </option>
                    {COUNTIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              ) : !map ? (
                <div className="grid gap-3">
                  <p className="flex items-center gap-2 text-[14px] text-muted" role="status">
                    <LeafLoader className="size-5 text-accent" />
                    {t('Finding our branches…')}
                  </p>
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-[78px] rounded-card" />
                  ))}
                </div>
              ) : chosen ? (
                <>
                  <button type="button" onClick={() => setBranch(null)} className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-fg">
                    <ArrowLeft className="size-4" />
                    {t('All branches')}
                  </button>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {chosen.counties.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCounty(c)}
                        className={cx(
                          'rounded-control border px-3 py-3 text-left text-[14px] font-medium transition-colors hover:border-accent hover:bg-accent-soft',
                          c === county ? 'border-accent bg-accent-soft' : 'border-line-strong',
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{t('SeedPro branches')}</p>
                  <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
                    {groups.map((g) => (
                      <li key={g.name}>
                        <button
                          type="button"
                          onClick={() => setBranch(g.name)}
                          className={cx(
                            'group flex w-full items-center gap-4 rounded-card border p-4 text-left transition-colors hover:border-accent hover:bg-accent-soft/60',
                            g.name === current ? 'border-accent bg-accent-soft/60' : 'border-line-strong',
                          )}
                        >
                          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                            <MapPin className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[16px] font-semibold">
                              {t('Close to {branch}', { branch: g.name })}
                              {g.name === map?.default && <span className="ml-2 text-[12px] font-medium text-muted">{t('Main branch')}</span>}
                              {g.name === current && <span className="ml-2 text-[12px] font-medium text-accent">· {t('Your branch')}</span>}
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-muted">
                              {t(g.counties.length > 4 ? 'Serves {counties} and {count} more' : 'Serves {counties}', { counties: g.counties.slice(0, 4).join(', '), count: g.counties.length - 4 })}
                            </span>
                          </span>
                          <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
