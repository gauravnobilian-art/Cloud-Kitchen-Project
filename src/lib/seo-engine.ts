import { LiveNewsItem, getConsumerFoodFeed, getPartnerIndustryFeed, getIstDateInfo } from './live-content';
import { AmazonProductPick, ALL_AMAZON_PICKS, buildAmazonSearchUrl } from './monetization';

export interface BuyerPickGuide {
  slug: string;
  audience: 'b2c' | 'b2b';
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  headline: string;
  intro: string;
  productId: string;
  buyingChecklist: string[];
  faqs: { q: string; a: string }[];
}

export const BUYER_PICK_GUIDES: BuyerPickGuide[] = [
  {
    slug: 'best-budget-air-fryer-india',
    audience: 'b2c',
    seoTitle: 'Best Budget Air Fryer in India (4★+ Most Reviewed) | The Cloud Kitchen',
    seoDescription:
      'Compare top-reviewed 4L–5L budget air fryers in India for oil-free samosas, paneer tikka, and roasted litti. Direct links to 4★+ lowest-price Amazon.in picks.',
    keywords: ['best budget air fryer india', 'air fryer under 5000 india', 'air fryer 4 litre review'],
    headline: 'Best Budget Air Fryers in India (4★+ High-Review Picks)',
    intro:
      'A 4L to 5L digital or manual air fryer lets Indian households roast sattu litti, paneer tikka, tandoori veggies, and crispy snacks using up to 80% less cooking oil.',
    productId: 'digital-air-fryer',
    buyingChecklist: [
      'Pick at least 4.0L+ basket capacity for 3–4 family servings at once',
      'Look for 1400W–1700W heating element for even crispiness without drying food',
      'Prefer detachable non-stick or stainless baskets with 1–2 year Indian warranty',
    ],
    faqs: [
      {
        q: 'What size air fryer is best for an Indian family of 3–4?',
        a: 'A 4L to 5L basket air fryer fits 6–8 littis, a full batch of paneer tikka, or 2–3 portions of fries comfortably without overcrowding.',
      },
      {
        q: 'How much electricity does an air fryer consume?',
        a: 'Running a 1500W air fryer for 15 minutes uses roughly 0.37 units (kWh)—around ₹2.50 to ₹3.50 per batch, often cheaper than heating deep-fry oil.',
      },
    ],
  },
  {
    slug: 'best-steel-tiffin-box-office-students',
    audience: 'b2c',
    seoTitle: 'Best Leak-Proof Stainless Steel Tiffin Box in India (4★+ Top Rated)',
    seoDescription:
      'Find the highest-reviewed leak-proof 4-compartment stainless steel lunch boxes for office and students in India at lowest Amazon.in rates.',
    keywords: ['best stainless steel tiffin box', 'leak proof lunch box office india', 'steel tiffin under 600'],
    headline: 'Best Leak-Proof Stainless Steel Tiffin Boxes for Office & Students',
    intro:
      'Carrying homemade dal, sabzi, and rotis beats spending ₹200+ daily on delivery apps—provided your lunchbox uses food-grade steel and silicone-gasket lock lids that never spill.',
    productId: 'steel-tiffin-carrier',
    buyingChecklist: [
      'Check for food-grade 304 stainless steel interior and removable silicone seal rings',
      '4-lock clip lids prevent dal and curry leaks inside backpacks',
      'Separate compartments keep crisp salad and soft rotis apart from hot curries',
    ],
    faqs: [
      {
        q: 'Do 4-compartment steel tiffins leak dal or sambar?',
        a: 'Models with individual silicone gasket rims on the lid and 4-side clip locks stay leak-resistant even when carried upright in laptop backpacks.',
      },
      {
        q: 'How much can carrying a tiffin save per month?',
        a: 'Swapping just 20 office lunches a month from ₹220 app meals to ₹65 homemade tiffins saves over ₹3,100 every month.',
      },
    ],
  },
  {
    slug: 'best-cast-iron-tawa-india',
    audience: 'b2c',
    seoTitle: 'Best Pre-Seasoned Cast Iron Roti Tawa in India (Chemical-Free Picks)',
    seoDescription:
      'Compare 4★+ top-reviewed heavy cast iron roti and dosa tawas in India at budget Amazon.in prices—zero Teflon coating.',
    keywords: ['best cast iron roti tawa india', 'chemical free tawa', 'pre seasoned cast iron tawa'],
    headline: 'Best Pre-Seasoned Cast Iron Roti & Dosa Tawas (Zero Teflon)',
    intro:
      'Heavy pre-seasoned cast iron heats evenly, lasts decades without flaking non-stick coatings, and gives rotis, parathas, and dosas authentic crispness.',
    productId: 'cast-iron-tawa-kadhai',
    buyingChecklist: [
      'Look for factory pre-seasoned 10-inch to 12-inch diameter with thick base (3.5mm+)',
      'Choose a heat-resistant handle sleeve or dual helper handles for easy lifting',
      'Lightly coat with a drop of oil after washing and drying to keep seasoning glossy',
    ],
    faqs: [
      {
        q: 'Can cast iron tawas make soft rotis without sticking?',
        a: 'Yes—preheat on medium flame for 2 minutes before placing the roti; once seasoned, rotis puff cleanly without sticking.',
      },
    ],
  },
  {
    slug: 'best-mixer-grinder-indian-cooking',
    audience: 'b2c',
    seoTitle: 'Best 500W–750W Mixer Grinder for Indian Cooking (4★+ Most Reviewed)',
    seoDescription:
      'Top-rated budget 500W and 750W Indian mixer grinders with stainless steel jars for dosa batter, chutneys, and dry garam masala.',
    keywords: ['best mixer grinder india 750w', 'budget mixer grinder under 3000', 'indian spice grinder'],
    headline: 'Best Value Mixer Grinders for Indian Spices, Chutneys & Batter',
    intro:
      'A copper-motor 500W–750W mixer grinder with 3 stainless jars saves ₹30–₹50 per meal by letting you grind fresh masalas, ginger-garlic paste, and idli batter at home.',
    productId: 'heavy-mixer-grinder',
    buyingChecklist: [
      'Prefer 100% copper winding motors with built-in thermal overload protection',
      'Look for 3 stainless jars (1.5L liquidizing, 1L dry/wet, 0.4L chutney)',
      'Check for nationwide brand service centers and 2+ year motor warranty',
    ],
    faqs: [
      {
        q: 'Is 500W enough or should I buy a 750W mixer grinder?',
        a: '500W handles daily chutneys and small gravies, while 750W is far better if you regularly grind soaked urad dal, turmeric, or thick masalas.',
      },
    ],
  },
  {
    slug: 'best-clay-biryani-handi-india',
    audience: 'b2c',
    seoTitle: 'Best Earthen Clay Handi Pot for Dum Biryani & Curries in India',
    seoDescription:
      'Top-reviewed terracotta clay biryani handis with lids on Amazon.in—authentic slow-cooking aroma at budget prices.',
    keywords: ['clay handi pot biryani', 'mitti handi cooking india', 'champaran handi pot'],
    headline: 'Best Earthen Clay Biryani & Champaran Handi Pots',
    intro:
      'Terracotta clay handis retain gentle radiant heat for slow Awadhi dum biryani, dal makhani, and Champaran curries without metallic reactivity.',
    productId: 'clay-handi-biryani-pot',
    buyingChecklist: [
      'Choose pre-seasoned clay handis with a snug lid for dum sealing',
      'Soak new unglazed clay pots in water for 12–24 hours before first stovetop use',
      'Always cook on low-to-medium heat or use a heat-diffusing tawa underneath',
    ],
    faqs: [
      {
        q: 'Can clay handis be used on modern gas stoves?',
        a: 'Yes—after initial soaking and seasoning, cook over low-to-medium flame and avoid sudden thermal shock from cold water while hot.',
      },
    ],
  },
  {
    slug: 'best-digital-kitchen-scale-india',
    audience: 'b2b',
    seoTitle: 'Best Digital Kitchen Weighing Scale Under ₹400 in India | The Cloud Kitchen',
    seoDescription:
      'Highest-reviewed 10 kg digital kitchen weighing scales on Amazon.in to stop over-portioning and protect cloud kitchen margins.',
    keywords: ['digital kitchen weighing scale under 400', 'cloud kitchen portion scale', '10kg food scale india'],
    headline: 'Best 10 kg Digital Kitchen Scales for Portion Control (Under ₹400)',
    intro:
      'Eyeballing 500g biryani or curry portions often over-packs by 50–70g, silently burning 6%–9% of kitchen profits. A 1g-accurate digital scale pays for itself on day one.',
    productId: 'digital-weighing-scale',
    buyingChecklist: [
      'Pick 10 kg max capacity with 1g readability and Tare (zero-out container) button',
      'Stainless steel top wipes clean quickly during busy lunch prep',
      'Check for bright backlit LCD display and included AAA batteries',
    ],
    faqs: [
      {
        q: 'Why does a ₹350 weighing scale matter for a small home kitchen?',
        a: 'Consistent 150g dal and 500g biryani portions eliminate customer complaints about small boxes while keeping your monthly food cost under 35%.',
      },
    ],
  },
  {
    slug: 'best-cloud-kitchen-packaging-containers',
    audience: 'b2b',
    seoTitle: 'Best Leak-Proof Food Delivery Packaging Containers (Bulk PP-5 India)',
    seoDescription:
      'Compare 4★+ top-reviewed 500ml & 750ml leak-proof microwave-safe food containers on Amazon.in at lowest per-box rates.',
    keywords: ['food delivery containers wholesale india', '500ml microwave safe box', 'cloud kitchen packaging'],
    headline: 'Best Leak-Proof Microwave-Safe Food Containers for Delivery Kitchens',
    intro:
      'Spilled dal or gravy inside a delivery bag is the #1 reason customers request refunds. Virgin PP-5 containers with snap-fit lids keep curries sealed and reheatable.',
    productId: 'leak-proof-containers',
    buyingChecklist: [
      'Verify food-grade virgin PP-5 (BPA-free, microwave-safe) stamping',
      'Buy 500ml for curries/dal and 750ml rectangular boxes for biryani/thali bowls',
      'Pair with tamper-evident delivery seal stickers for instant buyer trust',
    ],
    faqs: [
      {
        q: 'What container sizes cover 90% of an Indian cloud kitchen menu?',
        a: 'Stocking 250ml (raita/chutney), 500ml (dal/sabzi), and 750ml (biryani/rice bowls) handles almost every North and South Indian menu item.',
      },
    ],
  },
  {
    slug: 'best-thermal-kot-printer-restaurant',
    audience: 'b2b',
    seoTitle: 'Best 58mm Bluetooth Thermal KOT & Billing Printer in India | The Cloud Kitchen',
    seoDescription:
      'Top-reviewed 58mm Bluetooth thermal receipt printers on Amazon.in for cloud kitchens, tiffin services, and zero-ink KOT slips.',
    keywords: ['58mm bluetooth thermal printer india', 'kot printer cloud kitchen', 'pos receipt printer'],
    headline: 'Best 58mm Bluetooth Thermal KOT & Delivery Slip Printers',
    intro:
      'Inkless Bluetooth thermal printers pair directly with Android phones or tablets to print clean Kitchen Order Tickets (KOT) and customer bills in seconds.',
    productId: 'thermal-kot-printer',
    buyingChecklist: [
      'Confirm Android Bluetooth + USB support and standard 58mm thermal paper roll compatibility',
      'Zero ink cartridges needed—only low-cost ₹25–₹35 thermal paper rolls',
      'Look for rechargeable battery models so power cuts never halt dispatch',
    ],
    faqs: [
      {
        q: 'Do 58mm thermal printers need ink or toner refills?',
        a: 'No—thermal printers use heat-sensitive paper rolls, keeping ongoing printing costs under ₹0.20 per slip.',
      },
    ],
  },
  {
    slug: 'best-electric-kettle-hostel-office-india',
    audience: 'b2c',
    seoTitle: 'Best 1.5L Stainless Steel Electric Kettle in India (4★+ Under ₹800)',
    seoDescription:
      'Compare 4★+ top-reviewed 1.5L stainless steel electric kettles in India for tea, coffee, boiling water, and hostel cooking at lowest Amazon.in rates.',
    keywords: ['best electric kettle under 800 india', '1.5l stainless steel kettle', 'hostel electric kettle'],
    headline: 'Best 1.5L Stainless Steel Electric Kettles (4★+ Under ₹800)',
    intro:
      'A 1500W stainless steel electric kettle with auto cut-off boils 1.5L of water in minutes for winter tea, coffee, oats, and hostel snacks while consuming minimal electricity.',
    productId: 'electric-kettle-steel',
    buyingChecklist: [
      'Choose 304 stainless steel interior with concealed heating element for easy cleaning',
      'Verify 1500W power rating, auto shut-off, and boil-dry safety protection',
      'Pick a 360-degree cordless swivel base with a cool-touch handle',
    ],
    faqs: [
      {
        q: 'Is a 1.5L electric kettle enough for a hostel room or small family?',
        a: 'Yes—1.5L comfortably makes 4–6 cups of tea/coffee or boils water for instant meals in under 4 minutes.',
      },
      {
        q: 'How do you clean mineral scale inside a stainless steel kettle?',
        a: 'Boil water with 1 tablespoon of white vinegar or lemon juice, let it sit 15 minutes, then rinse cleanly.',
      },
    ],
  },
  {
    slug: 'best-insulated-food-delivery-bag-india',
    audience: 'b2b',
    seoTitle: 'Best Insulated Thermal Food Delivery Bag in India (Under ₹1,000) | The Cloud Kitchen',
    seoDescription:
      'Compare 4★+ top-reviewed waterproof thermal food delivery bags on Amazon.in for cloud kitchens and tiffin services to keep meals hot for 45+ minutes.',
    keywords: [
      'insulated food delivery bag india',
      'thermal tiffin delivery bag',
      'cloud kitchen hot delivery bag under 1000',
    ],
    headline: 'Best Waterproof Insulated Thermal Food Delivery Bags (Under ₹1,000)',
    intro:
      'During chilly winter months and peak office lunch rushes, lukewarm curries or cold rotis quickly hurt repeat tiffin renewals. A foil-lined, foam-padded thermal bag keeps 6–10 meal boxes or steel tiffins hot for 45+ minutes on neighborhood runs.',
    productId: 'insulated-delivery-bag',
    buyingChecklist: [
      'Choose thick EPE foam padding with a wipeable aluminium-foil thermal lining to lock in heat',
      'Look for waterproof outer fabric (600D polyester or nylon) and heavy-duty dual zippers for monsoon and winter runs',
      'Check internal dimensions (e.g., 30L–42L) and a removable rigid base board so 500ml/750ml curry boxes stay upright',
    ],
    faqs: [
      {
        q: 'How long does an insulated thermal delivery bag keep Indian tiffins hot?',
        a: 'A foil-lined foam-insulated bag retains serving heat for 45 to 60 minutes in transit—especially when paired with sealed PP-5 containers or steel tiffin carriers.',
      },
      {
        q: 'What capacity thermal bag is best for a home cloud kitchen or tiffin route?',
        a: 'A 30L to 40L bag comfortably fits 6 to 10 stacked tiffin boxes or biryani handis upright on a bike or scooter without crushing lower containers.',
      },
      {
        q: 'How do you keep a thermal delivery bag odor-free between lunch and dinner slots?',
        a: 'Wipe the inner aluminium-foil lining with a mild food-safe sanitizer cloth after every shift and leave the zipper open for 15 minutes to air dry completely.',
      },
    ],
  },
];

