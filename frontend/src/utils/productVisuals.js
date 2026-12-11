const CATEGORY_PRESETS = [
  {
    match: ['fruit', 'veg', 'produce', 'fresh', 'organic'],
    bg: 'from-emerald-50 via-green-50 to-lime-100',
    accent: 'text-emerald-700',
    pillBg: 'bg-emerald-100 text-emerald-800',
    emoji: '🥬',
    tagline: 'Farm Fresh',
  },
  {
    match: ['dairy', 'milk', 'bread', 'egg', 'breakfast', 'cheese', 'butter'],
    bg: 'from-sky-50 via-blue-50 to-indigo-100',
    accent: 'text-sky-700',
    pillBg: 'bg-sky-100 text-sky-800',
    emoji: '🥛',
    tagline: 'Morning Essentials',
  },
  {
    match: ['snack', 'munch', 'chip', 'biscuit', 'chocolate', 'sweet', 'namkeen'],
    bg: 'from-amber-50 via-orange-50 to-yellow-100',
    accent: 'text-amber-700',
    pillBg: 'bg-amber-100 text-amber-800',
    emoji: '🍿',
    tagline: 'Craving Fix',
  },
  {
    match: ['beverage', 'drink', 'juice', 'tea', 'coffee', 'cola', 'water'],
    bg: 'from-rose-50 via-pink-50 to-fuchsia-100',
    accent: 'text-rose-700',
    pillBg: 'bg-rose-100 text-rose-800',
    emoji: '🥤',
    tagline: 'Chilled & Ready',
  },
  {
    match: ['bakery', 'cake', 'pastry', 'cookie'],
    bg: 'from-orange-50 via-amber-50 to-rose-100',
    accent: 'text-orange-700',
    pillBg: 'bg-orange-100 text-orange-800',
    emoji: '🥐',
    tagline: 'Oven Fresh',
  },
  {
    match: ['staple', 'grain', 'rice', 'atta', 'dal', 'oil', 'masala', 'grocery'],
    bg: 'from-yellow-50 via-amber-50 to-stone-100',
    accent: 'text-yellow-800',
    pillBg: 'bg-yellow-100 text-yellow-900',
    emoji: '🌾',
    tagline: 'Pantry Must-Have',
  },
  {
    match: ['personal', 'care', 'beauty', 'hygiene', 'bath', 'skin', 'hair'],
    bg: 'from-purple-50 via-fuchsia-50 to-pink-100',
    accent: 'text-purple-700',
    pillBg: 'bg-purple-100 text-purple-800',
    emoji: '🧴',
    tagline: 'Self Care',
  },
  {
    match: ['home', 'clean', 'household', 'kitchen'],
    bg: 'from-teal-50 via-cyan-50 to-sky-100',
    accent: 'text-teal-700',
    pillBg: 'bg-teal-100 text-teal-800',
    emoji: '✨',
    tagline: 'Home Care',
  },
  {
    match: ['meat', 'fish', 'seafood', 'chicken'],
    bg: 'from-red-50 via-rose-50 to-orange-100',
    accent: 'text-red-700',
    pillBg: 'bg-red-100 text-red-800',
    emoji: '🍗',
    tagline: 'Protein Fresh',
  },
  {
    match: ['frozen', 'ice', 'dessert'],
    bg: 'from-cyan-50 via-sky-50 to-blue-100',
    accent: 'text-cyan-700',
    pillBg: 'bg-cyan-100 text-cyan-800',
    emoji: '🍨',
    tagline: 'Frozen Treat',
  },
];

const PRODUCT_EMOJI_OVERRIDES = [
  { match: ['apple'], emoji: '🍎' },
  { match: ['banana'], emoji: '🍌' },
  { match: ['mango'], emoji: '🥭' },
  { match: ['tomato'], emoji: '🍅' },
  { match: ['potato'], emoji: '🥔' },
  { match: ['onion'], emoji: '🧅' },
  { match: ['milk', 'paneer', 'curd', 'yogurt'], emoji: '🥛' },
  { match: ['cheese'], emoji: '🧀' },
  { match: ['butter'], emoji: '🧈' },
  { match: ['egg'], emoji: '🥚' },
  { match: ['bread', 'pav', 'bun'], emoji: '🍞' },
  { match: ['coffee', 'espresso', 'latte'], emoji: '☕' },
  { match: ['tea', 'chai'], emoji: '🍵' },
  { match: ['chocolate', 'cocoa', 'dairy milk'], emoji: '🍫' },
  { match: ['chip', 'lays', 'kurkure', 'nachos'], emoji: '🥔' },
  { match: ['cola', 'pepsi', 'coke', 'soda', 'sprite'], emoji: '🥤' },
  { match: ['juice', 'smoothie'], emoji: '🧃' },
  { match: ['ice cream', 'cone', 'kulfi'], emoji: '🍦' },
  { match: ['rice', 'basmati'], emoji: '🍚' },
  { match: ['honey'], emoji: '🍯' },
  { match: ['soap', 'shampoo', 'wash'], emoji: '🧴' },
];

const DEFAULT_PRESET = {
  bg: 'from-purple-50 via-violet-50 to-pink-100',
  accent: 'text-zepto-purple',
  pillBg: 'bg-purple-100 text-zepto-purple',
  emoji: '🛍️',
  tagline: '10-Min Express',
};

export function getProductVisual(category = '', productName = '') {
  const catLower = String(category || '').toLowerCase();
  const nameLower = String(productName || '').toLowerCase();

  const preset =
    CATEGORY_PRESETS.find((item) =>
      item.match.some((kw) => catLower.includes(kw) || nameLower.includes(kw))
    ) || DEFAULT_PRESET;

  const emojiOverride = PRODUCT_EMOJI_OVERRIDES.find((item) =>
    item.match.some((kw) => nameLower.includes(kw))
  );

  return {
    ...preset,
    emoji: emojiOverride ? emojiOverride.emoji : preset.emoji,
  };
}
