// SeedPro catalogue. Images live in public/images; swap them and this file to
// change the range. Prices are in whole currency units.

export type Category = 'lawn' | 'garden' | 'liquid' | 'organic' | 'soil'

export const categories: { key: Category; label: string; image: string; blurb: string }[] = [
  { key: 'lawn', label: 'Lawn care', image: '/images/lawn.jpg', blurb: 'Feeds that thicken turf' },
  { key: 'garden', label: 'Plant food', image: '/images/tomato.jpg', blurb: 'For beds, pots and borders' },
  { key: 'liquid', label: 'Liquids', image: '/images/seaweed.jpg', blurb: 'Fast uptake, easy to measure' },
  { key: 'organic', label: 'Organic', image: '/images/compost.jpg', blurb: 'Certified for edible gardens' },
  { key: 'soil', label: 'Soil & compost', image: '/images/soil.jpg', blurb: 'Fix the ground first' },
]

export const categoryLabel = (key: Category) => categories.find((c) => c.key === key)?.label ?? key

export interface Variant {
  label: string
  price: number
}

export interface Product {
  slug: string
  name: string
  /** The starting price: the cheapest pack. Variant prices are what is charged. */
  price: number
  compareAt?: number
  category: Category
  image: string
  badge?: 'New' | 'Bestseller' | 'Low stock'
  short: string
  description: string
  details: string[]
  materials: string
  options?: { name: string; values: Variant[] }
  featured?: boolean
}

