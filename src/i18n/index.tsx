import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { posts as englishPosts, type Post } from '../data/posts'
import type { Product } from '../data/products'

// English is written in the pages themselves; Kiswahili is looked up by the
// English text in ./sw.ts, which is only downloaded when someone chooses it.
// Text with no translation shows in English. To change a translation, edit
// sw.ts, swProducts.ts or swPosts.ts.

export type Lang = 'en' | 'sw'
export type ProductText = Pick<Product, 'short' | 'description' | 'details' | 'materials'>
export type PostText = Pick<Post, 'title' | 'excerpt' | 'imageAlt' | 'body'>
export type Dictionary = { text: Record<string, string>; products: Record<string, ProductText>; posts: Record<string, PostText> }
export type Translate = (text: string, values?: Record<string, string | number>) => string

const KEY = 'seedpro.lang'

/** Puts values into text: fill('Hello {name}', { name: 'Achieng' }). */
export const fill = (text: string, values?: Record<string, string | number>) => (values ? text.replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all)) : text)

type LangState = { lang: Lang; loading: boolean; dictionary: Dictionary | null; setLang: (lang: Lang) => void; t: Translate }

const LangContext = createContext<LangState>({ lang: 'en', loading: false, dictionary: null, setLang: () => undefined, t: fill })

function saved(): Lang {
  try {
    return localStorage.getItem(KEY) === 'sw' ? 'sw' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setChosen] = useState<Lang>(saved)
  const [dictionary, setDictionary] = useState<Dictionary | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (lang !== 'sw' || dictionary) return
    let live = true
    setLoading(true)
    import('./sw')
      .then((m) => live && setDictionary(m.sw))
      .catch(() => {
        if (!live) return
        // The site was updated while this page was open: load the new version, once.
        if (navigator.onLine && !sessionStorage.getItem(KEY)) {
          sessionStorage.setItem(KEY, 'reloaded')
          location.reload()
          return
        }
        // No connection: stay in English for now; the choice is kept for next time.
        setChosen('en')
      })
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [lang, dictionary])

  const active = lang === 'sw' ? dictionary : null
  useEffect(() => {
    document.documentElement.lang = active ? 'sw' : 'en'
  }, [active])

  const setLang = useCallback((next: Lang) => {
    setChosen(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // private mode: keep it for this visit only
    }
  }, [])
  const t = useCallback<Translate>((text, values) => fill(active?.text[text] ?? text, values), [active])
  const value = useMemo(() => ({ lang, loading, dictionary: active, setLang, t }), [lang, loading, active, setLang, t])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
export const useT = () => useContext(LangContext).t

export const localProduct = (product: Product, dictionary: Dictionary | null): Product => {
  const text = dictionary?.products[product.slug]
  // The English stays searchable: customers know many of these words from the pack.
  return text ? { ...product, ...text, searchText: [product.short, product.description, ...product.details].join(' ') } : product
}

/** The blog posts in the language chosen. */
export function usePosts(): Post[] {
  const { dictionary } = useLang()
  return useMemo(() => (dictionary ? englishPosts.map((post) => ({ ...post, ...dictionary.posts[post.slug] })) : englishPosts), [dictionary])
}
