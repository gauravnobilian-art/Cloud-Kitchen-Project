/**
 * Monetization & Affiliate Configuration
 * Supports Google AdSense, Amazon.in Associates, and direct sponsorship inquiries
 * with zero company registration or payment handling required.
 */

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';
export const ADSENSE_SLOT_BANNER = process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER || '';
export const ADSENSE_SLOT_INLINE = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || '';
export const AMAZON_AFFILIATE_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG || '';
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@thecloudkitchen.online';

export interface GearRecommendation {
  id: string;
  name: string;
  category: 'Equipment' | 'Packaging' | 'Operations' | 'Hygiene';
  priceRange: string;
  description: string;
  whyItMatters: string;
  searchQuery: string;
}

export function buildAmazonSearchUrl(query: string): string {
  const params = new URLSearchParams({ k: query });
  if (AMAZON_AFFILIATE_TAG.trim()) {
    params.set('tag', AMAZON_AFFILIATE_TAG.trim());
  }
  return `https://www.amazon.in/s?${params.toString()}`;
}

export const KITCHEN_GEAR_ITEMS: GearRecommendation[] = [
  {
    id: 'thermal-kot-printer',
    name: '58mm / 80mm Bluetooth Thermal Receipt Printer',
    category: 'Operations',
    priceRange: '₹1,800 – ₹3,500',
    description: 'Compact inkless thermal printer for instant KOT slips and customer delivery bills from your phone.',
    whyItMatters: 'Eliminates handwritten order mix-ups during lunch and dinner rush.',
    searchQuery: 'bluetooth thermal receipt printer 58mm billing india',
  },
  {
    id: 'digital-weighing-scale',
    name: 'Digital Kitchen Weighing Scale (10 kg)',
    category: 'Equipment',
    priceRange: '₹350 – ₹800',
    description: 'Stainless-steel platform precision scale accurate to 1g for portion control.',
    whyItMatters: 'Consistent 350g/500g biryani and curry portions protect your food cost margin.',
    searchQuery: 'digital kitchen weighing scale 10kg stainless steel',
  },
  {
    id: 'leak-proof-containers',
    name: 'Food-Grade Leak-Proof Microwave Safe Containers (500ml / 750ml)',
    category: 'Packaging',
    priceRange: '₹6 – ₹12 per unit (bulk)',
    description: 'Virgin PP-5 BPA-free containers for gravies, dal, and biryani with tight-fit lids.',
    whyItMatters: 'Prevents curry spills in transit—the #1 cause of negative home-kitchen ratings.',
    searchQuery: 'microwave safe disposable food containers 500ml bulk',
  },
  {
    id: 'commercial-induction',
    name: 'Heavy-Duty Commercial Induction Cooktop (2200W–3500W)',
    category: 'Equipment',
    priceRange: '₹3,500 – ₹7,500',
    description: 'Fast-heating induction stove ideal for boiling, tadka, and backup cooking when LPG runs low.',
    whyItMatters: 'Cuts per-dish fuel cost compared to non-subsidized commercial LPG cylinders.',
    searchQuery: 'commercial induction cooktop 3000w india',
  },
  {
    id: 'insulated-delivery-bag',
    name: 'Thermal Insulated Food Delivery Bag',
    category: 'Packaging',
    priceRange: '₹700 – ₹1,400',
    description: 'Foil-lined waterproof courier bag that keeps thalis and rotis warm for 45+ minutes.',
    whyItMatters: 'Hot delivery builds repeat direct WhatsApp customers without aggregator apps.',
    searchQuery: 'insulated thermal food delivery bag waterproof',
  },
  {
    id: 'hygiene-starter-pack',
    name: 'FSSAI Hygiene Kit: Disposable Hairnets, Aprons & Food Gloves',
    category: 'Hygiene',
    priceRange: '₹300 – ₹650',
    description: 'Essential food-handler safety kit aligned with FSSAI Schedule 4 hygiene guidelines.',
    whyItMatters: 'Mandatory for FSSAI Basic Registration inspections and customer trust.',
    searchQuery: 'disposable hairnets food grade gloves chef apron combo',
  },
  {
    id: 'tamper-evident-seals',
    name: 'Tamper-Evident Packaging Tape & "Freshly Packed" Stickers',
    category: 'Packaging',
    priceRange: '₹250 – ₹500',
    description: 'Security seal labels for delivery bags and boxes so customers know food wasn’t opened.',
    whyItMatters: 'Low-cost branding touch that boosts perceived hygiene and repeat orders.',
    searchQuery: 'tamper evident food delivery seal stickers roll',
  },
  {
    id: 'steel-tiffin-carrier',
    name: '4-Compartment Stainless Steel Leak-Proof Tiffin Boxes',
    category: 'Packaging',
    priceRange: '₹450 – ₹900 per set',
    description: 'Reusable steel lunchboxes for monthly office and student tiffin subscribers.',
    whyItMatters: 'Cuts monthly disposable plastic costs to near-zero for recurring tiffin plans.',
    searchQuery: '4 compartment stainless steel tiffin box leak proof',
  },
];