export const products: Product[] = [
  {
    slug: 'lawn-renew',
    name: 'Lawn Renew 20-5-10',
    price: 34,
    category: 'lawn',
    image: '/images/lawn.jpg',
    badge: 'Bestseller',
    short: 'Spring granular feed, covers 100 m²',
    description:
      'The feed we send out most often in March. Twenty parts nitrogen gets a tired lawn moving, phosphorus pushes roots down before the summer, and the potassium hardens growth against drought and disease.',
    details: ['Covers 100 m² at 35 g per m²', 'Apply March to May, water in afterwards', 'Feeds steadily for about eight weeks'],
    materials:
      'Apply 35 g per m² with a spreader or by hand, in two passes at right angles so you do not stripe the lawn. Water in within 24 hours. Do not apply to frozen or waterlogged ground, and keep pets off until it has been watered in.',
    options: { name: 'Size', values: [{ label: '2.5 kg', price: 34 }, { label: '5 kg', price: 58 }, { label: '10 kg', price: 104 }] },
    featured: true,
  },
  {
    slug: 'all-season-lawn-feed',
    name: 'All-Season Lawn Feed 15-0-15',
    price: 46,
    category: 'lawn',
    image: '/images/allseason.jpg',
    badge: 'New',
    short: 'Low-nitrogen, autumn through winter',
    description:
      'A low-nitrogen, high-potassium feed built for the back half of the year. It keeps colour in the lawn without pushing soft growth that the first frost will punish.',
    details: ['Covers 140 m² at 30 g per m²', 'Apply September to November', 'No phosphorus, safe near watercourses'],
    materials:
      'Apply 30 g per m² on a dry, calm day and water in lightly. One application carries the lawn through to spring. Avoid mowing for three days either side.',
    options: { name: 'Size', values: [{ label: '5 kg', price: 46 }, { label: '10 kg', price: 78 }, { label: '20 kg', price: 142 }] },
    featured: true,
  },
  {
    slug: 'slow-release-granules',
    name: 'Slow-Release Granules',
    price: 52,
    category: 'lawn',
    image: '/images/granules.jpg',
    short: 'Coated granules, six months of feed',
    description:
      'Resin-coated granules that release a little every time it rains, so the lawn is fed from April to September without you thinking about it again.',
    details: ['Covers 125 m² at 40 g per m²', 'One application lasts about six months', 'Low scorch risk in warm weather'],
    materials:
      'Apply 40 g per m² once in spring. The coating does the rest. Water in if there has been no rain within two days. Store sealed and dry, out of reach of children.',
    options: { name: 'Size', values: [{ label: '5 kg', price: 52 }, { label: '10 kg', price: 92 }] },
  },
  {
    slug: 'tomato-vegetable-feed',
    name: 'Tomato & Vegetable Feed',
    price: 28,
    category: 'garden',
    image: '/images/tomato.jpg',
    badge: 'Bestseller',
    short: 'High-potassium liquid, 1 litre',
    description:
      'A high-potassium concentrate for anything you intend to eat. Start it the week the first flower truss sets and keep going until the last tomatoes come off the vine.',
    details: ['Makes 200 litres at the standard dilution', '2.5-2.5-5 with magnesium and trace elements', 'Suitable for pots, grow bags and beds'],
    materials:
      'Dilute 5 ml per litre of water and apply twice a week once flowering begins. Never apply to dry compost — water first, then feed. Shake before measuring.',
    options: { name: 'Size', values: [{ label: '1 litre', price: 28 }, { label: '2.5 litres', price: 58 }] },
    featured: true,
  },
  {
    slug: 'rose-bloom-feed',
    name: 'Rose & Bloom Feed',
    price: 26,
    category: 'garden',
    image: '/images/rose.jpg',
    short: 'Granular, with magnesium for colour',
    description:
      'Balanced granular feed with extra magnesium, which is what roses quietly run out of. More buds, deeper colour, and fewer of the yellowing leaves that give it away.',
    details: ['Covers 40 m² of border', 'Two feeds a season, March and June', 'Includes magnesium and sulphur'],
    materials:
      'Scatter 70 g per m² around the drip line, avoiding the stems, and work it lightly into the surface. Water in well. Stop feeding at the end of July so growth can harden before winter.',
    options: { name: 'Size', values: [{ label: '1.5 kg', price: 26 }, { label: '4 kg', price: 58 }] },
    featured: true,
  },
  {
    slug: 'citrus-fruit-feed',
    name: 'Citrus & Fruit Feed',
    price: 31,
    category: 'garden',
    image: '/images/citrus.jpg',
    badge: 'New',
    short: 'Acid-loving blend, 2 kg tin',
    description:
      'Formulated for plants that sulk in alkaline soil: citrus, blueberries, camellias and rhododendrons. It feeds and gently acidifies at the same time.',
    details: ['Covers 30 m² or eight large pots', 'Feeds March to August', 'Includes chelated iron'],
    materials:
      'For pots, use 15 g per 10 litres of compost every six weeks. In open ground, scatter 50 g per m² in spring and again in midsummer, then mulch.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 31 }, { label: '2 kg', price: 54 }] },
  },
  {
    slug: 'seaweed-liquid-feast',
    name: 'Seaweed Liquid Feast',
    price: 24,
    category: 'liquid',
    image: '/images/seaweed.jpg',
    badge: 'Bestseller',
    short: 'Cold-pressed kelp, 500 ml',
    description:
      'Cold-pressed Ascophyllum nodosum, nothing else added. Not a heavy feed — a tonic that keeps roots working and helps plants shrug off heat, transplanting and dry spells.',
    details: ['Makes 100 litres at the standard dilution', 'Useful every two weeks through summer', 'Suitable for seedlings and established plants'],
    materials:
      'Dilute 5 ml per litre and water on every fortnight, in the evening so leaves dry before dark. Use as a dip for bare roots before planting out.',
    options: { name: 'Size', values: [{ label: '500 ml', price: 24 }, { label: '1 litre', price: 42 }] },
    featured: true,
  },
  {
    slug: 'liquid-lawn-tonic',
    name: 'Liquid Lawn Tonic',
    price: 29,
    category: 'liquid',
    image: '/images/liquid.jpg',
    short: 'Hose-end bottle, greens in a week',
    description:
      'A fast-acting liquid feed for when the lawn needs to look right by the weekend. Attaches straight to the hose and covers 200 m² in one pass.',
    details: ['Covers up to 200 m²', 'Visible colour within seven days', 'Apply April to September'],
    materials:
      'Clip the bottle to a hose, set the dial to the marked rate and walk at an even pace across the lawn in strips. Water the lawn lightly beforehand so the feed does not sit on dry blades.',
    options: { name: 'Size', values: [{ label: '1 litre', price: 29 }, { label: '2 litres', price: 52 }] },
  },
  {
    slug: 'organic-compost-blend',
    name: 'Organic Compost Blend',
    price: 22,
    category: 'organic',
    image: '/images/compost.jpg',
    short: 'Certified organic, 30 litre sack',
    description:
      'Green waste composted hot for twelve weeks, then screened to 10 mm. It is the cheapest way to put organic matter and slow nitrogen back into a bed that has been worked too hard.',
    details: ['30 litre sack, roughly 18 kg', 'Certified organic for edible crops', 'Screened to 10 mm, no weed seeds'],
    materials:
      'Spread a 5 cm layer over the bed in autumn or early spring and let the worms take it down. For new beds, fork a 10 cm layer into the top 20 cm of soil.',
    options: { name: 'Size', values: [{ label: '30 litres', price: 22 }, { label: '60 litres', price: 38 }] },
    featured: true,
  },
  {
    slug: 'worm-castings',
    name: 'Worm Castings 5 L',
    price: 27,
    category: 'organic',
    image: '/images/castings.jpg',
    badge: 'Low stock',
    short: 'Pure castings, no filler',
    description:
      'Pure vermicompost from a single farm in the valley: fine, dark and alive with the microbial life that makes seed raising easy. Nothing blended in to bulk it out.',
    details: ['5 litre sack, about 4 kg', 'Use at 20 percent in seed mix', 'Certified organic'],
    materials:
      'Mix one part castings to four parts compost for seed raising, or top-dress 2 cm around established plants. A handful in the planting hole is enough for a tomato.',
    options: { name: 'Size', values: [{ label: '5 litres', price: 27 }, { label: '10 litres', price: 48 }] },
  },
  {
    slug: 'clay-buster',
    name: 'Clay-Buster Soil Conditioner',
    price: 38,
    category: 'soil',
    image: '/images/soil.jpg',
    short: 'Granular gypsum, 10 kg',
    description:
      'Granular gypsum that opens up heavy clay without changing the pH. Water stops pooling on the surface and roots stop turning sideways at the first hard layer.',
    details: ['Covers 50 m² at 200 g per m²', 'Does not raise or lower pH', 'Safe for established plants'],
    materials:
      'Scatter 200 g per m² in autumn and let the winter rain carry it down. It takes a season to work. Repeat annually for three years on badly compacted ground.',
    options: { name: 'Size', values: [{ label: '5 kg', price: 38 }, { label: '10 kg', price: 68 }] },
  },
]

export const bySlug = (slug: string) => products.find((p) => p.slug === slug)
export const featured = products.filter((p) => p.featured)
export const newArrivals = products.slice(0, 4)

/** The price of one pack, falling back to the starting price when no pack matches. */
export const priceFor = (product: Product, label?: string) =>
  product.options?.values.find((v) => v.label === label)?.price ?? product.price

/** True when the packs are not all the same price, so cards can say "from". */
export const hasPriceRange = (product: Product) =>
  !!product.options && new Set(product.options.values.map((v) => v.price)).size > 1

export const FREE_SHIPPING_AT = 75
