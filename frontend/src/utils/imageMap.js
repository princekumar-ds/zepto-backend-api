/**
 * imageMap.js
 * Maps product names and categories to real product image URLs.
 * Uses Unsplash Source API (free, no API key needed).
 * getProductImage(name, category) → returns best matching image URL.
 */

// ─── Product-name keyword → image URL ───────────────────────────────────────
const PRODUCT_IMAGE_MAP = [
  // Fruits
  { keywords: ["juice", "fruit juice", "real juice", "maaza", "slice"], url: "/images/beast.jpg" },
  { keywords: ["apple", "seb"], url: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80&fit=crop" },
  { keywords: ["banana", "kela"], url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80&fit=crop" },
  { keywords: ["mango", "aam"], url: "https://images.unsplash.com/photo-1601493700631-2851c9516226?w=400&q=80&fit=crop" },
  { keywords: ["orange", "narangi"], url: "https://images.unsplash.com/photo-1547514701-42782101795e?w=400&q=80&fit=crop" },
  { keywords: ["grapes", "angoor"], url: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&q=80&fit=crop" },
  { keywords: ["watermelon", "tarbooz"], url: "https://images.unsplash.com/photo-1563114773-84221bd62daa?w=400&q=80&fit=crop" },
  { keywords: ["pomegranate", "anar"], url: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80&fit=crop" },
  { keywords: ["papaya", "papita"], url: "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=400&q=80&fit=crop" },
  { keywords: ["pineapple", "ananas"], url: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&q=80&fit=crop" },
  { keywords: ["strawberry", "strawberries"], url: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80&fit=crop" },
  { keywords: ["lemon", "nimbu"], url: "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=400&q=80&fit=crop" },
  { keywords: ["kiwi"], url: "https://images.unsplash.com/photo-1618897996318-5a901fa6ca71?w=400&q=80&fit=crop" },

  // Vegetables
  { keywords: ["tomato", "tamatar"], url: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&q=80&fit=crop" },
  { keywords: ["potato", "aloo"], url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80&fit=crop" },
  { keywords: ["onion", "pyaaz"], url: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80&fit=crop" },
  { keywords: ["garlic", "lahsun"], url: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400&q=80&fit=crop" },
  { keywords: ["ginger", "adrak"], url: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80&fit=crop" },
  { keywords: ["carrot", "gajar"], url: "https://images.unsplash.com/photo-1590868309235-ea34bed7bd7f?w=400&q=80&fit=crop" },
  { keywords: ["spinach", "palak"], url: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80&fit=crop" },
  { keywords: ["capsicum", "shimla mirch", "bell pepper"], url: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80&fit=crop" },
  { keywords: ["broccoli"], url: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80&fit=crop" },
  { keywords: ["cauliflower", "gobhi"], url: "https://images.unsplash.com/photo-1568584711271-6bf7e0a52e38?w=400&q=80&fit=crop" },
  { keywords: ["cabbage", "patta gobhi"], url: "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400&q=80&fit=crop" },
  { keywords: ["cucumber", "kheera"], url: "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=400&q=80&fit=crop" },
  { keywords: ["green peas", "matar", "peas"], url: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80&fit=crop" },
  { keywords: ["coriander", "dhania"], url: "https://images.unsplash.com/photo-1515942661900-94b3d1972591?w=400&q=80&fit=crop" },
  { keywords: ["mint", "pudina"], url: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=400&q=80&fit=crop" },

  // Dairy & Eggs — local image for milk products
  { keywords: ["milk", "doodh", "taaza", "fullcream", "toned", "amul", "mother dairy milk", "arokya", "nandini milk", "jersey milk"], url: "/images/Amul Tazza Milk.jpg" },
  { keywords: ["paneer", "cottage cheese"], url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80&fit=crop" },
  { keywords: ["curd", "dahi", "yogurt", "yoghurt"], url: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80&fit=crop" },
  { keywords: ["butter", "makhan"], url: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80&fit=crop" },
  { keywords: ["cheese", "cheddar", "processed cheese"], url: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&q=80&fit=crop" },
  { keywords: ["egg", "anda", "eggs",], url: "/images/bulk eggs.jpg" },
  { keywords: ["ghee"], url: "https://images.unsplash.com/photo-1631301168551-a6b1e0e18540?w=400&q=80&fit=crop" },
  { keywords: ["cream", "malai", "whipped cream"], url: "https://images.unsplash.com/photo-1612203985729-70726954388c?w=400&q=80&fit=crop" },
  { keywords: ["lassi", "chaas", "buttermilk"], url: "https://images.unsplash.com/photo-1626200921322-aaefa21d0c5d?w=400&q=80&fit=crop" },

  // Bread & Bakery
  { keywords: ["bread", "pav", "white bread", "brown bread", "whole wheat bread", "wheat bread", "multigrain", "atta bread"], url: "/images/wheat bread.jpg" },
  { keywords: ["bun", "burger bun", "dinner roll"], url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80&fit=crop" },
  { keywords: ["cake", "birthday cake"], url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80&fit=crop" },
  { keywords: ["cookie", "biscuit", "oreo", "bourbon", "marie"], url: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80&fit=crop" },
  { keywords: ["croissant", "puff", "pastry"], url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80&fit=crop" },
  { keywords: ["rusk", "toast"], url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&q=80&fit=crop" },

  // Snacks & Chips
  { keywords: ["chips", "lays", "potato chips", "kurkure", "nachos"], url: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80&fit=crop" },
  { keywords: ["popcorn"], url: "https://images.unsplash.com/photo-1521969080582-b90dae8a9253?w=400&q=80&fit=crop" },
  { keywords: ["namkeen", "mixture", "bhujia", "sev"], url: "https://images.unsplash.com/photo-1619651992491-a97c7f3b9e39?w=400&q=80&fit=crop" },
  { keywords: ["chocolate", "dairy milk", "kitkat", "5 star", "gems"], url: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=400&q=80&fit=crop" },
  { keywords: ["candy", "toffee", "lollipop", "sweet", "mithais"], url: "https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=400&q=80&fit=crop" },
  { keywords: ["peanut", "groundnut", "mungfali"], url: "https://images.unsplash.com/photo-1607116667981-ff148f5e0c3f?w=400&q=80&fit=crop" },
  { keywords: ["cashew", "kaju"], url: "https://images.unsplash.com/photo-1612439340710-e4f1c78d79fd?w=400&q=80&fit=crop" },
  { keywords: ["almond", "badam"], url: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=400&q=80&fit=crop" },

  // Beverages
  { keywords: ["cola", "coke", "pepsi", "sprite", "7up", "limca", "thums up"], url: "https://images.unsplash.com/photo-1543253687-c931c8e01820?w=400&q=80&fit=crop" },
  { keywords: ["juice", "fruit juice", "real juice", "maaza", "slice"], url: "/images/beast.jpg" },
  { keywords: ["water", "mineral water", "bisleri", "kinley"], url: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80&fit=crop" },
  { keywords: ["coffee", "nescafe", "bru", "espresso", "latte", "cappuccino"], url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80&fit=crop" },
  { keywords: ["tea", "chai", "tata tea", "lipton", "green tea"], url: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80&fit=crop" },
  { keywords: ["energy drink", "red bull", "monster", "sting"], url: "https://images.unsplash.com/photo-1612203985729-70726954388c?w=400&q=80&fit=crop" },
  { keywords: ["lemonade", "nimbu pani", "sharbat"], url: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80&fit=crop" },

  // Staples & Grocery
  { keywords: ["rice", "basmati", "chawal"], url: "/images/brown.jpg" },
  { keywords: ["atta", "wheat flour", "aashirvaad", "chapati flour"], url: "/images/wheatflour.jpg" },
  { keywords: ["dal", "lentil", "moong dal", "chana dal", "masoor"], url: "https://images.unsplash.com/photo-1612966809505-9b589d2d8e82?w=400&q=80&fit=crop" },
  { keywords: ["oil", "sunflower oil", "mustard oil", "coconut oil", "olive oil"], url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80&fit=crop" },
  { keywords: ["salt", "namak"], url: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=400&q=80&fit=crop" },
  { keywords: ["sugar", "cheeni"], url: "https://images.unsplash.com/photo-1558897197-3a6a7baa0cc3?w=400&q=80&fit=crop" },
  { keywords: ["masala", "spice", "turmeric", "haldi", "cumin", "jeera", "cinnamon"], url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80&fit=crop" },
  { keywords: ["honey", "shahad"], url: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80&fit=crop" },
  { keywords: ["jam", "jelly", "preserve"], url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&q=80&fit=crop" },
  { keywords: ["sauce", "ketchup", "maggi sauce", "tomato sauce"], url: "https://images.unsplash.com/photo-1571680322279-a226e6a4cc2a?w=400&q=80&fit=crop" },
  { keywords: ["noodles", "maggi", "pasta"], url: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=80&fit=crop" },

  // Frozen & Ice Cream
  { keywords: ["ice cream", "kulfi", "cone", "kwality walls", "amul ice cream"], url: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&q=80&fit=crop" },
  { keywords: ["frozen", "frozen peas", "frozen food"], url: "https://images.unsplash.com/photo-1467721947008-9839d9a3cf78?w=400&q=80&fit=crop" },

  // Meat & Seafood
  { keywords: ["chicken", "murgh"], url: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400&q=80&fit=crop" },
  { keywords: ["fish", "salmon", "tuna", "mackerel", "rohu", "catla"], url: "https://images.unsplash.com/photo-1534482421-64566f976cfa?w=400&q=80&fit=crop" },
  { keywords: ["prawn", "shrimp", "seafood"], url: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=80&fit=crop" },
  { keywords: ["mutton", "lamb"], url: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&q=80&fit=crop" },

  // Personal Care & Hygiene
  { keywords: ["soap", "dettol", "lifebuoy", "dove", "lux"], url: "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&q=80&fit=crop" },
  { keywords: ["shampoo", "conditioner", "head shoulders", "dove shampoo"], url: "https://images.unsplash.com/photo-1574179606-6e22b547b773?w=400&q=80&fit=crop" },
  { keywords: ["toothpaste", "colgate", "pepsodent", "closeup"], url: "https://images.unsplash.com/photo-1559589689-577aabd1db4f?w=400&q=80&fit=crop" },
  { keywords: ["face wash", "moisturizer", "lotion", "cream", "sunscreen"], url: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=400&q=80&fit=crop" },
  { keywords: ["perfume", "deodorant", "deo", "axe", "park avenue"], url: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=400&q=80&fit=crop" },
  { keywords: ["sanitary", "whisper", "stayfree", "sofy"], url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80&fit=crop" },
  { keywords: ["diaper", "pampers", "huggies"], url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80&fit=crop" },

  // Home & Cleaning
  { keywords: ["detergent", "surf excel", "ariel", "tide", "washing powder"], url: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&q=80&fit=crop" },
  { keywords: ["dishwash", "vim", "pril", "dish soap"], url: "/images/dishwash.jpg" },
  { keywords: ["floor cleaner", "phenyl", "harpic", "toilet cleaner"], url: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80&fit=crop" },
  { keywords: ["tissue", "napkin", "toilet paper", "facial tissue"], url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80&fit=crop" },
  { keywords: ["candle", "agarbatti", "incense"], url: "https://images.unsplash.com/photo-1512389098783-66b81f86e199?w=400&q=80&fit=crop" },
];

// ─── Category fallback image map ─────────────────────────────────────────────
const CATEGORY_IMAGE_MAP = {
  "fruits":               "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80&fit=crop",
  "vegetables":           "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80&fit=crop",
  "fresh":                "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80&fit=crop",
  "produce":              "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80&fit=crop",
  "organic":              "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80&fit=crop",
  "milk":                 "/images/Amul Tazza Milk.jpg",
  "dairy":                "/images/Amul Tazza Milk.jpg",
  "dairy & breakfast":    "/images/Amul Tazza Milk.jpg",
  "bread":                "/images/wheat bread.jpg",
  "bakery":               "/images/wheat bread.jpg",
  "snacks":               "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80&fit=crop",
  "munchies":             "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80&fit=crop",
  "beverages":            "https://images.unsplash.com/photo-1543253687-c931c8e01820?w=400&q=80&fit=crop",
  "drinks":               "https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?w=400&q=80&fit=crop",
  "staples":              "https://images.unsplash.com/photo-1536304993881-ff86e0c9c92a?w=400&q=80&fit=crop",
  "grocery":              "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&q=80&fit=crop",
  "grains":               "https://images.unsplash.com/photo-1536304993881-ff86e0c9c92a?w=400&q=80&fit=crop",
  "spices":               "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80&fit=crop",
  "masala":               "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80&fit=crop",
  "meat":                 "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400&q=80&fit=crop",
  "chicken":              "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400&q=80&fit=crop",
  "fish":                 "https://images.unsplash.com/photo-1534482421-64566f976cfa?w=400&q=80&fit=crop",
  "seafood":              "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=80&fit=crop",
  "frozen":               "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&q=80&fit=crop",
  "ice cream":            "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&q=80&fit=crop",
  "personal care":        "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=400&q=80&fit=crop",
  "beauty":               "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&q=80&fit=crop",
  "hygiene":              "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&q=80&fit=crop",
  "home care":            "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&q=80&fit=crop",
  "cleaning":             "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80&fit=crop",
  "household":            "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&q=80&fit=crop",
  "kitchen":              "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80&fit=crop",
};

// ─── Default fallback ────────────────────────────────────────────────────────
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&q=80&fit=crop";

// ─── Main exported function ──────────────────────────────────────────────────
/**
 * Returns the best matching image URL for a product.
 * Priority: product name keyword match → category keyword match → default.
 *
 * @param {string} productName  - e.g. "Amul Taaza Milk 500ml"
 * @param {string} category     - e.g. "Dairy & Breakfast"
 * @returns {string} - Unsplash image URL (direct, no API key needed)
 */
export function getProductImage(productName = "", category = "") {
  const name = String(productName).toLowerCase();
  const cat  = String(category).toLowerCase();

  // 1. Try matching by product name keywords
  for (const entry of PRODUCT_IMAGE_MAP) {
    if (entry.keywords.some((kw) => name.includes(kw))) {
      return entry.url;
    }
  }

  // 2. Try matching by category keywords
  for (const [key, url] of Object.entries(CATEGORY_IMAGE_MAP)) {
    if (cat.includes(key) || key.includes(cat)) {
      return url;
    }
  }

  // 3. Try partial match on category words
  const catWords = cat.split(/\s+/);
  for (const word of catWords) {
    if (word.length > 3) {
      for (const [key, url] of Object.entries(CATEGORY_IMAGE_MAP)) {
        if (key.includes(word)) return url;
      }
    }
  }

  // 4. Default grocery image
  return DEFAULT_IMAGE;
}

/**
 * Returns inline style object for a product image (use as CSS background).
 *
 * @param {string} productName
 * @param {string} category
 * @returns {{ backgroundImage: string, backgroundSize: string, backgroundPosition: string }}
 */
export function getProductImageStyle(productName, category) {
  return {
    backgroundImage: `url("${getProductImage(productName, category)}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}
