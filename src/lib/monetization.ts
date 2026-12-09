/**
 * Monetization & Amazon.in Associates Configuration
 * Both thecloudkitchen.online (Customers) and rasoi.online (Businesses) share the same Affiliate ID.
 * Links target 4★+ rated, highest-reviewed & lowest-price Amazon.in picks for maximum shopper trust.
 */

export const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-9114751086082776';
export const ADSENSE_SLOT_BANNER = process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER || '';
export const ADSENSE_SLOT_INLINE = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || '';
export const AMAZON_AFFILIATE_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG || 'itisha001063-21';
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@thecloudkitchen.online';

export type AmazonSortMode = 'review-rank' | 'price-asc-rank';

export interface AmazonProductPick {
  id: string;
  audience: 'b2c' | 'b2b' | 'both';
  name: string;
  category:
    | 'Cookware & Appliances'
    | 'Tiffin & Storage'
    | 'Pantry Staples'
    | 'Equipment'
    | 'Packaging'
    | 'Operations'
    | 'Hygiene';
  badge: string;
  description: string;
  whyItMatters: string;
  searchQuery: string;
}

/**
 * Builds an Amazon.in search link tagged with the shared Affiliate ID,
 * filtered to 4★ & Up customer ratings (p_72:1318476031) and sorted by
 * highest reviews (review-rank) or lowest price (price-asc-rank).
 */
export function buildAmazonSearchUrl(
  query: string,
  sort: AmazonSortMode = 'review-rank'
): string {
  const params = new URLSearchParams({
    k: query,
    rh: 'p_72:1318476031',
    s: sort,
  });
  const tag = AMAZON_AFFILIATE_TAG.trim();
  if (tag) {
    params.set('tag', tag);
  }
  return `https://www.amazon.in/s?${params.toString()}`;
}

/**
 * CUSTOMER PAGE PICKS (thecloudkitchen.online) — Highest-reviewed, lowest-cost home essentials
 */
export const HOME_KITCHEN_AMAZON_PICKS: AmazonProductPick[] = [
  {
    id: 'steel-tiffin-carrier',
    audience: 'both',
    name: '4-Compartment Stainless Steel Leak-Proof Lunch Box',
    category: 'Tiffin & Storage',
    badge: '4★+ Most Reviewed · Budget Pick',
    description: 'Top-reviewed BPA-free steel tiffin with airtight lock lid for students and office commuters.',
    whyItMatters: 'High repeat orders, zero plastic smell, and beats daily ₹200+ delivery fees.',
    searchQuery: 'stainless steel 4 compartment lunch box leak proof under 600',
  },
  {
    id: 'cast-iron-tawa-kadhai',
    audience: 'b2c',
    name: 'Pre-Seasoned Heavy Cast Iron Roti Tawa (Value Pick)',
    category: 'Cookware & Appliances',
    badge: '4★+ Bestseller · Low Price',
    description: 'Long-lasting chemical-free iron roti & dosa tawa with thousands of verified Indian buyer reviews.',
    whyItMatters: 'Zero Teflon flaking and crisp rotis/parathas on everyday gas stoves.',
    searchQuery: 'cast iron roti tawa pre seasoned under 800',
  },
  {
    id: 'airtight-masala-box',
    audience: 'b2c',
    name: '7-Cup Stainless Steel Masala Dabba (Budget Bestseller)',
    category: 'Tiffin & Storage',
    badge: '4★+ High Reviews · Under ₹500',
    description: 'Rust-proof mirror-finish spice box with clear lid and spoon—one of India’s most reviewed kitchen staples.',
    whyItMatters: 'Keeps daily haldi, jeera, mirch, and garam masala dry and aromatic.',
    searchQuery: 'stainless steel masala box 7 containers under 500',
  },
  {
    id: 'glass-meal-containers',
    audience: 'b2c',
    name: 'Airtight Food Storage & Meal-Prep Containers Set',
    category: 'Tiffin & Storage',
    badge: '4★+ Value Pack',
    description: 'Leak-proof fridge & microwave-safe storage box set for leftover dal, sabzi, and batch meal prep.',
    whyItMatters: 'Stops fridge odor and keeps weekly prepped meals fresh for 4–5 days.',
    searchQuery: 'airtight food storage containers set kitchen under 700',
  },
  {
    id: 'heavy-mixer-grinder',
    audience: 'b2c',
    name: 'Value 500W–750W Mixer Grinder (3 Stainless Jars)',
    category: 'Cookware & Appliances',
    badge: '4★+ Top Rated Value',
    description: 'High-rated budget mixer grinder with overload protector for chutneys, dosa batter, and spices.',
    whyItMatters: 'Saves ₹30–₹50 per meal over packaged ginger-garlic and curry pastes.',
    searchQuery: 'mixer grinder 3 jars 500w 750w bestseller',
  },
  {
    id: 'digital-air-fryer',
    audience: 'b2c',
    name: 'Budget Air Fryer (4L–5L) for Oil-Free Snacks & Litti',
    category: 'Cookware & Appliances',
    badge: '4★+ Lowest Price Pick',
    description: 'Popular 4L+ basket air fryer for samosas, roasted litti, paneer tikka, and French fries.',
    whyItMatters: 'Cuts cooking oil usage by up to 80% with crispy everyday results.',
    searchQuery: 'air fryer 4 litre india bestseller low price',
  },
  {
    id: 'electric-kettle-steel',
    audience: 'b2c',
    name: '1.5L Stainless Steel Electric Kettle (Auto Cut-Off)',
    category: 'Cookware & Appliances',
    badge: '4★+ Most Reviewed · Under ₹800',
    description: '1500W stainless-steel electric kettle for fast boiling water, tea, coffee, and hostel meals.',
    whyItMatters: 'One of Amazon India’s highest-reviewed everyday budget appliances for students and homes.',
    searchQuery: 'stainless steel electric kettle 1.5 litre bestseller under 800',
  },
  {
    id: 'clay-handi-biryani-pot',
    audience: 'b2c',
    name: 'Earthen Clay Biryani & Dal Handi Pot with Lid',
    category: 'Cookware & Appliances',
    badge: '4★+ Budget Traditional',
    description: 'Authentic handmade terracotta cooking handi for Awadhi dum biryani and slow-cooked curries.',
    whyItMatters: 'Delivers traditional slow-cooked aroma at an affordable under-₹500 price point.',
    searchQuery: 'clay handi pot with lid for biryani cooking under 600',
  },
  {
    id: 'aged-basmati-ghee-combo',
    audience: 'b2c',
    name: 'Aged Long-Grain Basmati Rice & Daily Staples (Value Bag)',
    category: 'Pantry Staples',
    badge: '4★+ Repeat Pantry Buy',
    description: 'Top-reviewed 5 kg long-grain basmati rice packs with fast doorstep delivery.',
    whyItMatters: 'Every household restocks rice, dal, and ghee monthly—great value in bulk.',
    searchQuery: 'basmati rice 5kg bestseller lowest price',
  },
];

