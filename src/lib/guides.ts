export interface CulinaryGuide {
  slug: string;
  title: string;
  subtitle: string;
  category: 'Home Food' | 'Business Guide' | 'Regional Specialty' | 'Compliance';
  readTime: string;
  updatedAt: string;
  avgHomemadeCost: string;
  avgDeliveryCost: string;
  intro: string;
  highlights: string[];
  sections: {
    heading: string;
    body: string[];
    tip?: string;
  }[];
  recommendedGearIds: string[];
}

export const CULINARY_GUIDES: CulinaryGuide[] = [
  {
    slug: 'ghar-ki-thali-cost-and-menu-guide',
    title: 'Homestyle North Indian Thali: Ideal Portioning, Nutrition & Cost Breakdown',
    subtitle: 'Why a balanced 4-compartment dal-roti-sabzi thali beats delivery markups on both health and wallet.',
    category: 'Home Food',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    avgHomemadeCost: '₹55 – ₹75',
    avgDeliveryCost: '₹190 – ₹280',
    intro:
      'A classic North Indian Ghar Ki Thali—two seasonal sabzis or dal makhani, four whole-wheat tawa rotis, steamed jeera rice, raita, and salad—remains India’s most reliable everyday meal. Understanding real ingredient ratios helps families save money and helps tiffin cooks price meals sustainably.',
    highlights: [
      'Standard balanced portion: 150g dal, 140g dry sabzi, 4 phulkas (120g atta), 150g cooked rice, 100g curd',
      'Average home ingredient + LPG cost ranges between ₹55 and ₹75 per plate in Tier-2 and metro cities',
      'Switching 20 lunches/month from app delivery to home prep or direct tiffins saves ₹3,000+ monthly',
    ],
    sections: [
      {
        heading: '1. Real Cost Breakdown of a Everyday Thali',
        body: [
          'Most restaurant and aggregator thalis priced at ₹220–₹280 carry packaging, platform commissions (22%–30%), GST, and delivery surcharges. At home or in a lean neighborhood tiffin kitchen, raw material costs for fresh seasonal vegetables, toor/moong dal, wheat flour, cold-pressed mustard oil or desi ghee, and spices average ₹45–₹60 per meal.',
          'Adding ₹8–₹12 for LPG/induction fuel and ₹10–₹14 if packed in a 4-compartment leak-proof meal tray keeps total cost well under ₹85—leaving healthy savings for families and clean margins for home chefs.',
        ],
        tip: 'Weighing cooked dal (150g) and sabzi (140g) with a digital kitchen scale prevents over-portioning and keeps calorie intake consistent around 650–750 kcal.',
      },
      {
        heading: '2. Rotating Weekly Menus Without Ingredient Waste',
        body: [
          'The secret to zero-spoilage homestyle cooking is a 6-day rotational sabzi matrix paired with staple dals (yellow dal tadka, rajma, chole, kadhi pakora). Buying dry staples in bulk while sourcing greens every 48 hours cuts kitchen waste by up to 25%.',
        ],
      },
      {
        heading: '3. Keeping Rotis Soft During Delivery or Office Commutes',
        body: [
          'Allow rotis to cool for 60 seconds on a wire rack before wrapping in breathable food-grade butter paper or parchment instead of direct aluminum foil—this stops steam condensation from turning phulkas soggy.',
        ],
      },
    ],
    recommendedGearIds: ['steel-tiffin-carrier', 'digital-weighing-scale', 'leak-proof-containers'],
  },
  {
    slug: 'awadhi-dum-biryani-portion-costing',
    title: 'Clay Handi Dum Biryani: Authentic Ratios, Fuel Cost & Portion Guide',
    subtitle: 'How aged basmati, saffron milk, and slow dum sealing affect yield, aroma, and per-plate pricing.',
    category: 'Regional Specialty',
    readTime: '6 min read',
    updatedAt: 'December 2026',
    avgHomemadeCost: '₹110 – ₹145',
    avgDeliveryCost: '₹320 – ₹450',
    intro:
      'Authentic Awadhi and Hyderabadi dum biryani relies on layering 70%-parboiled aged basmati rice over marinated meat or paneer/jackfruit, sealing with atta dough, and finishing on gentle heat (dum). Because rice expands 2.5x–3x by weight when cooked properly, accurate batch costing makes a massive difference.',
    highlights: [
      'Standard 500g biryani portion uses ~130g raw aged basmati + 160g–180g protein + whole spices & ghee',
      'Earthenware clay handis retain heat longer and impart subtle earthy aroma without metallic aftertaste',
      'Always pair rich dum biryani with burhani/mint raita and mirchi ka salan for balanced acidity',
    ],
    sections: [
      {
        heading: '1. Rice-to-Protein Ratio That Actually Satisfies',
        body: [
          'A frequent complaint with commercial biryani is either dry, under-spiced rice or too little protein. The benchmark homemade ratio is 1:1.25 by raw weight (for example, 1 kg aged long-grain basmati rice paired with 1.25 kg marinated chicken/mutton or 1 kg marinated paneer/soya chunks).',
          'Soaking basmati for 40–45 minutes before boiling with bay leaf, green cardamom, shahi jeera, and salt gives extra-long, unbroken grains.',
        ],
        tip: 'Keep a digital kitchen scale handy to verify 500g or 750g portion packs so every bowl gets balanced rice and masala layers.',
      },
      {
        heading: '2. Why Slow Dum Beats High-Flame Reheating',
        body: [
          'Once layered in a heavy-bottomed handi with fried birista onions, mint, and saffron-infused warm milk, place the sealed pot on a heavy iron tawa over low flame for 18–22 minutes. The tawa diffuses heat evenly so the bottom layer caramelizes gently without scorching.',
        ],
      },
    ],
    recommendedGearIds: ['digital-weighing-scale', 'leak-proof-containers', 'insulated-delivery-bag'],
  },
  {
    slug: 'satvik-jain-kitchen-standards',
    title: 'Pure Satvik & Jain Kitchen Preparation: Zero-Onion, Zero-Garlic Rules',
    subtitle: 'Essential kitchen segregation, spice alternatives, and hygiene standards for Satvik and Jain meals.',
    category: 'Home Food',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    avgHomemadeCost: '₹65 – ₹90',
    avgDeliveryCost: '₹220 – ₹340',
    intro:
      'True Satvik and Jain cooking goes far beyond simply skipping onion and garlic—it demands dedicated utensils, avoidance of root vegetables (potato, carrot, ginger) in strict Jain menus, and fresh, minimally processed ingredients prepared the same day.',
    highlights: [
      'Use separate prep knives, chopping boards, and kadhais exclusively for no-onion-no-garlic cooking',
      'Build rich gravy body using soaked cashews, melon seeds (magaj), tomato puree, and hing (asafoetida)',
      'Cold-pressed groundnut oil or A2 cow ghee preserves subtle spice aromatics in Satvik meals',
    ],
    sections: [
      {
        heading: '1. Creating Rich Gravies Without Onion or Garlic',
        body: [
          'Many kitchens struggle to make paneer or kofta gravies taste full-bodied without an onion-garlic base. A paste of blanched tomatoes, soaked melon seeds, cashews, green cardamom, roasted cumin, and a pinch of quality asafoetida tempered in warm ghee produces a velvety, aromatic gravy.',
        ],
      },
      {
        heading: '2. Avoiding Cross-Contamination in Shared Kitchens',
        body: [
          'If you prepare both regular and Jain meals, color-coded cutting boards, separate ladles, and clearly labeled airtight spice jars are essential. Washing surfaces thoroughly and prepping Satvik batches first in the morning keeps trust intact.',
        ],
        tip: 'Always clearly label Jain (no root vegetables) vs. Swaminarayan/No-Onion-Garlic menus separately so diners know exactly what is inside.',
      },
    ],
    recommendedGearIds: ['hygiene-starter-pack', 'steel-tiffin-carrier', 'tamper-evident-seals'],
  },
  {
    slug: 'bihari-champaran-handi-litti-guide',
    title: 'Bihari Champaran Handi & Litti Chokha: Authentic Technique & Costing',
    subtitle: 'From sattu-stuffed whole-wheat littis to mustard-oil slow-cooked handi dishes.',
    category: 'Regional Specialty',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    avgHomemadeCost: '₹70 – ₹130',
    avgDeliveryCost: '₹240 – ₹390',
    intro:
      'Regional specialties from Bihar—especially slow-cooked Champaran-style handi preparations and roasted sattu litti with smoky baingan-aloo chokha—have surged in popularity across Indian metros and Tier-2 towns alike.',
    highlights: [
      'Roasted chana sattu mixed with ajwain, kalonji, pickle masala, mustard oil, and lemon gives litti its signature tang',
      'Kachi ghani (cold-pressed) mustard oil smoked lightly is non-negotiable for authentic chokha flavor',
      'Champaran handi cooks ingredients in their own juices inside a dough-sealed earthen pot on low heat',
    ],
    sections: [
      {
        heading: '1. Mastering Sattu Filling & Crisp-Tender Litti',
        body: [
          'Knead whole wheat flour slightly stiffer than regular roti dough with a touch of ghee and salt. For the filling, mix roasted gram flour (sattu) with finely chopped coriander, green chili, ginger, ajwain, kalonji, mango pickle oil, and salt. Roast slowly over charcoal, air fryer, or baati cooker, then dip hot littis in warm desi ghee.',
        ],
      },
      {
        heading: '2. Why Regional Menus Stand Out for Home Cooks',
        body: [
          'While hundreds of kitchens compete on generic butter chicken and Hakka noodles, authentic regional comfort food faces almost zero direct competition—allowing home cooks to earn higher repeat loyalty with simpler ingredient lists.',
        ],
      },
    ],
    recommendedGearIds: ['commercial-induction', 'digital-weighing-scale', 'tamper-evident-seals'],
  },
  {
    slug: 'start-home-cloud-kitchen-india-checklist',
    title: 'How to Start a Home Cloud Kitchen in India on a Lean Budget',
    subtitle: 'Practical step-by-step checklist: FSSAI Basic Registration, menu focus, direct ordering & margins.',
    category: 'Business Guide',
    readTime: '7 min read',
    updatedAt: 'December 2026',
    avgHomemadeCost: '₹3,000 – ₹8,000 setup',
    avgDeliveryCost: 'Save ₹50k+ vs dine-in',
    intro:
      'Unlike a dine-in restaurant that demands ₹10–₹25 lakh in deposits and interiors, a home-based cloud kitchen can launch cleanly for under ₹8,000 using existing appliances, an FSSAI Basic Registration (₹100/year), and a tight 6–10 item menu.',
    highlights: [
      'Start with FSSAI Basic Registration (Form A) on foscos.fssai.gov.in if annual turnover is under ₹12 lakh',
      'Keep your initial menu under 10 hero dishes sharing 70% common base ingredients',
      'Aim for 32%–38% food cost and build direct WhatsApp repeat orders alongside aggregator discovery',
    ],
    sections: [
      {
        heading: '1. Legal Basics Before Taking Your First Order',
        body: [
          'Every food business operator in India needs a 14-digit FSSAI registration or license before selling food. Home chefs with annual turnover under ₹12 lakh qualify for FSSAI Basic Registration, which costs ₹100 per year directly on the official FoSCoS portal (avoid middlemen charging ₹2,000–₹5,000!).',
        ],
        tip: 'Use our free FSSAI Eligibility & 14-Digit Analyzer on rasoi.online to check whether you need Basic Registration or a State License.',
      },
      {
        heading: '2. Protect Your Margins From Day One',
        body: [
          'Never copy dine-in restaurant pricing onto delivery apps without factoring in 25%–30% aggregator commission, packaging, and discounts. Run every dish through a profit calculator before publishing your menu.',
        ],
      },
    ],
    recommendedGearIds: ['thermal-kot-printer', 'digital-weighing-scale', 'hygiene-starter-pack'],
  },
  {
    slug: 'tiffin-service-pricing-and-packaging',
    title: 'Monthly Tiffin Service Pricing, Packaging & Retention Blueprint',
    subtitle: 'How to structure weekly/monthly meal plans for students and working professionals without burning out.',
    category: 'Business Guide',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    avgHomemadeCost: '₹2,400 – ₹3,200 / month',
    avgDeliveryCost: '₹4,500+ via daily apps',
    intro:
      'Subscription tiffin services deliver predictable morning/evening revenue and far lower customer acquisition costs than one-off orders—provided packaging, route batching, and menu variety are planned properly.',
    highlights: [
      'Batch cooking and single-window delivery slots (e.g., 12:30 PM lunch, 8:00 PM dinner) cut fuel/rider costs by 60%',
      'Reusable 4-compartment stainless steel tiffins save ₹300–₹450/customer/month vs single-use plastic boxes',
      'Allow 2–4 pause/skip credits per month to win long-term student and office renewals',
    ],
    sections: [
      {
        heading: '1. Pricing Monthly Plans Sustainably',
        body: [
          'If a 26-meal monthly lunch plan is priced at ₹2,800 (roughly ₹107/meal), raw ingredients and cooking fuel typically take ₹55–₹65, leaving ₹42–₹52 per meal for packaging, delivery, and kitchen profit. With 30 regular subscribers, that is predictable monthly cash flow without ad spend.',
        ],
      },
      {
        heading: '2. Zero-Leak Packaging Wins Renewals',
        body: [
          'Customers rarely cancel a tiffin service over a tiny price increase—they cancel over spilled dal, cold rotis, or repetitive potatoes every day. Investing in leak-proof containers or steel tiffins plus insulated bags pays for itself in month one.',
        ],
      },
    ],
    recommendedGearIds: ['steel-tiffin-carrier', 'insulated-delivery-bag', 'leak-proof-containers'],
  },
];

export function getGuideBySlug(slug: string): CulinaryGuide | undefined {
  return CULINARY_GUIDES.find((g) => g.slug === slug);
}
