// Blog posts for /blog. Newest first. To add a post, copy one entry, give it a
// new slug and date, and write its body as blocks:
//   { type: 'p', text }                  a paragraph
//   { type: 'h2', text }                 a sub-heading
//   { type: 'list', items }              a bulleted list
//   { type: 'steps', items }             a numbered list
//   { type: 'note', text }               a highlighted tip
//   { type: 'products', slugs }          product cards from the shop
// Only publish facts SeedPro has confirmed: rates, prices and claims show up
// word for word on the site.

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'note'; text: string }
  | { type: 'products'; slugs: string[] }

export interface Post {
  slug: string
  title: string
  excerpt: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  topic: 'Farm tips' | 'Products' | 'Ordering'
  image: string
  imageAlt: string
  body: Block[]
}

export const posts: Post[] = [
  {
    slug: 'how-to-mix-a-foliar-spray',
    title: 'How to mix a foliar spray: 40 ml in a 20-litre knapsack',
    excerpt: 'Every SeedPro liquid foliar mixes at the same rate. Here is how to measure it, mix it and get the most out of each bottle.',
    date: '2026-12-22',
    topic: 'Farm tips',
    image: '/images/products/vegetative-plus-promo.jpg',
    imageAlt: 'A bottle of SeedPro Vegetative Plus. The label gives the rate of use: 40 ml per 20 litres of water.',
    body: [
      { type: 'p', text: 'All SeedPro liquid foliar fertilizers, from Calmagzinc to Tuber Master, are mixed at one rate: 40 ml of product in 20 litres of water. That is one standard knapsack sprayer.' },
      { type: 'h2', text: 'Mixing, step by step' },
      {
        type: 'steps',
        items: [
          'Rinse the knapsack so no old chemical is left inside.',
          'Fill it halfway with clean water.',
          'Shake the bottle, then measure 40 ml with a measuring cup or syringe.',
          'Pour it into the knapsack and top up to 20 litres.',
          'Close the lid and shake or stir until evenly mixed.',
          'Spray the leaves evenly, top and bottom, until they are wet but not dripping.',
        ],
      },
      { type: 'note', text: 'The rate is 40 ml per 20 litres, or 2 ml per litre if you use a smaller sprayer. Using more does not feed the crop faster and can scorch the leaves.' },
      { type: 'h2', text: 'How far each bottle goes' },
      { type: 'list', items: ['100 ml: 2½ knapsacks', '250 ml: just over 6 knapsacks', '500 ml: 12½ knapsacks', '1 litre: 25 knapsacks'] },
      { type: 'h2', text: 'Good habits' },
      {
        type: 'list',
        items: [
          'Mix only what you will spray that day.',
          'Spray in the cool of the morning or late afternoon, not in strong midday sun or just before rain.',
          'Wear gloves, and wash your hands and the knapsack when you finish.',
          'Store bottles closed, in the shade, and out of reach of children and animals.',
        ],
      },
      { type: 'p', text: 'Not sure when in the season to spray your crop? Call the sales desk on +254 719 332 102 and we will advise you.' },
      { type: 'products', slugs: ['magbozinc', 'calmagzinc', 'maximizer'] },
    ],
  },
  {
    slug: 'our-foliar-range',
    title: 'A quick guide to the SeedPro foliar range',
    excerpt: 'Nine liquid foliars, each for a different job: transplanting, leafy growth, flowering, fruit fill and root crops. Here is which is which.',
    date: '2026-12-18',
    topic: 'Products',
    image: '/images/products/maximizer-promo.jpg',
    imageAlt: 'A bottle of SeedPro Maximizer foliar fertilizer',
    body: [
      { type: 'p', text: 'SeedPro foliars feed the crop through the leaf, which is quick when a plant needs a boost or the soil is holding nutrients back. They all mix at 40 ml in 20 litres of water. What changes is what is inside.' },
      { type: 'h2', text: 'Early growth' },
      { type: 'list', items: ['Starter Plus: for transplanting and early rooting. Suits vegetables, tobacco and flowers.', 'Vegetative Plus: nitrogen with supporting trace elements, for leafy crops and young plants.'] },
      { type: 'products', slugs: ['starter-plus', 'vegetative-plus'] },
      { type: 'h2', text: 'Correcting shortages' },
      { type: 'list', items: ['Calmagzinc: calcium, magnesium and chelated zinc, for vegetables, fruit and coffee.', 'Magbozinc: corrects magnesium, boron and zinc shortage, for tomatoes, citrus and avocado.', 'Sure Calcia: liquid calcium for fruit quality, for tomatoes, capsicum and apples.'] },
      { type: 'products', slugs: ['calmagzinc', 'magbozinc', 'sure-calcia'] },
      { type: 'h2', text: 'Flowering, fruit and harvest' },
      { type: 'list', items: ['Sure K: a high-potassium foliar for fruit set and grain fill.', 'Macro-Pro: balanced nitrogen, phosphorus and potassium.', 'Maximizer: macro and trace elements together, for high-value horticultural crops.', 'Tuber Master: built for potatoes and root crops at the bulking stage.'] },
      { type: 'products', slugs: ['sure-k', 'macro-pro', 'maximizer', 'tuber-master'] },
      { type: 'p', text: 'Not sure which one your crop needs? Call or WhatsApp us on +254 719 332 102 and we will help you choose.' },
    ],
  },
  {
    slug: 'how-ordering-works',
    title: 'Ordering from SeedPro online: how it works',
    excerpt: 'Pick your county, fill your bag and we call to confirm. Prices come from your nearest SeedPro branch, and delivery is one flat fee anywhere in Kenya.',
    date: '2026-12-14',
    topic: 'Ordering',
    image: '/images/siri-planta.jpg',
    imageAlt: 'A 50 kg bag of SeedPro Siri Planta in a prepared field',
    body: [
      { type: 'p', text: 'You can order any SeedPro product on this website, from a 100 ml bottle of foliar to 50 kg bags of planting fertilizer, and have it delivered anywhere in Kenya.' },
      {
        type: 'steps',
        items: [
          'Choose the county you are close to. Prices on the site come from the SeedPro branch that serves it.',
          'Add products to your bag, picking the pack size you need.',
          'At checkout, give your name, phone number and where we should deliver: town and a landmark. Email is optional.',
          'Our sales desk calls you to confirm the order, the drop-off point and the delivery day.',
          'Pay when your order arrives.',
        ],
      },
      { type: 'note', text: 'Delivery is a flat KSh 1,000 per order, countrywide, however much you buy.' },
      { type: 'p', text: 'Prefer to talk to someone? Call +254 719 332 102 or WhatsApp us, Monday to Friday, 8:00 am to 5:00 pm, and we will place the order for you.' },
    ],
  },
]

export const postBySlug = (slug: string | undefined) => posts.find((p) => p.slug === slug)

export const formatPostDate = (iso: string, lang: 'en' | 'sw' = 'en') =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'sw' ? 'sw-KE' : 'en-KE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Nairobi' })
