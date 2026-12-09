import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ChevronRight, MapPin } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import { COUNTIES } from '../../data/counties'
import { useCounty } from '../../lib/county'
import { inputClass } from './ui'

type BranchMap = { default: string; branches: string[]; counties: Record<string, string> }

// The county each branch is in, listed first under that branch.
const HOME_COUNTY: Record<string, string> = { Kenol: "Murang'a", Eldoret: 'Uasin Gishu', Nakuru: 'Nakuru', Narok: 'Narok' }

// First visit: ask where the customer is, by the SeedPro branch nearest them,
// then their county. Prices, and the branch an order goes to, follow that
// choice. It is remembered on the device, so it is asked once.
export function BranchPrompt() {
  const { county, setCounty } = useCounty()
  const { pathname } = useLocation()
  const hidden = pathname.startsWith('/staff') || pathname.startsWith('/order/')
  const open = !county && !hidden

  const [map, setMap] = useState<BranchMap | null>(null)
  const [failed, setFailed] = useState(false)
  const [branch, setBranch] = useState<string | null>(null)
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open || map) return
    fetch('/api/branches', { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? (r.json() as Promise<BranchMap>) : Promise.reject(new Error(String(r.status)))))
      .then(setMap)
      .catch(() => setFailed(true))
  }, [open, map])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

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

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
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
            <div className="bg-forest px-6 pb-5 pt-6 text-white">
              <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/60">
                <MapPin className="size-4" />
                Welcome to SeedPro
              </p>
              <h2 id="branch-prompt-title" className="font-display mt-2 text-[26px] sm:text-[30px]">
                {chosen ? `Which county near ${chosen.name}?` : 'Where are you?'}
              </h2>
              <p className="mt-1.5 text-[14px] text-white/75">
                {chosen
                  ? 'Pick your county so we show the right prices and send your order to the right branch.'
                  : 'Choose the SeedPro branch nearest you. Prices and delivery follow your nearest branch.'}
              </p>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6">
              {failed && !map ? (
                // Branches unavailable: ask for the county directly.
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium">Your county</span>
                  <select className={inputClass} defaultValue="" onChange={(e) => setCounty(e.target.value)}>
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
              ) : !map ? (
                <div className="grid gap-3">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-[72px] animate-pulse rounded-card bg-surface-2" />
                  ))}
                </div>
              ) : chosen ? (
                <>
                  <button type="button" onClick={() => setBranch(null)} className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-fg">
                    <ArrowLeft className="size-4" />
                    All branches
                  </button>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {chosen.counties.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCounty(c)}
                        className="rounded-control border border-line-strong px-3 py-3 text-left text-[14px] font-medium transition-colors hover:border-accent hover:bg-accent-soft"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <ul className="grid gap-3">
                  {groups.map((g) => (
                    <li key={g.name}>
                      <button
                        type="button"
                        onClick={() => setBranch(g.name)}
                        className="group flex w-full items-center gap-4 rounded-card border border-line-strong p-4 text-left transition-colors hover:border-accent hover:bg-accent-soft/60"
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                          <MapPin className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[16px] font-semibold">{g.name} branch</span>
                          <span className="mt-0.5 block truncate text-[13px] text-muted">
                            Serves {g.counties.slice(0, 4).join(', ')}
                            {g.counties.length > 4 ? ` and ${g.counties.length - 4} more` : ''}
                          </span>
                        </span>
                        <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
