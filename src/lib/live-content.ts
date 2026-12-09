export interface LiveNewsItem {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
}

export interface DailyDishSpotlight {
  title: string;
  region: string;
  seasonTag: string;
  homeCost: number;
  deliveryPrice: number;
  prepMinutes: number;
  summary: string;
  guideSlug: string;
}

export interface DailyChefTip {
  title: string;
  category: 'Margins' | 'FSSAI' | 'Packaging' | 'Direct Orders';
  impact: string;
  summary: string;
  toolHref: string;
  toolLabel: string;
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseRssItems(xml: string, limit = 6): LiveNewsItem[] {
  const items: LiveNewsItem[] = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];

  for (const block of itemMatches) {
    if (items.length >= limit) break;

    const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
    const rawLink = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '';
    const rawDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || '';
    const rawSource = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] || 'India News';

    let cleanTitle = decodeXmlEntities(rawTitle);
    const cleanSource = decodeXmlEntities(rawSource);
    const cleanLink = decodeXmlEntities(rawLink);

    // Google News appends " - Publisher" to titles; strip duplicate suffix
    if (cleanSource && cleanTitle.endsWith(` - ${cleanSource}`)) {
      cleanTitle = cleanTitle.slice(0, -(` - ${cleanSource}`.length)).trim();
    }

    if (!cleanTitle || !cleanLink) continue;

    let formattedDate = 'Today';
    if (rawDate) {
      const parsed = new Date(rawDate);
      if (!Number.isNaN(parsed.getTime())) {
        formattedDate = parsed.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          timeZone: 'Asia/Kolkata',
        });
      }
    }

    items.push({
      title: cleanTitle,
      link: cleanLink,
      source: cleanSource || 'News',
      publishedAt: formattedDate,
    });
  }

  return items;
}

