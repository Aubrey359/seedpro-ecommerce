// The crop and livestock guide (/guide). Every reason below repeats what the
// product's own page says it is for. Add a product here only when SeedPro has
// confirmed it suits that crop or animal.

export interface GuideStage {
  title: string
  picks: { slug: string; why: string }[]
}

export interface GuideEntry {
  key: string
  label: string
  kind: 'crop' | 'animal'
  /** A product photo for animals; crops are drawn (CropIcon). */
  image?: string
  stages: GuideStage[]
}

export const guide: GuideEntry[] = [
  {
    key: 'maize',
    label: 'Maize and cereals',
    kind: 'crop',
    stages: [
      { title: 'At planting', picks: [{ slug: 'dap-plus', why: 'Phosphate to put roots down fast' }, { slug: 'npk-17-17-17', why: 'Balanced start when you have no soil test' }] },
      { title: 'Top-dressing', picks: [{ slug: 'siri-top', why: 'Nitrogen once the crop has its roots down' }, { slug: 'npk-26-6-6', why: 'High nitrogen when the crop starts to pale' }] },
      { title: 'Grain fill', picks: [{ slug: 'siri-tunda', why: 'High potassium for full grain' }, { slug: 'sure-k', why: 'Potassium sprayed on the leaf' }] },
    ],
  },
  {
    key: 'potatoes',
    label: 'Potatoes and root crops',
    kind: 'crop',
    stages: [
      { title: 'At planting', picks: [{ slug: 'dap-plus', why: 'Phosphate to put roots down fast' }, { slug: 'npk-17-17-17', why: 'Balanced start when you have no soil test' }] },
      { title: 'Tubers forming', picks: [{ slug: 'tuber-master', why: 'Made for potatoes, carrots and beetroot at bulking' }] },
    ],
  },
  {
    key: 'tomatoes',
    label: 'Tomatoes and capsicum',
    kind: 'crop',
    stages: [
      { title: 'Nursery and transplanting', picks: [{ slug: 'siri-planta', why: 'Planting blend for tomatoes and capsicum' }, { slug: 'starter-plus', why: 'Gets new roots out after transplanting' }] },
      { title: 'Growing and flowering', picks: [{ slug: 'magbozinc', why: 'For dropping flowers and poor fruit set' }, { slug: 'calci-topper', why: 'Calcium for soils that have gone sour' }] },
      { title: 'Fruiting', picks: [{ slug: 'siri-tunda', why: 'High potassium for fruit' }, { slug: 'sure-calcia', why: 'Calcium for firm fruit' }, { slug: 'suregrow-high-calcium', why: 'Against black bottoms on tomatoes' }] },
    ],
  },
  {
    key: 'coffee',
    label: 'Coffee and tea',
    kind: 'crop',
    stages: [
      { title: 'Building leaf and stem', picks: [{ slug: 'npk-22-6-13', why: 'High nitrogen for young coffee and tea' }] },
      { title: 'Pale or yellowing leaves', picks: [{ slug: 'calmagzinc', why: 'Calcium, magnesium and zinc for coffee' }] },
    ],
  },
  {
    key: 'vegetables',
    label: 'Cabbage, kale and onions',
    kind: 'crop',
    stages: [
      { title: 'At planting', picks: [{ slug: 'siri-planta', why: 'Planting blend for onions and vegetables' }, { slug: 'dap-plus', why: 'Planting fertilizer that suits brassicas' }] },
      { title: 'Building leaf', picks: [{ slug: 'npk-22-6-13', why: 'High nitrogen for leafy vegetables' }, { slug: 'vegetative-plus', why: 'Nitrogen sprayed on the leaf' }] },
    ],
  },
  {
    key: 'fruit',
    label: 'Avocado, citrus and bananas',
    kind: 'crop',
    stages: [
      { title: 'Growing and flowering', picks: [{ slug: 'magbozinc', why: 'Magnesium, boron and zinc for citrus and avocado' }, { slug: 'calmagzinc', why: 'For yellowing between the veins on fruit trees' }] },
      { title: 'Fruit filling', picks: [{ slug: 'siri-tunda', why: 'High potassium for fruit, including bananas' }, { slug: 'suregrow-high-potassium', why: 'Size, sugar and shelf life; suits bananas' }] },
    ],
  },
  {
    key: 'soil',
    label: 'Tired or acid soil',
    kind: 'crop',
    stages: [
      { title: 'Soil is too acid', picks: [{ slug: 'granulated-lime', why: 'Starts lifting pH within weeks' }, { slug: 'agricultural-lime', why: 'Lower cost, a season ahead of planting' }] },
      { title: 'Water runs off hard clay', picks: [{ slug: 'agricultural-gypsum', why: 'Opens up clay without changing pH' }] },
    ],
  },
  {
    key: 'dairy',
    label: 'Dairy cows',
    kind: 'animal',
    image: '/images/maziwa.jpg',
    stages: [
      { title: 'Everyday feeding', picks: [{ slug: 'mdcp', why: 'Calcium and phosphorus for dairy rations' }, { slug: 'surelick-dry', why: 'Keeps condition in the dry season' }] },
      { title: 'Breeding', picks: [{ slug: 'heater-booster', why: 'For cows with quiet or late heat' }] },
    ],
  },
  {
    key: 'calves',
    label: 'Calves',
    kind: 'animal',
    image: '/images/ndama.jpg',
    stages: [
      { title: 'On milk', picks: [{ slug: 'maziwa-sachet', why: 'Milk replacer for a small herd' }, { slug: 'maziwa-bucket', why: 'Milk replacer for more calves' }, { slug: 'mr-conditioner', why: 'For calves that scour on milk replacer' }] },
      { title: 'Through weaning', picks: [{ slug: 'surelick-ndama', why: 'Milder mineral lick for calves' }] },
    ],
  },
  {
    key: 'beef',
    label: 'Beef cattle',
    kind: 'animal',
    image: '/images/nyama.jpg',
    stages: [
      { title: 'Finishing', picks: [{ slug: 'surelick-nyama', why: 'Mineral lick for steers and heifers' }] },
      { title: 'Hard seasons', picks: [{ slug: 'surelick-dry', why: 'Keeps condition in the dry season' }, { slug: 'surelick-joto', why: 'Replaces salts lost in hot weather' }] },
    ],
  },
  {
    key: 'goats',
    label: 'Goats and sheep',
    kind: 'animal',
    image: '/images/mbuzi.jpg',
    stages: [{ title: 'Everyday feeding', picks: [{ slug: 'surelick-mbuzi', why: 'Mineral lick balanced for goats and sheep' }] }],
  },
  {
    key: 'pigs',
    label: 'Pigs',
    kind: 'animal',
    image: '/images/piggy.jpg',
    stages: [{ title: 'Mixing feed', picks: [{ slug: 'piggy-pro', why: 'Mineral premix for sows, weaners and growers' }, { slug: 'mdcp', why: 'Calcium and phosphorus for pig rations' }] }],
  },
]
