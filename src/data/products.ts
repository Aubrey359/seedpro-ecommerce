// SeedPro catalogue. Images live in public/images; swap them and this file to
// change the range. Every price is in Kenyan shillings (KES), whole shillings,
// taken from the current SeedPro price list.

export type Category = 'fertilizer' | 'soluble' | 'foliar' | 'livestock' | 'lime' | 'salt'

export const categories: { key: Category; label: string; image: string; blurb: string }[] = [
  { key: 'fertilizer', label: 'Field grade fertilizers', image: '/images/crop-fertilizer.jpg', blurb: 'CAN, Urea, DAP and Siri blends' },
  { key: 'soluble', label: 'Water-soluble NPK', image: '/images/soluble.jpg', blurb: 'EC and crystallised soluble NPK' },
  { key: 'foliar', label: 'Foliar liquid fertilizers', image: '/images/products/macro-pro.jpg', blurb: 'Liquid feeds, 100 ml to 1 litre' },
  { key: 'livestock', label: 'Animal supplements', image: '/images/nyama.jpg', blurb: 'Licks, minerals and milk replacer' },
  { key: 'lime', label: 'Soil conditioners', image: '/images/siri-planta.jpg', blurb: 'Lime, gypsum and soil enhancers' },
  { key: 'salt', label: 'Salts', image: '/images/stock-kick.jpg', blurb: 'Common salt, coarse and fine' },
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
  /** Real photos for the product page; one tagged with a pack is shown when that pack is chosen. */
  gallery?: Photo[]
}

export interface Photo {
  src: string
  label: string
  /** The pack this photo shows, e.g. "100 ml". */
  option?: string
}