async function fetchGoogleNewsRss(
  query: string,
  fallback: LiveNewsItem[],
  limit = 6,
  bypassCache = false
): Promise<{ items: LiveNewsItem[]; isLive: boolean; fetchedAtIst: string }> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`;
  const fetchedAtIst = getIstTimestampLabel();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      signal: controller.signal,
      ...(bypassCache ? { cache: 'no-store' as const } : { next: { revalidate: 3600 } }),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CloudKitchenHub/1.0)',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return { items: fallback, isLive: false, fetchedAtIst };
    }

    const xml = await res.text();
    const parsed = parseRssItems(xml, limit);
    if (parsed.length === 0) {
      return { items: fallback, isLive: false, fetchedAtIst };
    }

    return { items: parsed, isLive: true, fetchedAtIst };
  } catch {
    return { items: fallback, isLive: false, fetchedAtIst };
  }
}

export function getIstDateInfo(): { dateKey: string; dayIndex: number; monthIndex: number; displayDate: string } {
  const now = new Date();
  const istString = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
  const [y, m, d] = istString.split('-').map((n) => parseInt(n, 10));
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const displayDate = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  return {
    dateKey: istString,
    dayIndex: dayNumber,
    monthIndex: m,
    displayDate,
  };
}

export function getIstTimestampLabel(): string {
  return new Date().toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }) + ' IST';
}

const CONSUMER_FALLBACK_NEWS: LiveNewsItem[] = [
  {
    title: 'Seasonal Indian vegetables & dal prices ease across local mandis, lowering home thali costs',
    link: 'https://thecloudkitchen.online/guides/ghar-ki-thali-cost-and-menu-guide',
    source: 'Home Food Pulse',
    publishedAt: 'Today',
  },
  {
    title: 'Why home-style tiffin plans are replacing daily app orders for office-goers and students',
    link: 'https://thecloudkitchen.online/tools/tiffin-planner',
    source: 'Tiffin Trends India',
    publishedAt: 'Today',
  },
  {
    title: 'Regional comfort dishes like Litti Chokha and Satvik Thalis see rising search interest',
    link: 'https://thecloudkitchen.online/guides/bihari-champaran-handi-litti-guide',
    source: 'Culinary India',
    publishedAt: 'Today',
  },
];

const PARTNER_FALLBACK_NEWS: LiveNewsItem[] = [
  {
    title: 'FSSAI emphasizes mandatory 14-digit license display & hygiene audits for online food operators',
    link: 'https://rasoi.online/tools/fssai-checker',
    source: 'Food Safety India',
    publishedAt: 'Today',
  },
  {
    title: 'Independent cloud kitchens focus on direct WhatsApp repeat orders to offset 25–30% app commissions',
    link: 'https://rasoi.online/tools/profit-calculator',
    source: 'Kitchen Economics',
    publishedAt: 'Today',
  },
  {
    title: 'Leak-proof microwave-safe packaging & reusable steel tiffins gain traction among Indian kitchen brands',
    link: 'https://rasoi.online/gear',
    source: 'Rasoi Operations',
    publishedAt: 'Today',
  },
];

/**
 * Hourly live feed for thecloudkitchen.online (B2C food lovers, nutrition, grocery & recipes)
 */
export async function getConsumerFoodFeed(bypassCache = false) {
  return fetchGoogleNewsRss(
    '("Indian thali" OR "home cooked food" OR "food prices India" OR "Indian street food" OR "biryani") when:7d',
    CONSUMER_FALLBACK_NEWS,
    6,
    bypassCache
  );
}

/**
 * Hourly live feed for rasoi.online (B2B cloud kitchens, FSSAI, food delivery & restaurant business)
 */
export async function getPartnerIndustryFeed(bypassCache = false) {
  return fetchGoogleNewsRss(
    '("cloud kitchen India" OR "FSSAI" OR "Zomato Swiggy commission" OR "restaurant business India") when:7d',
    PARTNER_FALLBACK_NEWS,
    6,
    bypassCache
  );
}

const DAILY_DISH_SPOTLIGHTS: DailyDishSpotlight[] = [
  {
    title: 'Ghar Ki Dal Tadka, Jeera Aloo & 4 Tawa Rotis Thali',
    region: 'North India',
    seasonTag: 'Everyday Comfort',
    homeCost: 62,
    deliveryPrice: 225,
    prepMinutes: 30,
    summary: 'Balanced 680 kcal homestyle lunch with yellow toor dal, cumin-roasted baby potatoes, fresh curd, and phulkas.',
    guideSlug: 'ghar-ki-thali-cost-and-menu-guide',
  },
  {
    title: 'Slow-Sealed Awadhi Veg / Chicken Dum Biryani Handi',
    region: 'Lucknow & Hyderabad',
    seasonTag: 'Weekend Special',
    homeCost: 125,
    deliveryPrice: 360,
    prepMinutes: 50,
    summary: 'Long-grain aged basmati layered with saffron milk, whole spices, and mint raita—costs under ₹130 per generous bowl at home.',
    guideSlug: 'awadhi-dum-biryani-portion-costing',
  },
  {
    title: 'Pure Satvik Paneer-Cashew Gravy & Methi Thepla Meal',
    region: 'Gujarat & Pan-India',
    seasonTag: 'Zero Onion / Garlic',
    homeCost: 72,
    deliveryPrice: 250,
    prepMinutes: 35,
    summary: 'Silky tomato-melon-seed gravy tempered with hing and cow ghee paired with soft whole-wheat fenugreek flatbreads.',
    guideSlug: 'satvik-jain-kitchen-standards',
  },
  {
    title: 'Bihari Roasted Sattu Litti & Smoky Baingan Chokha',
    region: 'Bihar & Purvanchal',
    seasonTag: 'High-Fiber Classic',
    homeCost: 68,
    deliveryPrice: 245,
    prepMinutes: 40,
    summary: 'Nutritious spiced gram-flour stuffed wheat balls roasted golden and dipped in desi ghee with mustard-oil smoky mash.',
    guideSlug: 'bihari-champaran-handi-litti-guide',
  },
  {
    title: 'Rajma Chawal Bowl with Crisp Boondi Raita',
    region: 'Punjab & Delhi NCR',
    seasonTag: 'High-Protein Comfort',
    homeCost: 58,
    deliveryPrice: 210,
    prepMinutes: 35,
    summary: 'Slow-simmered red kidney beans in ginger-tomato masala served over steamed basmati—costs 72% less at home.',
    guideSlug: 'ghar-ki-thali-cost-and-menu-guide',
  },
  {
    title: 'Moong Dal Khichdi, Desi Ghee, Papad & Mango Pickle',
    region: 'Pan-India',
    seasonTag: 'Light Dinner',
    homeCost: 48,
    deliveryPrice: 185,
    prepMinutes: 20,
    summary: 'Gut-friendly one-pot comfort meal ready in 20 minutes for under ₹50 per serving.',
    guideSlug: 'tiffin-service-pricing-and-packaging',
  },
  {
    title: 'Sarson Ka Saag & Makki Roti with White Butter',
    region: 'North India Winter',
    seasonTag: 'Seasonal Pick',
    homeCost: 78,
    deliveryPrice: 275,
    prepMinutes: 45,
    summary: 'Iron-rich mustard and spinach greens tempered with garlic and ghee alongside crisp maize flatbreads.',
    guideSlug: 'ghar-ki-thali-cost-and-menu-guide',
  },
];

const DAILY_CHEF_TIPS: DailyChefTip[] = [
  {
    title: 'Weigh Every Biryani & Curry Pack to Save 6%–9% Food Cost',
    category: 'Margins',
    impact: '+₹4,500 / mo saved',
    summary: 'Eye-balling 500g biryani boxes often over-packs by 50–70g. Using a ₹400 digital scale locks consistent margins.',
    toolHref: '/tools/profit-calculator',
    toolLabel: 'Test in Profit Calculator',
  },
  {
    title: 'Slip a WhatsApp Reorder QR Card Inside Every Aggregator Bag',
    category: 'Direct Orders',
    impact: 'Save ~26% commission',
    summary: 'Convert first-time app buyers into direct neighborhood regulars by offering a simple WhatsApp menu QR standee.',
    toolHref: '/tools/qr-menu-maker',
    toolLabel: 'Make Free QR Card',
  },
  {
    title: 'Apply Directly on FoSCoS for ₹100/Yr FSSAI Basic Registration',
    category: 'FSSAI',
    impact: 'Save ₹2,000+ agent fees',
    summary: 'Home kitchens under ₹12 Lakh annual turnover only need Form A Basic Registration—never pay middlemen thousands for it.',
    toolHref: '/tools/fssai-checker',
    toolLabel: 'Check Your FSSAI Tier',
  },
  {
    title: 'Switch Regular Office Tiffin Subscribers to Reusable Steel Carriers',
    category: 'Packaging',
    impact: 'Cut ₹350/customer/mo',
    summary: 'Single-use plastic boxes cost ₹12–₹16/meal. Rotating two sets of 4-compartment steel tiffins pays back in 3 weeks.',
    toolHref: '/gear',
    toolLabel: 'See Tiffin & Pack Gear',
  },
  {
    title: 'Keep Your Launch Menu Under 10 Hero Dishes Sharing 70% Prep',
    category: 'Margins',
    impact: '-30% spoilage waste',
    summary: 'Overstuffed 40-item menus freeze inventory cash. Cross-utilize 2–3 base gravies across 8 high-margin combos.',
    toolHref: '/guides/start-home-cloud-kitchen-india-checklist',
    toolLabel: 'Read Startup Checklist',
  },
  {
    title: 'Cool Rotis for 60 Seconds Before Wrapping in Butter Paper',
    category: 'Packaging',
    impact: 'Higher repeat ratings',
    summary: 'Trapping steam directly in foil makes rotis chewy in 15 minutes. Parchment/butter paper keeps phulkas soft.',
    toolHref: '/guides/tiffin-service-pricing-and-packaging',
    toolLabel: 'Read Packaging Guide',
  },
  {
    title: 'Always Model 18% GST on Aggregator Commission Before Discounting',
    category: 'Margins',
    impact: 'Avoid negative orders',
    summary: 'A 25% commission actually costs 29.5% after 18% GST—plus packaging and promo burn. Price your dishes safely.',
    toolHref: '/tools/profit-calculator',
    toolLabel: 'Simulate Dish Margins',
  },
];

export function getDailyConsumerDishSpotlight(dayIndex: number): DailyDishSpotlight {
  return DAILY_DISH_SPOTLIGHTS[Math.abs(dayIndex) % DAILY_DISH_SPOTLIGHTS.length];
}

export function getDailyChefTip(dayIndex: number): DailyChefTip {
  return DAILY_CHEF_TIPS[Math.abs(dayIndex) % DAILY_CHEF_TIPS.length];
}