/**
 * BUSINESS PAGE PICKS (rasoi.online) — Highest-reviewed, lowest-cost cloud kitchen & tiffin supplies
 */
export const KITCHEN_GEAR_ITEMS: AmazonProductPick[] = [
  {
    id: 'digital-weighing-scale',
    audience: 'both',
    name: '10 kg Digital Kitchen Weighing Scale (Budget Bestseller)',
    category: 'Equipment',
    badge: '4★+ Top Reviewed · Under ₹400',
    description: 'India’s highest-reviewed 1g-accurate digital kitchen scale for portion control.',
    whyItMatters: 'Protects per-plate profit margins immediately for under ₹400.',
    searchQuery: 'digital kitchen weighing scale 10kg under 400',
  },
  {
    id: 'leak-proof-containers',
    audience: 'b2b',
    name: '500ml / 750ml Leak-Proof Food Delivery Containers (Pack of 50)',
    category: 'Packaging',
    badge: '4★+ Lowest Cost/Box',
    description: 'BPA-free PP-5 microwave-safe food boxes with tight lids—highly rated by Indian tiffin kitchens.',
    whyItMatters: 'Low per-unit packaging cost with zero curry spills in transit.',
    searchQuery: 'disposable food containers 500ml pack of 50 with lid',
  },
  {
    id: 'hygiene-starter-pack',
    audience: 'b2b',
    name: 'Disposable Hairnets & Food-Grade Gloves (100-Pack Combo)',
    category: 'Hygiene',
    badge: '4★+ Lowest Rate · FSSAI Ready',
    description: 'Ultra-low-cost bouffant caps, food gloves, and kitchen aprons for FSSAI Schedule 4 compliance.',
    whyItMatters: 'Keeps food safe and passes FSSAI hygiene checks at minimal cost.',
    searchQuery: 'disposable hairnets food gloves 100 pack under 350',
  },
  {
    id: 'packaging-butter-paper',
    audience: 'both',
    name: 'Food-Grade Roti Wrapping Butter Paper Roll (Value Pack)',
    category: 'Packaging',
    badge: '4★+ High Reviews · Under ₹300',
    description: 'Breathable greaseproof wrapping rolls that keep rotis and parathas soft without foil sogginess.',
    whyItMatters: 'Costs pennies per order and improves customer delivery ratings.',
    searchQuery: 'food wrapping butter paper roll roti under 300',
  },
  {
    id: 'tamper-evident-seals',
    audience: 'b2b',
    name: 'Tamper-Evident "Packed Fresh" Delivery Seal Stickers (Roll)',
    category: 'Packaging',
    badge: '4★+ Budget Branding',
    description: 'High-adhesive security seal labels for takeaway bags and biryani boxes.',
    whyItMatters: 'Boosts buyer confidence in direct deliveries for under ₹1/order.',
    searchQuery: 'tamper evident food packaging seal stickers roll under 350',
  },
  {
    id: 'thermal-kot-printer',
    audience: 'b2b',
    name: '58mm Bluetooth Thermal Receipt & KOT Printer (Value Model)',
    category: 'Operations',
    badge: '4★+ Top Business Pick',
    description: 'Compact inkless thermal printer with thousands of reviews for quick kitchen order tickets.',
    whyItMatters: 'Zero ink cartridge cost—only uses cheap thermal paper rolls.',
    searchQuery: '58mm bluetooth thermal receipt printer india lowest price',
  },
  {
    id: 'insulated-delivery-bag',
    audience: 'b2b',
    name: 'Waterproof Insulated Thermal Food Delivery Bag',
    category: 'Packaging',
    badge: '4★+ Value Delivery Gear',
    description: 'Foil-lined courier bag built to keep 6–10 tiffins or handis hot during neighborhood runs.',
    whyItMatters: 'Retains heat for 45+ minutes so repeat direct orders stay high.',
    searchQuery: 'insulated food delivery bag thermal waterproof under 1000',
  },
  {
    id: 'commercial-induction',
    audience: 'b2b',
    name: 'High-Wattage Induction Cooktop (2000W–2200W Value Pick)',
    category: 'Equipment',
    badge: '4★+ Fuel Saver',
    description: 'Fast-boiling push-button induction cooktop—budget backup when commercial LPG runs low.',
    whyItMatters: 'Lowers daily boiling and tadka energy bills.',
    searchQuery: 'induction cooktop 2000w bestseller low price',
  },
  {
    id: 'acrylic-qr-standee',
    audience: 'b2b',
    name: 'A5 / A6 Acrylic Tabletop QR Menu Standee Holder',
    category: 'Operations',
    badge: '4★+ Budget Display',
    description: 'Clear L-shape acrylic stand for printed menu & UPI QR cards.',
    whyItMatters: 'Low-cost counter display for pickup and takeaway orders.',
    searchQuery: 'acrylic table standee holder a5 menu under 400',
  },
  {
    id: 'digital-food-thermometer',
    audience: 'b2b',
    name: 'Instant-Read Digital Kitchen Food Thermometer (Under ₹300)',
    category: 'Hygiene',
    badge: '4★+ Lowest Rate',
    description: 'Stainless probe thermometer for checking oil, biryani, and safe >60°C holding heat.',
    whyItMatters: 'Helps maintain consistent food safety temperatures on a tiny budget.',
    searchQuery: 'digital kitchen food thermometer probe under 300',
  },
  {
    id: 'heavy-mixer-grinder-b2b',
    audience: 'b2b',
    name: 'Heavy-Duty 750W–1000W Commercial Masala Mixer Grinder',
    category: 'Equipment',
    badge: '4★+ Batch Prep',
    description: 'High-torque grinder for bulk onion-tomato gravy bases, chutneys, and spice blends.',
    whyItMatters: 'Handles daily 25–80 order prep without overheating.',
    searchQuery: '750w 1000w heavy duty mixer grinder india bestseller',
  },
  {
    id: 'steel-tiffin-carrier-b2b',
    audience: 'b2b',
    name: '4-Compartment Steel Tiffin Carriers (Multi-Pack Value)',
    category: 'Packaging',
    badge: '4★+ Reusable Tiffin',
    description: 'Durable leak-proof steel tiffin sets for monthly office and student meal subscribers.',
    whyItMatters: 'Eliminates recurring disposable box expenses for regular tiffin plans.',
    searchQuery: 'stainless steel 4 compartment tiffin box value pack',
  },
];

export const ALL_AMAZON_PICKS: AmazonProductPick[] = [
  ...HOME_KITCHEN_AMAZON_PICKS,
  ...KITCHEN_GEAR_ITEMS.filter(
    (item) => !HOME_KITCHEN_AMAZON_PICKS.some((h) => h.id === item.id)
  ),
];
