// Makes the pictures shown when a product link is shared on WhatsApp or
// Facebook: public/images/share/<slug>.jpg, 1200 x 630, photo and name.
//
// Run after adding a product or changing its photo or name (needs Playwright):
//   bun scripts/share-images.mjs [slug ...]
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

import { categoryLabel, products } from '../src/data/products.ts'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright')
const pub = join(import.meta.dirname, '../public')
const only = process.argv.slice(2)
const data = (file, type) => `data:${type};base64,${readFileSync(join(pub, file)).toString('base64')}`
const font = data('../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'font/woff2')
const logo = data('images/seedpro-logo.svg', 'image/svg+xml')
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

mkdirSync(join(pub, 'images/share'), { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
for (const p of products) {
  if (only.length && !only.includes(p.slug)) continue
  if (!existsSync(join(pub, p.image))) throw new Error(`${p.slug}: no photo at ${p.image}`)
  const photo = data(p.image, 'image/jpeg')
  await page.setContent(`<style>
    @font-face { font-family: Inter; src: url(${font}); font-weight: 100 900 }
    * { box-sizing: border-box; margin: 0 }
    body { width: 1200px; height: 630px; display: grid; grid-template-columns: 520px 1fr; background: #fff; color: #17201a; font-family: Inter }
    .photo { position: relative; overflow: hidden; background: #f1ede6 }
    .photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain }
    .photo .back { object-fit: cover; filter: blur(26px); transform: scale(1.2); opacity: .75 }
    .text { padding: 56px 60px 64px; display: flex; flex-direction: column }
    .text img { width: 210px }
    h1 { margin-top: auto; font-size: ${p.name.length > 22 ? 58 : 72}px; line-height: 1.04; letter-spacing: -.035em; font-weight: 750; text-wrap: balance }
    p { margin-top: 18px; font-size: 31px; line-height: 1.3; color: #4f5a52 }
    .type { margin-top: 34px; align-self: start; background: #055d2b; color: #fff; padding: 11px 22px; border-radius: 10px; font-size: 25px; font-weight: 600 }
    .ribbon { position: absolute; inset: auto 0 0; height: 12px; background: linear-gradient(90deg, #4e1319 0 50%, #055d2b 50% 82%, #49b84f 82%) }
  </style>
  <div class="photo"><img class="back" src="${photo}"><img src="${photo}"></div>
  <div class="text"><img src="${logo}"><h1>${escape(p.name)}</h1><p>${escape(p.short)}</p><span class="type">${escape(categoryLabel(p.category))}</span></div>
  <div class="ribbon"></div>`)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode()))
  })
  await page.screenshot({ path: join(pub, 'images/share', `${p.slug}.jpg`), type: 'jpeg', quality: 82 })
}
await browser.close()
