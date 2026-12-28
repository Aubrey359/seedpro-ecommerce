import { categoryLabel, type Product } from '../data/products'
import type { Post } from '../data/posts'

/** Lower case, accents off, and "17:17:17", "17-17-17" and "17 17 17" all alike. */
export const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d)\s*(ml|kg|g|l)\b/g, '$1 $2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const words = (query: string) => normalise(query).split(' ').filter(Boolean)

/** Where a word starts a word in the text, it counts; "can" must not find "applicant". */
const has = (text: string, word: string) => ` ${text}`.includes(` ${word}`)

/** Products matching every word, best first: name, then summary, then details. */
export function searchProducts(products: Product[], query: string): Product[] {
  const wanted = words(query)
  if (!wanted.length) return products
  return products
    .map((product, order) => {
      const name = normalise(product.name)
      const summary = normalise(`${product.short} ${categoryLabel(product.category)}`)
      const rest = normalise([product.description, ...product.details, ...(product.options?.values.map((v) => v.label) ?? []), product.searchText ?? ''].join(' '))
      let score = name === wanted.join(' ') ? 100 : name.startsWith(wanted.join(' ')) ? 20 : 0
      for (const word of wanted) {
        if (has(name, word)) score += 10
        else if (has(summary, word)) score += 4
        else if (has(rest, word)) score += 1
        else return { product, order, score: -1 }
      }
      return { product, order, score }
    })
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((r) => r.product)
}

export function searchPosts(posts: Post[], query: string): Post[] {
  const wanted = words(query)
  if (!wanted.length) return []
  return posts.filter((post) => {
    const text = normalise(`${post.title} ${post.excerpt}`)
    return wanted.every((word) => has(text, word))
  })
}