export function getBuyerPickBySlug(slug: string): BuyerPickGuide | undefined {
  return BUYER_PICK_GUIDES.find((g) => g.slug === slug);
}

export function getProductForGuide(guide: BuyerPickGuide): AmazonProductPick | undefined {
  return ALL_AMAZON_PICKS.find((p) => p.id === guide.productId);
}

export interface AutoSeoTrendPulse {
  updatedAtIst: string;
  seasonKeywords: string[];
  extractedTopics: string[];
  trendingSearchLinks: { label: string; href: string }[];
}

const STOPWORDS = new Set([
  'about', 'after', 'again', 'among', 'being', 'could', 'every', 'first', 'found',
  'from', 'india', 'indian', 'market', 'more', 'most', 'near', 'news', 'over',
  'price', 'prices', 'says', 'should', 'since', 'some', 'such', 'than', 'that',
  'their', 'there', 'these', 'they', 'this', 'those', 'under', 'using', 'what',
  'when', 'where', 'which', 'while', 'with', 'your', 'will', 'how', 'why',
]);

function extractKeywordsFromHeadlines(items: LiveNewsItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const words = item.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
    for (const word of words) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word]) => word);
}

function getSeasonalKeywords(monthIndex: number, audience: 'b2c' | 'b2b'): string[] {
  if (audience === 'b2b') {
    return ['fssai basic registration', 'cloud kitchen packaging', 'kitchen weighing scale', 'thermal kot printer'];
  }
  if (monthIndex >= 11 || monthIndex <= 2) {
    return ['winter cookware india', 'air fryer deals', 'insulated steel tiffin', 'cast iron tawa'];
  }
  if (monthIndex >= 3 && monthIndex <= 6) {
    return ['summer tiffin box', 'mixer grinder deals', 'glass fridge storage', 'airtight spice jars'];
  }
  return ['festive biryani handi', 'air fryer snacks', 'stainless steel cookware', 'leak proof lunch box'];
}

/**
 * Automated hourly SEO trend & keyword pulse derived from live Google News India RSS
 * plus seasonal Indian shopping intent—zero external AI API key required.
 */
export async function getAutoSeoPulse(audience: 'b2c' | 'b2b'): Promise<AutoSeoTrendPulse> {
  const { monthIndex } = getIstDateInfo();
  const feed = audience === 'b2b' ? await getPartnerIndustryFeed() : await getConsumerFoodFeed();
  const extractedTopics = extractKeywordsFromHeadlines(feed.items);
  const seasonKeywords = getSeasonalKeywords(monthIndex, audience);

  const trendingSearchLinks = seasonKeywords.map((kw) => ({
    label: `4★+ ${kw.replace(/\b\w/g, (c) => c.toUpperCase())}`,
    href: buildAmazonSearchUrl(kw, 'review-rank'),
  }));

  return {
    updatedAtIst: feed.fetchedAtIst,
    seasonKeywords,
    extractedTopics,
    trendingSearchLinks,
  };
}
