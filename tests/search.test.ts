import { describe, expect, test } from 'bun:test'

import { posts } from '../src/data/posts'
import { products } from '../src/data/products'
import { searchPosts, searchProducts } from '../src/lib/search'

const names = (query: string) => searchProducts(products, query).map((p) => p.name)

describe('product search', () => {
  test('finds a grade however the numbers are separated', () => {
    for (const query of ['17:17:17', '17-17-17', '17 17 17', 'npk 17']) expect(names(query)[0]).toBe('NPK 17:17:17')
  })

  test('ignores case and matches the start of a word', () => {
    expect(names('MACRO')[0]).toBe('Macro-Pro')
    expect(names('calmag')[0]).toBe('Calmagzinc')
  })

  test('puts matches in the name before matches in the description', () => {
    const results = searchProducts(products, 'lime')
    expect(results[0].name.toLowerCase()).toContain('lime')
  })

  test('needs every word to match, and says nothing matched rather than guessing', () => {
    expect(names('macro zebra')).toEqual([])
  })

  test('an empty search is the whole range', () => {
    expect(searchProducts(products, '  ')).toHaveLength(products.length)
  })

  test('every suggestion in the search window finds something', () => {
    for (const query of ['NPK', 'Foliar', 'Calcium', 'Milk replacer', 'Lime', 'Goat']) expect(names(query).length).toBeGreaterThan(0)
  })

  test('finds blog posts too, but none for an empty search', () => {
    expect(searchPosts(posts, 'foliar').length).toBeGreaterThan(0)
    expect(searchPosts(posts, '')).toEqual([])
  })
})
