import { useEffect } from 'react'
import { useLocation } from 'react-router'

import { usePosts, useT } from '../../i18n'
import { HOME, pageMeta } from '../../lib/pageMeta'
import { useProducts } from '../../lib/productsContext'

/** Keeps the browser tab's title and description in step with the page. */
export function PageTitle() {
  const { pathname } = useLocation()
  const { products } = useProducts()
  const posts = usePosts()
  const t = useT()
  useEffect(() => {
    const meta = pageMeta(pathname, { products, posts, t }) ?? HOME
    document.title = meta.title
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (description) description.content = meta.description ?? HOME.description ?? ''
  }, [pathname, products, posts, t])
  return null
}
