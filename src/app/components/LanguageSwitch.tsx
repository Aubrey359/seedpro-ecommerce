import { Languages } from 'lucide-react'

import { useLang, type Lang } from '../../i18n'
import { cx } from '../lib/cx'
import { LeafLoader } from './loading'

/** One tap to the other language, named in that language. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, loading, setLang } = useLang()
  const other: Lang = lang === 'sw' ? 'en' : 'sw'
  return (
    <button type="button" lang={other} onClick={() => setLang(other)} className={cx('inline-flex h-9 items-center gap-1.5 whitespace-nowrap font-medium', className)}>
      {loading ? <LeafLoader className="size-4" /> : <Languages className="size-4" aria-hidden />}
      {other === 'sw' ? 'Kiswahili' : 'English'}
    </button>
  )
}