export const products: Product[] = [
  // Crop fertilizers
  {
    slug: 'dap-plus',
    name: 'DAP Plus',
    price: 1550,
    category: 'fertilizer',
    image: '/images/dap-plus.jpg',
    badge: 'Bestseller',
    short: 'Planting fertilizer, 10 to 50 kg',
    description:
      'A phosphate planting fertilizer for maize, potatoes and vegetables, blended to put roots down fast in the first three weeks after germination. Bands beside the seed rather than on it, so the seedling gets the phosphorus without the burn.',
    details: ['Packed in 10 kg, 25 kg and 50 kg sacks', 'Apply at planting, in a band beside the seed', 'Suits maize, potatoes, brassicas and tomatoes'],
    materials:
      'Place the rate your soil test calls for in a band 5 cm to the side of the seed and slightly below it, then cover. Never mix the granules directly with the seed. Store on a pallet, sealed and dry.',
    options: { name: 'Size', values: [{ label: '10 kg', price: 1550 }, { label: '25 kg', price: 3500 }, { label: '50 kg', price: 6700 }] },
    featured: true,
  },
  {
    slug: 'npk-17-17-17',
    name: 'NPK 17:17:17',
    price: 2825,
    category: 'fertilizer',
    image: '/images/products/npk-17-17-17.jpg',
    badge: 'Bestseller',
    short: 'Balanced NPK, 25 and 50 kg',
    description:
      'The balanced three-way blend for crops that need everything at once. Equal parts nitrogen, phosphorus and potassium make it the safe starting point when a soil test is not in hand.',
    details: ['Packed in 25 kg and 50 kg sacks', 'Balanced N, P and K', 'For planting and early vegetative growth'],
    materials:
      'Broadcast or band 150 to 250 kg per hectare at planting, or follow the rate on your soil test. Work lightly into the topsoil and water in if the ground is dry.',
    options: { name: 'Size', values: [{ label: '25 kg', price: 2825 }, { label: '50 kg', price: 5350 }] },
    featured: true,
  },
  {
    slug: 'npk-22-6-13',
    name: 'NPK 22:6:13',
    price: 2550,
    category: 'fertilizer',
    image: '/images/products/npk-22-6-13.jpg',
    short: 'Vegetative blend, 25 and 50 kg',
    description:
      'A nitrogen-forward blend for the stretch when a crop is building leaf and stem: cereals before tillering, leafy vegetables, and young coffee and tea. Less phosphorus than a planting blend, more of the nitrogen the plant is hungry for.',
    details: ['Packed in 25 kg and 50 kg sacks', 'High nitrogen for leaf and stem', 'Best as a first top-dressing'],
    materials:
      'Apply 100 to 200 kg per hectare as the first top-dressing, banded or broadcast between the rows. Keep granules off wet leaves and water in after application.',
    options: { name: 'Size', values: [{ label: '25 kg', price: 2550 }, { label: '50 kg', price: 4800 }] },
  },
  {
    slug: 'npk-26-6-6',
    name: 'NPK 26:6:6',
    price: 4700,
    category: 'fertilizer',
    image: '/images/micro-nutrients.jpg',
    short: 'High-nitrogen top dressing, 50 kg',
    description:
      'The strongest nitrogen blend on the list, for pasture, maize and cereals that are growing hard and starting to pale. Fast, and easy to overdo, so measure it rather than guessing.',
    details: ['50 kg sack', 'Highest nitrogen blend in the range', 'For established, actively growing crops'],
    materials:
      'Apply 100 to 150 kg per hectare, split across two passes if the rate is high. Do not apply to waterlogged ground or within a week of heavy rain, and keep it off the leaves.',
    options: { name: 'Size', values: [{ label: '50 kg', price: 4700 }] },
  },
  {
    slug: 'siri-planta',
    name: 'Siri Planta',
    price: 5300,
    category: 'fertilizer',
    image: '/images/siri-planta-2.jpg',
    short: 'Horticultural planting blend, 50 kg',
    description:
      'A planting blend built for horticultural crops: tomatoes, onions, capsicum and French beans. It gives the transplant a strong start in the nursery bed and through the first month in the field.',
    details: ['50 kg sack', 'For horticultural planting and transplanting', 'Improves establishment in the nursery'],
    materials:
      'Mix into the nursery medium at 1 kg per wheelbarrow of soil, or band 200 kg per hectare at transplanting. Water the seedlings in well after planting out.',
    options: { name: 'Size', values: [{ label: '50 kg', price: 5300 }] },
  },
  {
    slug: 'siri-top',
    name: 'Siri Top',
    price: 1080,
    category: 'fertilizer',
    image: '/images/crop-fertilizer.jpg',
    short: 'Top-dressing fertilizer, 10 to 50 kg',
    description:
      'A top-dressing blend for the weeks after establishment, when the crop has its roots down and wants nitrogen to keep going. Sold in 10 kg for small plots as well as the 50 kg sack.',
    details: ['Packed in 10 kg, 25 kg and 50 kg', 'For cereals, vegetables and fodder crops', 'Apply to dry ground, then water in'],
    materials:
      'Broadcast evenly between the rows at 100 to 150 kg per hectare and water in. One split at tillering, a second at stem elongation on a heavy crop.',
    options: { name: 'Size', values: [{ label: '10 kg', price: 1080 }, { label: '25 kg', price: 2450 }, { label: '50 kg', price: 4700 }] },
  },
  {
    slug: 'siri-tunda',
    name: 'Siri Tunda',
    price: 1080,
    category: 'fertilizer',
    image: '/images/products/siri-tunda.jpg',
    badge: 'Bestseller',
    short: 'Fruiting and grain-fill blend',
    description:
      'A potassium-rich blend for the second half of the season: flowering, fruit set and grain fill. It is the fertilizer that turns a healthy plant into a full one, in tomatoes, bananas and cereals alike.',
    details: ['Packed in 10 kg, 25 kg and 50 kg', 'High potassium for fruit and grain', 'Apply at flowering and again at fruit set'],
    materials:
      'Band 100 to 200 kg per hectare at flowering and repeat at fruit set. Keep it 10 cm from the stem on young plants and water in afterwards.',
    options: { name: 'Size', values: [{ label: '10 kg', price: 1080 }, { label: '25 kg', price: 2750 }, { label: '50 kg', price: 5300 }] },
    featured: true,
  },
  {
    slug: 'calci-topper',
    name: 'Calci-Topper',
    price: 4500,
    category: 'fertilizer',
    image: '/images/products/calci-topper.jpg',
    short: 'Calcium top-dressing, 50 kg',
    description:
      'A calcium top-dressing for soils that have gone sour and crops that show it: blossom-end rot in tomatoes, hollow heart in brassicas, weak stems in cereals. It feeds the plant and lifts the pH a little at the same time.',
    details: ['50 kg sack', 'Calcium with a gentle liming effect', 'For tomatoes, brassicas and cereals'],
    materials:
      'Broadcast 200 to 300 kg per hectare before planting or between rows early in the season, then water in. Do not mix with phosphate fertilizers in the same pass.',
    options: { name: 'Size', values: [{ label: '50 kg', price: 4500 }] },
  },

  // Water-soluble powders
  {
    slug: 'suregrow-standard-20-20-20',
    name: 'Suregrow Standard 20:20:20',
    price: 150,
    category: 'soluble',
    image: '/images/water-soluble.jpg',
    badge: 'Bestseller',
    short: 'All-round soluble powder',
    description:
      'The all-round water-soluble powder: equal parts N, P and K that dissolve clear for drip lines, knapsacks and fertigation. The one to keep on the shelf for crops you have not tested.',
    details: ['250 g, 500 g and 1 kg packs', 'Fully soluble, no residue in drip lines', 'For fertigation and foliar spraying'],
    materials:
      'Dissolve 2 to 3 g per litre of water for foliar work, or 1 kg per 1 000 litres through the drip. Stir until clear before spraying and use the same day.',
    options: { name: 'Size', values: [{ label: '250 g', price: 150 }, { label: '500 g', price: 230 }, { label: '1 kg', price: 450 }] },
    featured: true,
  },
  {
    slug: 'suregrow-high-nitrogen',
    name: 'Suregrow High Nitrogen',
    price: 150,
    category: 'soluble',
    image: '/images/high-nitrogen.jpg',
    short: 'Soluble N for leafy growth',
    description:
      'A nitrogen-heavy soluble powder for the leaf-building stage, or to pull a pale crop back on its feet. Dissolves clean, so it goes through a knapsack or a drip line without blocking emitters.',
    details: ['250 g, 500 g and 1 kg packs', 'For vegetative growth and recovery', 'Dissolves clear for fertigation'],
    materials:
      'Apply 2 to 3 g per litre as a foliar spray every 10 to 14 days, or 1 kg per 1 000 litres through drip. Spray early morning or late evening, never in full sun.',
    options: { name: 'Size', values: [{ label: '250 g', price: 150 }, { label: '500 g', price: 230 }, { label: '1 kg', price: 450 }] },
  },
  {
    slug: 'suregrow-high-calcium',
    name: 'Suregrow High Calcium',
    price: 150,
    category: 'soluble',
    image: '/images/high-calcium.jpg',
    short: 'Soluble calcium for firm fruit',
    description:
      'For crops that lose fruit to calcium: tomatoes with black bottoms, capsicum with soft ends, apples that bitter-pit in store. Calcium moves slowly in the plant, so little and often beats one big dose.',
    details: ['250 g, 500 g and 1 kg packs', 'Fights blossom-end rot and poor storage', 'Spray from flowering onwards'],
    materials:
      'Spray 2 g per litre every 10 days from first flower until the fruit is set, wetting the undersides of the leaves. Do not tank-mix with phosphate or sulphate products.',
    options: { name: 'Size', values: [{ label: '250 g', price: 150 }, { label: '500 g', price: 230 }, { label: '1 kg', price: 450 }] },
  },
  {
    slug: 'suregrow-high-potassium',
    name: 'Suregrow High Potassium',
    price: 150,
    category: 'soluble',
    image: '/images/high-potassium.jpg',
    short: 'Soluble K for fruit and grain',
    description:
      'A potassium powder for the finishing stage, when sugar, size and shelf life are being decided. Use it once the crop has set and keep going until the last pick.',
    details: ['250 g, 500 g and 1 kg packs', 'For fruit fill, sugar and shelf life', 'Suits tomatoes, bananas and grapes'],
    materials:
      'Spray 2 to 3 g per litre every 10 to 14 days from fruit set, or fertigate at 1 kg per 1 000 litres. Stop two weeks before harvest on leafy crops.',
    options: { name: 'Size', values: [{ label: '250 g', price: 150 }, { label: '500 g', price: 230 }, { label: '1 kg', price: 450 }] },
  },
  {
    slug: 'suregrow-high-phosphorus',
    name: 'Suregrow High Phosphorus',
    price: 150,
    category: 'soluble',
    image: '/images/high-phosphorus.jpg',
    short: 'Soluble P for roots and flowers',
    description:
      'A phosphorus-forward powder for rooting, transplant recovery and flower initiation. The pack to reach for when a crop sits still after planting out.',
    details: ['250 g, 500 g and 1 kg packs', 'For root development and flowering', 'Useful after transplanting'],
    materials:
      'Water in at 2 g per litre immediately after transplanting, or spray the foliage every 10 days through flowering. Do not mix with calcium products.',
    options: { name: 'Size', values: [{ label: '250 g', price: 150 }, { label: '500 g', price: 230 }, { label: '1 kg', price: 450 }] },
  },

  // Foliar liquids
  {
    slug: 'calmagzinc',
    name: 'Calmagzinc',
    price: 130,
    category: 'foliar',
    image: '/images/products/calmagzinc.jpg',
    badge: 'Bestseller',
    short: 'Calcium, magnesium and zinc',
    description:
      'One liquid for the three deficiencies that look alike in the field: pale young leaves, yellowing between the veins, and fruit that rots at the tip. A litre covers a hectare of knapsack work.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'Calcium, magnesium and chelated zinc', 'For vegetables, fruit and coffee'],
    materials:
      'Dilute 3 ml per litre and spray the foliage every 14 days through active growth. Use a clean knapsack and do not tank-mix with alkaline products.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 130 }, { label: '250 ml', price: 225 }, { label: '500 ml', price: 430 }, { label: '1 litre', price: 830 }] },
    featured: true,
  },
  {
    slug: 'macro-pro',
    name: 'Macro-Pro',
    price: 130,
    category: 'foliar',
    image: '/images/products/macro-pro.jpg',
    short: 'Balanced macro foliar feed',
    description:
      'A balanced macro feed for a crop that needs a general lift rather than a specific correction. The everyday foliar for horticulture, applied between soil feeds.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'Balanced nitrogen, phosphorus and potassium', 'Safe on young transplants'],
    materials:
      'Mix 5 ml per litre of water and spray to run-off every two weeks. Apply in the evening so the leaves dry before dark, and water the soil first if it is dry.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 130 }, { label: '250 ml', price: 225 }, { label: '500 ml', price: 430 }, { label: '1 litre', price: 830 }] },
  },
  {
    slug: 'magbozinc',
    name: 'Magbozinc',
    price: 175,
    category: 'foliar',
    image: '/images/products/magbozinc.jpg',
    short: 'Magnesium, boron and zinc',
    description:
      'Magnesium with boron and zinc, for the mid-season slump: leaves yellowing between the veins, flowers dropping, and fruit setting poorly. Common on sandy soils and after heavy leaching rain.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'Corrects magnesium, boron and zinc shortage', 'For tomatoes, citrus and avocado'],
    materials:
      'Dilute 4 ml per litre and spray every 14 days from flowering. Spray in the evening; boron is easy to overdo, so do not exceed the stated rate.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 175 }, { label: '250 ml', price: 350 }, { label: '500 ml', price: 570 }, { label: '1 litre', price: 1100 }] },
  },
  {
    slug: 'maximizer',
    name: 'Maximizer',
    price: 240,
    category: 'foliar',
    image: '/images/products/maximizer.jpg',
    short: 'Broad-spectrum foliar boost',
    description:
      'The strongest foliar on the list: macro elements with a full trace package, for high-value crops under drip and heavy picking. Costs more per litre and is dosed lighter than the rest of the range.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'Macro and trace elements together', 'For high-value horticultural crops'],
    materials:
      'Dilute 2.5 ml per litre and spray every 10 to 14 days during flowering and fruit fill. Keep out of direct sun and do not apply within a week of harvest.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 240 }, { label: '250 ml', price: 450 }, { label: '500 ml', price: 850 }, { label: '1 litre', price: 1700 }] },
  },
  {
    slug: 'starter-plus',
    name: 'Starter Plus',
    price: 130,
    category: 'foliar',
    image: '/images/products/starter-plus.jpg',
    short: 'Phosphorus starter for transplants',
    description:
      'A phosphorus-led starter feed for the week a seedling goes into the field. It shortens the stall after transplanting and gets new roots out into the bed.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'For transplanting and early rooting', 'Suits vegetables, tobacco and flowers'],
    materials:
      'Dip bare roots before planting, or spray 4 ml per litre over the foliage within a day of transplanting. Repeat once a week later if the crop is still pale.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 130 }, { label: '250 ml', price: 225 }, { label: '500 ml', price: 430 }, { label: '1 litre', price: 830 }] },
  },
  {
    slug: 'sure-k',
    name: 'Sure K',
    price: 130,
    category: 'foliar',
    image: '/images/products/sure-k.jpg',
    short: 'Liquid potassium for fruit fill',
    description:
      'Liquid potassium for the weeks when fruit is sizing and grain is filling. It keeps the plant working when the soil cannot supply potassium fast enough, and improves how the crop stores.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'High-potassium foliar', 'Apply at fruit set and grain fill'],
    materials:
      'Spray 4 ml per litre every 10 days from fruit set until two weeks before harvest. Do not mix with calcium sprays in the same tank.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 130 }, { label: '250 ml', price: 225 }, { label: '500 ml', price: 430 }, { label: '1 litre', price: 830 }] },
  },
  {
    slug: 'vegetative-plus',
    name: 'Vegetative Plus',
    price: 130,
    category: 'foliar',
    image: '/images/products/vegetative-plus.jpg',
    short: 'Nitrogen foliar for leaf growth',
    description:
      'A nitrogen foliar for the leaf-building weeks, when a crop is working through its vegetative stage and wants a quick top-up between soil feeds.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'Nitrogen with supporting trace elements', 'For leafy crops and young plants'],
    materials:
      'Dilute 5 ml per litre and spray every 10 to 14 days through vegetative growth. Stop once the crop starts flowering so the energy goes into fruit.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 130 }, { label: '250 ml', price: 225 }, { label: '500 ml', price: 430 }, { label: '1 litre', price: 830 }] },
  },
  {
    slug: 'tuber-master',
    name: 'Tuber Master',
    price: 1750,
    category: 'foliar',
    image: '/images/products/tuber-master.jpg',
    short: 'Potato and root-crop foliar, 1 litre',
    description:
      'A foliar built for potatoes and root crops, aimed at the bulking stage when the tuber is doing the work. One litre is enough for a hectare of spraying.',
    details: ['1 litre bottle', 'For potatoes, carrots and beetroot', 'Apply at tuber initiation and bulking'],
    materials:
      'Spray 5 ml per litre at tuber initiation and again three weeks later, wetting the full canopy. Do not apply to water-stressed crops; irrigate first.',
    options: { name: 'Size', values: [{ label: '1 litre', price: 1750 }] },
    featured: true,
  },
  {
    slug: 'sure-calcia',
    name: 'Sure Calcia',
    price: 150,
    category: 'foliar',
    image: '/images/products/sure-calcia.jpg',
    short: 'Liquid calcium for firm fruit',
    description:
      'Liquid calcium in a form the leaf can take up, for crops that keep losing fruit to calcium shortage despite lime in the soil. Sprayed on the fruit, not just the leaf.',
    details: ['100 ml, 250 ml, 500 ml and 1 litre', 'Liquid calcium for fruit quality', 'For tomatoes, capsicum and apples'],
    materials:
      'Spray 3 ml per litre from the first flower, repeating every 10 days, and direct the spray at the fruit clusters. Do not tank-mix with phosphate or sulphate products.',
    options: { name: 'Size', values: [{ label: '100 ml', price: 150 }, { label: '250 ml', price: 300 }, { label: '500 ml', price: 450 }, { label: '1 litre', price: 750 }] },
  },

  // Livestock, dairy and feed additives
  {
    slug: 'maziwa-sachet',
    name: 'Maziwa Milk Replacer (Sachet)',
    price: 140,
    category: 'livestock',
    image: '/images/maziwa.jpg',
    short: 'Calf milk replacer, sealed sachet',
    description:
      'Maziwa milk replacer in sealed sachets, so a small herd can open one pack at a time and keep the rest dry. Mixed warm, it carries a calf through the weaning period without pulling milk out of the tank.',
    details: ['1 kg and 2 kg sealed sachets', 'For calves from one week old', 'Mixes with clean warm water'],
    materials:
      'Mix to the rate on the sachet with water at body temperature and feed twice a day. Introduce it over three days alongside milk, and wash the buckets after every feed.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 140 }, { label: '2 kg', price: 275 }] },
    featured: true,
  },
  {
    slug: 'maziwa-bucket',
    name: 'Maziwa Milk Replacer (Bucket)',
    price: 220,
    category: 'livestock',
    image: '/images/maziwa.jpg',
    short: 'Milk replacer, 2 to 20 kg bucket',
    description:
      'The same Maziwa replacer in a resealable bucket for dairy units rearing more than a few calves. The lid keeps moisture out between feeds and the bucket stacks on the shelf.',
    details: ['2 kg, 6 kg, 12 kg and 20 kg buckets', 'Resealable, moisture-proof pack', 'For dairy and beef calves'],
    materials:
      'Mix to the rate on the bucket with warm water and feed twice daily. Keep the lid closed, store off the floor, and use the opened bucket within eight weeks.',
    options: { name: 'Size', values: [{ label: '2 kg', price: 220 }, { label: '6 kg', price: 420 }, { label: '12 kg', price: 800 }, { label: '20 kg', price: 1530 }] },
  },
  {
    slug: 'surelick-nyama',
    name: 'Surelick Nyama',
    price: 95,
    category: 'livestock',
    image: '/images/nyama.jpg',
    badge: 'Bestseller',
    short: 'Beef cattle mineral lick',
    description:
      'The mineral lick for cattle being finished for beef. It keeps steers eating dry-season grass, and it is the pack most often loaded onto a lorry heading up-country.',
    details: ['Packed 1 kg to 50 kg', 'For steers, heifers and dry cows', 'Free-choice, with clean water alongside'],
    materials:
      'Offer free-choice in a covered trough or lick block holder and top up twice a week. Never let animals take it without water; salt poisoning comes from a dry trough, not the lick.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 95 }, { label: '2 kg', price: 170 }, { label: '5 kg', price: 300 }, { label: '10 kg', price: 500 }, { label: '20 kg', price: 800 }, { label: '50 kg', price: 1930 }] },
    featured: true,
  },
  {
    slug: 'surelick-joto',
    name: 'Surelick Joto',
    price: 170,
    category: 'livestock',
    image: '/images/joto.jpg',
    short: 'Mineral lick for hot weather',
    description:
      'A lick for hot, humid months, when cattle sweat out sodium and potassium faster than they take them in and go off their feed in the middle of the day.',
    details: ['1 kg and 2 kg packs', 'For hot, humid conditions', 'Replaces sodium lost to sweating'],
    materials:
      'Offer free-choice in the shade and refresh the water trough daily. In extreme heat, split the offering into two smaller troughs so shy animals get to it.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 170 }, { label: '2 kg', price: 270 }] },
  },
  {
    slug: 'surelick-dry',
    name: 'Surelick Dry',
    price: 150,
    category: 'livestock',
    image: '/images/dry.jpg',
    short: 'Dry-season survival lick',
    description:
      'For the long dry spell, when grazing is stalky and low in minerals and animals start losing condition. Keeps rumen function going until the rains come.',
    details: ['1 kg and 2 kg packs', 'For dry-season grazing', 'Supports condition through the dry spell'],
    materials:
      'Offer free-choice and keep water within reach at all times. Do not restrict the lick to stretch a bag; animals regulate their own intake when water is available.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 150 }, { label: '2 kg', price: 250 }] },
  },
  {
    slug: 'surelick-ndama',
    name: 'Surelick Ndama',
    price: 150,
    category: 'livestock',
    image: '/images/ndama.jpg',
    short: 'Calf mineral lick',
    description:
      'A gentler mineral lick for calves, from the first weeks through weaning. Built for the animals that cannot take a strong adult lick without scouring.',
    details: ['1 kg and 2 kg packs', 'For calves and weaners', 'Milder mineral concentration'],
    materials:
      'Offer a small amount in a clean calf trough from two weeks old, alongside hay and water. Refuse to let calves lick the adult trough, where the concentration is too high.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 150 }, { label: '2 kg', price: 250 }] },
  },
  {
    slug: 'surelick-mbuzi',
    name: 'Surelick Mbuzi',
    price: 150,
    category: 'livestock',
    image: '/images/mbuzi.jpg',
    short: 'Goat and sheep mineral lick',
    description:
      'A mineral lick for goats and sheep, balanced for smaller stock that browse rather than graze. Useful through pregnancy and the first weeks of lactation.',
    details: ['1 kg and 2 kg packs', 'For goats and sheep', 'Suits browsing and zero-grazing systems'],
    materials:
      'Hang a lick block at head height in the pen or offer loose mineral in a wooden trough. Keep fresh water available and remove a block that has been soiled.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 150 }, { label: '2 kg', price: 250 }] },
  },
  {
    slug: 'piggy-pro',
    name: 'Piggy Pro',
    price: 150,
    category: 'livestock',
    image: '/images/piggy.jpg',
    short: 'Pig and sow mineral premix',
    description:
      'A mineral premix for pigs, formulated for the sow in gestation and the weaner coming off milk. Mixed through the ration rather than fed loose.',
    details: ['1 kg pack', 'For sows, weaners and growers', 'Mix through the feed ration'],
    materials:
      'Mix 2 kg per tonne of finished feed, building up through the mixer so it is distributed evenly. Store sealed; the pack is enough for half a tonne at the lower rate.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 150 }] },
  },
  {
    slug: 'mdcp',
    name: 'MDCP',
    price: 95,
    category: 'livestock',
    image: '/images/stock-kick.jpg',
    short: 'Feed-grade phosphorus and calcium',
    description:
      'Mono-dicalcium phosphate for building calcium and phosphorus into dairy, poultry and pig rations. Sold in small packs for mixing on the farm, not only by the sack.',
    details: ['250 g, 500 g and 1 kg packs', 'Feed-grade calcium and phosphorus', 'For custom-mixed rations'],
    materials:
      'Add 1 to 2 percent of the finished ration, weighed rather than scooped by eye, and mix thoroughly. Keep dry and sealed; damp MDCP sets into lumps.',
    options: { name: 'Size', values: [{ label: '250 g', price: 95 }, { label: '500 g', price: 130 }, { label: '1 kg', price: 190 }] },
  },
  {
    slug: 'epsom-salt',
    name: 'Epsom Salt',
    price: 70,
    category: 'livestock',
    image: '/images/stock-kick.jpg',
    short: 'Magnesium sulphate, 100 g to 1 kg',
    description:
      'Magnesium sulphate for the animal that goes down after calving, and for mixing magnesium into a ration where grazing is short of it. The small packs suit a single animal.',
    details: ['100 g, 250 g, 500 g and 1 kg packs', 'Feed and veterinary grade', 'For hypomagnesaemia and ration mixing'],
    materials:
      'Dissolve in water for drenching at the rate your vet advises, or mix into the ration. Do not drench an animal that cannot swallow, and keep the pack sealed.',
    options: { name: 'Size', values: [{ label: '100 g', price: 70 }, { label: '250 g', price: 115 }, { label: '500 g', price: 140 }, { label: '1 kg', price: 190 }] },
  },
  {
    slug: 'kaolin',
    name: 'Kaolin',
    price: 80,
    category: 'livestock',
    image: '/images/stock-kick.jpg',
    short: 'Fine clay, 100 g to 1 kg',
    description:
      'Fine white kaolin clay, used to settle a scouring animal and as an inert carrier when mixing small quantities of minerals. Also used as a spray carrier in horticulture.',
    details: ['100 g, 250 g, 500 g and 1 kg packs', 'Fine, screened white clay', 'For gut settling and as a carrier'],
    materials:
      'Mix into a drench or feed at the rate your vet advises. As a carrier, blend it with the active ingredient until the colour is even before adding to the batch.',
    options: { name: 'Size', values: [{ label: '100 g', price: 80 }, { label: '250 g', price: 115 }, { label: '500 g', price: 150 }, { label: '1 kg', price: 200 }] },
  },
  {
    slug: 'heater-booster',
    name: 'Heater Booster',
    price: 180,
    category: 'livestock',
    image: '/images/stock-kick.jpg',
    short: 'Heat and breeding support, 250 g',
    description:
      'A 250 g pack for cows that come on heat quietly or late, and for the breeding herd at the start of a service period. Given at the first sign, and again twelve hours later.',
    details: ['250 g pack', 'For silent or delayed heat', 'For the breeding herd'],
    materials:
      'Give one 250 g pack as a drench at the first sign of heat and repeat after twelve hours. Record the date; if heat is still silent next cycle, have the cow checked.',
    options: { name: 'Size', values: [{ label: '250 g', price: 180 }] },
  },
  {
    slug: 'mr-conditioner',
    name: 'MR Conditioner',
    price: 450,
    category: 'livestock',
    image: '/images/conditioner.jpg',
    short: 'Milk replacer conditioner, 1 kg',
    description:
      'A 1 kg conditioner mixed into milk replacer when calves scour after a change of feed. It settles the gut so the calf keeps growing through the change.',
    details: ['1 kg pack', 'For calves on milk replacer', 'Mix into the feed, not the water'],
    materials:
      'Stir 20 g into each feed for three to five days, or as your vet advises. Keep the calf on the same replacer through the treatment so only one thing changes at a time.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 450 }] },
  },

  // Lime and gypsum
  {
    slug: 'granulated-lime',
    name: 'Granulated Lime',
    price: 1850,
    category: 'lime',
    image: '/images/products/granulated-lime.jpg',
    short: 'Fast-acting lime, 50 kg',
    description:
      'Granulated lime that spreads through a fertilizer spinner and starts lifting pH within weeks, rather than the months ground limestone takes. For correcting a field between seasons.',
    details: ['50 kg sack', 'Spreads through a standard spinner', 'Faster acting than ground limestone'],
    materials:
      'Spread 500 kg to 1 tonne per hectare and work it into the top 10 cm. Do not apply in the same pass as nitrogen fertilizer; leave two weeks between them.',
    options: { name: 'Size', values: [{ label: '50 kg', price: 1850 }] },
    featured: true,
  },
  {
    slug: 'agricultural-lime',
    name: 'Agricultural Lime',
    price: 650,
    category: 'lime',
    image: '/images/products/agricultural-lime.jpg',
    short: 'Ground limestone, 50 kg',
    description:
      'Ground limestone for raising soil pH over a season. The cheapest way to correct acidity, if you can apply it a season ahead of the crop and work it in.',
    details: ['50 kg sack', 'Raises pH slowly and steadily', 'Apply a season ahead of planting'],
    materials:
      'Broadcast 1 to 2 tonnes per hectare on the basis of a soil test and work it into the topsoil. Apply before the rains so the pH has moved by planting time.',
    options: { name: 'Size', values: [{ label: '50 kg', price: 650 }] },
  },
  {
    slug: 'agricultural-gypsum',
    name: 'Agricultural Gypsum',
    price: 1350,
    category: 'lime',
    image: '/images/products/agricultural-gypsum.jpg',
    short: 'Calcium sulphate, 50 kg',
    description:
      'Agricultural gypsum adds calcium and sulphur without shifting pH, and opens up sodic clay so water soaks in instead of running off. For ground that has been irrigated too long.',
    details: ['50 kg sack', 'Calcium and sulphur, no pH change', 'Improves structure in sodic clay'],
    materials:
      'Spread 1 to 2 tonnes per hectare and irrigate in. On sodic patches, treat the worst areas first and retest after one season before repeating.',
    options: { name: 'Size', values: [{ label: '50 kg', price: 1350 }] },
  },

  // Salts
  {
    slug: 'common-salt-coarse',
    name: 'Common Salt (Coarse)',
    price: 30,
    category: 'salt',
    image: '/images/stock-kick.jpg',
    short: 'Coarse crystals, 1 kg to 50 kg',
    description:
      'Coarse common salt for stock feed and general farm use. The bigger crystals dissolve more slowly, so a handful in the trough lasts instead of sinking to the bottom in one go.',
    details: ['1 kg, 2 kg, 5 kg, 10 kg, 20 kg and 50 kg', 'Coarse, free-flowing crystal', 'For feed mixing and stock licks'],
    materials:
      'Mix into feed or mineral meal at the rate your nutritionist advises, and keep fresh water alongside at all times. Store sealed and dry — salt draws moisture and sets hard.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 30 }, { label: '2 kg', price: 50 }, { label: '5 kg', price: 120 }, { label: '10 kg', price: 200 }, { label: '20 kg', price: 410 }, { label: '50 kg', price: 800 }] },
    featured: true,
  },
  {
    slug: 'common-salt-fine',
    name: 'Common Salt (Fine)',
    price: 30,
    category: 'salt',
    image: '/images/stock-kick.jpg',
    short: 'Fine milled salt, 1 kg to 50 kg',
    description:
      'Fine common salt, milled small enough to blend evenly through feed and mineral premixes. The same salt as the coarse grade, only faster to dissolve and easier to mix.',
    details: ['1 kg, 2 kg, 5 kg, 10 kg, 20 kg and 50 kg', 'Fine, evenly milled crystal', 'Blends through premixes without settling'],
    materials:
      'Weigh it into the mix rather than scooping by eye, and keep fresh water available. Store sealed and off the floor; a damp pack sets into a block.',
    options: { name: 'Size', values: [{ label: '1 kg', price: 30 }, { label: '2 kg', price: 50 }, { label: '5 kg', price: 120 }, { label: '10 kg', price: 200 }, { label: '20 kg', price: 410 }, { label: '50 kg', price: 800 }] },
  },
]

