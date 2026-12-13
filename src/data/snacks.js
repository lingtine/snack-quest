function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  Object.freeze(value);

  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }

  return value;
}

export const VALID_CATEGORIES = deepFreeze(['all', 'savory', 'sweet', 'drinks']);

export const CATEGORY_LABELS = deepFreeze({
  all: 'All',
  savory: 'Savory',
  sweet: 'Sweet',
  drinks: 'Drinks',
});

export const SNACKS = deepFreeze([
  {
    id: 'truffle-parmesan-fries',
    name: 'Truffle Parmesan Fries',
    category: 'savory',
    categoryLabel: 'Savory',
    description:
      'Crispy hand-cut fries tossed with truffle oil, aged parmesan, and fresh parsley.',
    image: '/images/truffle-parmesan-fries.jpg',
    tag: 'Crispy & Warm',
  },
  {
    id: 'sea-salt-pretzel-bites',
    name: 'Sea Salt Pretzel Bites',
    category: 'savory',
    categoryLabel: 'Savory',
    description:
      'Warm golden pretzel nuggets brushed with butter, flaky sea salt, and tangy mustard dip.',
    image: '/images/sea-salt-pretzel-bites.jpg',
    tag: 'Buttery & Salted',
  },
  {
    id: 'garlic-herb-flatbread-chips',
    name: 'Garlic Herb Flatbread Chips',
    category: 'savory',
    categoryLabel: 'Savory',
    description:
      'Toasted artisan flatbread crisps seasoned with roasted garlic, rosemary, and olive oil.',
    image: '/images/garlic-herb-flatbread-chips.jpg',
    tag: 'Toasted & Herby',
  },
  {
    id: 'brown-butter-choc-cookie',
    name: 'Brown Butter Chocolate Cookie',
    category: 'sweet',
    categoryLabel: 'Sweet',
    description:
      'Soft-centered bakery cookie loaded with dark chocolate chunks and flaky sea salt.',
    image: '/images/brown-butter-choc-cookie.jpg',
    tag: 'Warm & Gooey',
  },
  {
    id: 'matcha-cream-mochi',
    name: 'Matcha Cream Mochi',
    category: 'sweet',
    categoryLabel: 'Sweet',
    description:
      'Pillow-soft rice cakes filled with lightly sweetened Uji matcha whipped cream.',
    image: '/images/matcha-cream-mochi.jpg',
    tag: 'Soft & Creamy',
  },
  {
    id: 'caramelized-cinnamon-churros',
    name: 'Caramelized Cinnamon Churros',
    category: 'sweet',
    categoryLabel: 'Sweet',
    description:
      'Crisp golden churros rolled in cinnamon sugar with warm dark chocolate sauce.',
    image: '/images/caramelized-cinnamon-churros.jpg',
    tag: 'Crisp & Spiced',
  },
  {
    id: 'iced-matcha-latte',
    name: 'Iced Matcha Latte',
    category: 'drinks',
    categoryLabel: 'Drinks',
    description:
      'Ceremonial matcha whisked over chilled oat milk and crystal ice.',
    image: '/images/iced-matcha-latte.jpg',
    tag: 'Chilled & Earthy',
  },
  {
    id: 'yuzu-sparkling-soda',
    name: 'Yuzu Sparkling Soda',
    category: 'drinks',
    categoryLabel: 'Drinks',
    description:
      'Bright Japanese yuzu citrus topped with crisp sparkling water and fresh mint.',
    image: '/images/yuzu-sparkling-soda.jpg',
    tag: 'Bright & Fizzy',
  },
  {
    id: 'vanilla-cold-brew',
    name: 'Vanilla Cold Brew',
    category: 'drinks',
    categoryLabel: 'Drinks',
    description:
      'Slow-steeped dark roast coffee finished with silky vanilla sweet cream.',
    image: '/images/vanilla-cold-brew.jpg',
    tag: 'Bold & Silky',
  },
]);
