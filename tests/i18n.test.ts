import { expect, test } from 'bun:test'
import { Glob } from 'bun'
import { readFileSync } from 'node:fs'

import { guide } from '../src/data/guide'
import { posts } from '../src/data/posts'
import { categories, products } from '../src/data/products'
import { sw } from '../src/i18n/sw'

const root = `${import.meta.dir}/..`
const files = [...new Glob('src/{app,lib}/**/*.{ts,tsx}').scanSync(root)].filter((f) => !f.endsWith('Stats.tsx'))
const literal = String.raw`'((?:[^'\\\n]|\\.)+)'|"((?:[^"\\\n]|\\.)+)"`

/** Every piece of English the site shows through t(). */
function shown(): Set<string> {
  const found = new Set<string>()
  const add = (source: string, pattern: string) => {
    for (const m of source.matchAll(new RegExp(pattern, 'g'))) found.add((m[1] ?? m[2]).replace(/\\(.)/g, '$1'))
  }
  for (const file of files) {
    const source = readFileSync(`${root}/${file}`, 'utf8')
    add(source, String.raw`\bt\(\s*(?:${literal})`)
    // t(one ? 'a' : 'b')
    for (const m of source.matchAll(/\bt\([^()'"]*\?\s*('[^'\n]+')\s*:\s*('[^'\n]+')/g)) add(`${m[1]} ${m[2]}`, literal)
    // Lists of labels, which are translated where they are drawn.
    for (const m of source.matchAll(/^const (?:links|pages|columns|shortLabel|suggestions|orderSteps|faqs|steps|sortOptions)\b[\s\S]*?^[\]}]/gm)) add(m[0], String.raw`(?:(?:label|title|body|q|a|fertilizer|soluble|foliar|livestock|lime|salt): |\[(?='\w)|(?<=suggestions = \[.*))(?:${literal})`)
    if (file.endsWith('pageMeta.ts')) add(source, String.raw`(?:page\(|, )(?:${literal})(?=[,)])`)
    if (file.endsWith('Track.tsx') || file.endsWith('MpesaPay.tsx')) add(source, String.raw`(?:message: |\?\? |\|\| |note: |\? |: |Error\()'([A-Z][^'\n]+[.])'`)
  }
  // What the server says when an order cannot be taken or found.
  for (const file of ['src/worker/app.ts', 'src/worker/supabase.ts']) {
    const source = readFileSync(`${root}/${file}`, 'utf8')
    add(source.replace(/\/\/ The visitor numbers page[\s\S]*?app\.all\('\/api/, '').replace(/type Refused[\s\S]*/, ''), String.raw`error: (?:${literal})`)
  }
  for (const c of categories) [c.label, c.blurb].forEach((s) => found.add(s))
  for (const g of guide) [g.label, ...g.stages.flatMap((s) => [s.title, ...s.picks.map((p) => p.why)])].forEach((s) => found.add(s))
  for (const p of products) {
    if (p.badge) found.add(p.badge)
    if (p.options) found.add(p.options.name)
  }
  for (const p of posts) found.add(p.topic)
  return found
}

const numbers = (value: unknown) => (JSON.stringify(value).match(/\d+(?:[ .,:]\d+)*/g) ?? []).sort()

test('everything the site shows has a Kiswahili translation', () => {
  const missing = [...shown()].filter((text) => !(text in sw.text))
  expect(missing).toEqual([])
})

test('translations keep the same blanks to fill in, and the same numbers', () => {
  for (const [english, swahili] of Object.entries(sw.text)) {
    const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort()
    expect({ english, blanks: blanks(swahili) }).toEqual({ english, blanks: blanks(english) })
    // Opening hours are written the Kiswahili way: 8:00 am is saa 2:00 asubuhi.
    if (!/\d:00/.test(english)) expect({ english, n: numbers(swahili) }).toEqual({ english, n: numbers(english) })
  }
})

test('every product and post is translated with the same rates and pack sizes', () => {
  expect(Object.keys(sw.products).sort()).toEqual(products.map((p) => p.slug).sort())
  for (const p of products) {
    const text = sw.products[p.slug]
    expect({ slug: p.slug, lines: text.details.length }).toEqual({ slug: p.slug, lines: p.details.length })
    for (const key of ['short', 'description', 'details', 'materials'] as const) expect({ slug: p.slug, key, n: numbers(text[key]) }).toEqual({ slug: p.slug, key, n: numbers(p[key]) })
  }
  expect(Object.keys(sw.posts).sort()).toEqual(posts.map((p) => p.slug).sort())
  for (const p of posts) {
    const text = sw.posts[p.slug]
    expect(text.body.map((b) => b.type)).toEqual(p.body.map((b) => b.type))
    p.body.forEach((block, i) => {
      const hours = /\d:00/.test(JSON.stringify(block))
      if (!hours) expect({ slug: p.slug, i, n: numbers(text.body[i]) }).toEqual({ slug: p.slug, i, n: numbers(block) })
      if (block.type === 'products') expect(text.body[i]).toEqual(block)
    })
  }
})