export const bySlug = (slug: string) => products.find((p) => p.slug === slug)
export const featured = products.filter((p) => p.featured)

const pick = (...slugs: string[]) => slugs.map((slug) => bySlug(slug)!).filter(Boolean)
export const newArrivals = pick('dap-plus', 'suregrow-standard-20-20-20', 'calmagzinc', 'surelick-nyama')

// Photos taken at SeedPro: 1 litre and 100 ml bottles, plus the earlier promo picture.
const photos = (slug: string, extra: string[] = []): Photo[] => [
  { src: `/images/products/${slug}.jpg`, label: '1 litre', option: '1 litre' },
  { src: `/images/products/${slug}-100ml.jpg`, label: '100 ml', option: '100 ml' },
  ...extra.map((src, i) => ({ src, label: `Photo ${i + 2}` })),
  { src: `/images/products/${slug}-promo.jpg`, label: 'Promo' },
]
const GALLERIES: Record<string, Photo[]> = {
  magbozinc: photos('magbozinc', ['/images/products/magbozinc-2.jpg', '/images/products/magbozinc-3.jpg']),
  'vegetative-plus': photos('vegetative-plus'),
  calmagzinc: photos('calmagzinc'),
  'starter-plus': photos('starter-plus'),
  'sure-k': photos('sure-k', ['/images/products/sure-k-2.jpg']),
  maximizer: photos('maximizer', ['/images/products/maximizer-2.jpg']),
  'tuber-master': photos('tuber-master'),
  'macro-pro': photos('macro-pro'),
}
for (const product of products) product.gallery ??= GALLERIES[product.slug]

/** The photo for a pack: its own photo when there is one, otherwise the product's. */
export const imageFor = (product: Product, option?: string) => product.gallery?.find((p) => p.option && p.option === option)?.src ?? product.image

/** The price of one pack, falling back to the starting price when no pack matches. */
export const priceFor = (product: Product, label?: string) =>
  product.options?.values.find((v) => v.label === label)?.price ?? product.price

/** True when the packs are not all the same price, so cards can say "from". */
export const hasPriceRange = (product: Product) =>
  !!product.options && new Set(product.options.values.map((v) => v.price)).size > 1

// Prices in Kenyan shillings.
export const SHIPPING_FEE = 1000
