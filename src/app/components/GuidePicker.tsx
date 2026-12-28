import { Link } from 'react-router'

import { guide, type GuideEntry } from '../../data/guide'
import { useT } from '../../i18n'
import { cx } from '../lib/cx'
import { Photo } from './loading'

// Small two-colour drawings, one per crop.
const drawings: Record<string, React.ReactNode> = {
  maize: (
    <>
      <path fill="#e9b52b" d="M24 5c6 0 9 8 9 17s-4 17-9 17-9-8-9-17S18 5 24 5Z" />
      <path stroke="#b98412" strokeWidth="1.4" fill="none" d="M16 14h16M15 20h18M15 26h18M17 32h14M20 7v30M24 5v34M28 7v30" />
      <path fill="#055d2b" d="M24 45C12 43 8 33 9 20c7 4 13 12 15 25Z" />
      <path fill="#49b84f" d="M24 45c12-2 16-12 15-25-7 4-13 12-15 25Z" />
    </>
  ),
  potatoes: (
    <>
      <path fill="#b9824a" d="M9 25c1-9 9-14 18-12s15 9 12 17-12 12-20 9S8 32 9 25Z" />
      <path fill="#8f5f31" d="M17 21c2-1 3 1 2 2s-3 0-2-2Zm11-1c2 0 2 2 1 2s-2-1-1-2Zm-6 11c2-1 3 1 2 2s-3 0-2-2Zm11-2c2 0 2 2 1 2s-2-1-1-2Z" />
    </>
  ),
  tomatoes: (
    <>
      <path fill="#c9302c" d="M24 14c12-3 18 4 17 13S33 42 24 42 8 36 7 27s5-16 17-13Z" />
      <path fill="#055d2b" d="M24 17c-4 5-9 4-12 2 4 0 6-2 7-4-3 0-5-1-7-3 5 0 8 0 11 2l1-9 3 1-2 8c3-2 6-2 10-2-2 2-4 3-6 3 1 2 3 4 6 4-4 2-8 2-11-2Z" />
    </>
  ),
  coffee: (
    <>
      <path fill="#4e1319" d="M20 8c8 1 12 9 10 18s-9 15-16 13S5 28 8 19 14 7 20 8Z" />
      <path stroke="#f7f6f2" strokeWidth="2.4" fill="none" strokeLinecap="round" d="M21 11c-1 9-10 10-9 25" />
      <path fill="#055d2b" d="M27 13c3-8 9-9 15-8-1 7-6 11-13 11Z" />
      <path fill="#49b84f" d="M31 20c5-3 10-1 13 3-4 4-9 4-13 1Z" />
    </>
  ),
  vegetables: (
    <>
      <path fill="#055d2b" d="M24 6c5-2 9 1 10 5 6 1 9 6 7 11 3 5 1 11-5 13-2 5-8 7-12 5-4 2-10 0-12-5-6-2-8-8-5-13-2-5 1-10 7-11 1-4 5-7 10-5Z" />
      <path fill="#49b84f" d="M24 13c7-1 12 5 12 11s-5 11-12 11-12-5-12-11 5-12 12-11Z" />
      <path stroke="#e2f0e4" strokeWidth="1.8" fill="none" strokeLinecap="round" d="M24 35V17M24 25l-7-5M24 25l7-5M24 31l-6-4M24 31l6-4" />
    </>
  ),
  fruit: (
    <>
      <path fill="#1f5b2a" d="M24 5c6 0 7 7 9 12s6 8 6 14c0 8-7 13-15 13S9 39 9 31c0-6 4-9 6-14s3-12 9-12Z" />
      <path fill="#d9e59a" d="M24 11c4 0 5 5 6 9s5 6 5 11c0 6-5 9-11 9s-11-3-11-9c0-5 4-7 5-11s2-9 6-9Z" />
      <circle cx="24" cy="30" r="6.5" fill="#8f5f31" />
    </>
  ),
  soil: (
    <>
      <path fill="#6b4a33" d="M5 30c10-5 28-5 38 0v9c0 2-1 4-4 4H9c-3 0-4-2-4-4Z" />
      <path fill="#4e3423" d="M12 36c2-1 3 1 2 2s-3 0-2-2Zm10-2c2-1 3 1 2 2s-3 0-2-2Zm11 3c2-1 3 1 2 2s-3 0-2-2Z" />
      <path stroke="#055d2b" strokeWidth="2.6" strokeLinecap="round" d="M24 28V15" />
      <path fill="#055d2b" d="M24 19c0-8 6-12 14-12 0 8-6 12-14 12Z" />
      <path fill="#49b84f" d="M24 23c0-6-5-10-12-10 0 7 5 10 12 10Z" />
    </>
  ),
}

function Tile({ entry, active }: { entry: GuideEntry; active: boolean }) {
  const t = useT()
  return (
    <Link
      to={`/guide?for=${entry.key}`}
      preventScrollReset
      aria-current={active ? 'true' : undefined}
      className={cx(
        'flex h-full items-center gap-3 rounded-[14px] border p-2.5 pr-3 max-[389px]:gap-2 max-[389px]:p-2 transition-colors',
        active ? 'border-accent bg-accent text-white' : 'border-line bg-surface hover:border-accent',
      )}
    >
      <span className="image-frame relative grid size-12 shrink-0 place-items-center rounded-[10px] max-[389px]:size-10">
        {entry.image ? (
          <Photo src={entry.image} alt="" sizes="48px" />
        ) : (
          <svg viewBox="0 0 48 48" aria-hidden className="size-10 max-[389px]:size-8">
            {drawings[entry.key]}
          </svg>
        )}
      </span>
      <span className="min-w-0 text-[14.5px] font-semibold leading-tight max-[389px]:text-[13.5px]">{t(entry.label)}</span>
    </Link>
  )
}

export function GuidePicker({ chosen, className }: { chosen?: string; className?: string }) {
  const t = useT()
  return (
    <div className={cx('grid gap-8', className)}>
      {(['crop', 'animal'] as const).map((kind) => (
        <div key={kind}>
          <p className="text-[14px] font-medium text-muted">{kind === 'crop' ? t('I am growing') : t('I am keeping')}</p>
          <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {guide
              .filter((entry) => entry.kind === kind)
              .map((entry) => (
                <li key={entry.key} className="min-w-0">
                  <Tile entry={entry} active={entry.key === chosen} />
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
