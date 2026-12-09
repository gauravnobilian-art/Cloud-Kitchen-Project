'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CalendarDays, Check, Copy, IndianRupee, UtensilsCrossed } from 'lucide-react';
import AdSlot from '@/components/AdSlot';
import AmazonProductGrid from '@/components/AmazonProductGrid';
import { HOME_KITCHEN_AMAZON_PICKS } from '@/lib/monetization';

type DietStyle = 'north-veg' | 'satvik-jain' | 'high-protein' | 'bihari-comfort';

interface DayPlan {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
}

const WEEKLY_PLANS: Record<
  DietStyle,
  { label: string; costPerPlate: number; groceries: string[]; days: DayPlan[] }
> = {
  'north-veg': {
    label: 'North Indian Homestyle Veg',
    costPerPlate: 62,
    groceries: [
      'Whole wheat atta (5 kg) & basmati/sona masoori rice (2 kg)',
      'Toor dal, moong dal, rajma, kabuli chana',
      'Paneer (600g), curd, seasonal greens (palak, bhindi, gobhi, lauki)',
      'Desi ghee, mustard oil, cumin, turmeric, garam masala',
    ],
    days: [
      { day: 'Monday', breakfast: 'Aloo Poha & Masala Chai', lunch: 'Yellow Dal Tadka, Jeera Rice, Bhindi & 3 Rotis', dinner: 'Palak Paneer, 3 Phulkas & Onion Salad' },
      { day: 'Tuesday', breakfast: 'Moong Dal Chilla & Mint Chutney', lunch: 'Rajma Masala, Steamed Rice & Boondi Raita', dinner: 'Lauki Chana Dal & 3 Tawa Rotis' },
      { day: 'Wednesday', breakfast: 'Stuffed Gobhi Paratha & Curd', lunch: 'Kadhi Pakora, Jeera Rice & Aloo Jeera', dinner: 'Mix Veg Sabzi, Dal Fry & 3 Rotis' },
      { day: 'Thursday', breakfast: 'Vegetable Daliya', lunch: 'Chole Masala, Rice & Cucumber Raita', dinner: 'Matar Paneer & 3 Whole-Wheat Rotis' },
      { day: 'Friday', breakfast: 'Besan Chilla & Pickle', lunch: 'Dal Makhani (light), Jeera Rice & Salad', dinner: 'Aloo Matar Dry, Masoor Dal & 3 Rotis' },
      { day: 'Saturday', breakfast: 'Paneer Bhurji Sandwich / Toast', lunch: 'Veg Tehri / Pulao with Curd', dinner: 'Baingan Bharta, Dal Tadka & 3 Phulkas' },
      { day: 'Sunday', breakfast: 'Aloo Bedmi Poori or Masala Oats', lunch: 'Special Ghar Ki Thali (Paneer, Dal, Raita, Sweet)', dinner: 'Light Moong Khichdi & Desi Ghee' },
    ],
  },
  'satvik-jain': {
    label: 'Pure Satvik & Jain (No Onion / No Garlic)',
    costPerPlate: 68,
    groceries: [
      'Sharbati wheat atta, aged rice, moong & toor dal',
      'Fresh paneer, A2 cow ghee, cold-pressed groundnut oil',
      'Tomatoes, bottle gourd, ridge gourd, raw banana, capsicum',
      'Cashews, melon seeds (magaj), hing, jeera, saunf',
    ],
    days: [
      { day: 'Monday', breakfast: 'Sabudana Khichdi & Curd', lunch: 'Hing-Jeera Toor Dal, Lauki Sabzi & 3 Rotis', dinner: 'Cashew-Tomato Paneer, Rice & Phulkas' },
      { day: 'Tuesday', breakfast: 'Rava Idli & Coconut Chutney', lunch: 'Kadhi Pakora (no onion/garlic) & Rice', dinner: 'Tori (Ridge Gourd) Sabzi, Moong Dal & 3 Rotis' },
      { day: 'Wednesday', breakfast: 'Moong Sprouts & Poha', lunch: 'Raw Banana Kofta, Dal & 3 Rotis', dinner: 'Vegetable Daliya Khichdi & Ghee' },
      { day: 'Thursday', breakfast: 'Methi Thepla & Curd', lunch: 'Chana Dal Tadka, Bhindi & Rice', dinner: 'Shahi Paneer (Magaj Gravy) & 3 Rotis' },
      { day: 'Friday', breakfast: 'Sweet/Salted Daliya', lunch: 'Gujarati Dal, Rice & Cabbage-Peas Stir Fry', dinner: 'Dry Fruit Pulao & Cucumber Raita' },
      { day: 'Saturday', breakfast: 'Pesarattu Dosa & Chutney', lunch: 'Rajma (Jain-style Hing-Tomato) & Rice', dinner: 'Moong Dal Chilla & Mint Chutney' },
      { day: 'Sunday', breakfast: 'Paneer Paratha (No Onion) & Curd', lunch: 'Festive Satvik Thali (Kheer, Dal, Paneer, Puri)', dinner: 'Warm Haldi Milk & Light Khichdi' },
    ],
  },
  'high-protein': {
    label: 'High-Protein Home Tiffin Plan',
    costPerPlate: 88,
    groceries: [
      'Soya chunks, paneer/tofu, eggs or chicken breast (optional)',
      'Kabuli chana, black chana, rajma, moong sprouts',
      'Curd/Greek yogurt, oats, besan, peanuts',
      'Multi-grain atta, brown/basmati rice, olive/mustard oil',
    ],
    days: [
      { day: 'Monday', breakfast: '3-Egg / Paneer Bhurji & 2 Multigrain Toast', lunch: 'Soya Keema / Chicken Curry, Rice & Salad', dinner: 'Grilled Paneer Tikka, Dal & 2 Rotis' },
      { day: 'Tuesday', breakfast: 'Besan-Paneer Chilla', lunch: 'Rajma + Curd Bowl & Stir-Fried Greens', dinner: 'Tofu/Paneer Bhurji & 2 Multigrain Rotis' },
      { day: 'Wednesday', breakfast: 'Sprouted Moong Chaat & Peanuts', lunch: 'Chana Masala, Quinoa/Rice & Raita', dinner: 'Palak Paneer / Chicken Soup & 2 Rotis' },
      { day: 'Thursday', breakfast: 'Masala Oats with Roasted Seeds', lunch: 'Kadai Paneer / Egg Curry & 2 Rotis', dinner: 'Soya Pulao & High-Protein Curd Bowl' },
      { day: 'Friday', breakfast: 'Omelette / Moong Dal Chilla', lunch: 'Black Chana Curry, Rice & Cucumber Salad', dinner: 'Dal Tadka + Roasted Paneer Cubes' },
      { day: 'Saturday', breakfast: 'Peanut Butter Banana Smoothie & Toast', lunch: 'Homestyle Biryani / Chicken-Paneer Bowl + Raita', dinner: 'Light Moong Dal Soup & Sautéed Veggies' },
      { day: 'Sunday', breakfast: 'Stuffed Paneer Paratha & Curd', lunch: 'Special Protein Thali (Dal, Paneer/Meat, Curd)', dinner: 'Khichdi with Extra Dal & Ghee' },
    ],
  },
  'bihari-comfort': {
    label: 'Bihari & East Indian Comfort Plan',
    costPerPlate: 66,
    groceries: [
      'Roasted chana sattu (1 kg), whole wheat atta, katarni/basmati rice',
      'Kachi ghani mustard oil, panch phoran, ajwain, kalonji',
      'Toor dal, chana dal, parwal, baingan, aloo, bhindi',
      'Desi ghee, curd, mango pickle masala',
    ],
    days: [
      { day: 'Monday', breakfast: 'Sattu Sharbat & Poha Chivda', lunch: 'Dal, Bhat, Aloo-Parwal Bhujia & Chokha', dinner: 'Sattu Paratha & Tomato Chutney' },
      { day: 'Tuesday', breakfast: 'Chana Dal Peetha / Chilla', lunch: 'Kadhi Badi, Steamed Rice & Papad', dinner: 'Aloo-Baingan Chokha & 3 Rotis' },
      { day: 'Wednesday', breakfast: 'Dahi Chura & Jaggery', lunch: 'Chana Dal Tadka, Rice & Bhindi Bhujia', dinner: 'Litti Chokha (Air-Fried/Tawa) with Ghee' },
      { day: 'Thursday', breakfast: 'Aloo Paratha & Pickle', lunch: 'Rajma / Ghugni, Rice & Onion Salad', dinner: 'Moong Dal & Karela/Parwal Sabzi + Rotis' },
      { day: 'Friday', breakfast: 'Sattu Stuffed Kachori / Roti', lunch: 'Dal, Bhat, Besan Gatte / Paneer Sabzi', dinner: 'Light Dal-Roti & Baingan Bharta' },
      { day: 'Saturday', breakfast: 'Chura Matar (Spiced Flattened Rice)', lunch: 'Saturday Special Khichdi, Chokha, Papad & Ghee', dinner: 'Aloo-Gobhi Dry & 3 Rotis' },
      { day: 'Sunday', breakfast: 'Puri, Aloo Dum & Jalebi/Curd', lunch: 'Champaran-Style Handi Paneer/Chicken & Pulao', dinner: 'Warm Milk & Light Dal-Roti' },
    ],
  },
};

export default function TiffinPlannerPage() {
  const [diet, setDiet] = useState<DietStyle>('north-veg');
  const [servings, setServings] = useState(2);
  const [deliveryCostPerMeal, setDeliveryCostPerMeal] = useState(210);
  const [mealsOutPerWeek, setMealsOutPerWeek] = useState(10);
  const [copiedPlan, setCopiedPlan] = useState(false);

  const plan = WEEKLY_PLANS[diet];

  const savings = useMemo(() => {
    const weeklyHomemade = plan.costPerPlate * mealsOutPerWeek * servings;
    const weeklyDelivery = deliveryCostPerMeal * mealsOutPerWeek * servings;
    const weeklySaved = Math.max(0, weeklyDelivery - weeklyHomemade);
    return {
      weeklyHomemade,
      weeklyDelivery,
      weeklySaved,
      monthlySaved: weeklySaved * 4.3,
      yearlySaved: weeklySaved * 52,
    };
  }, [plan.costPerPlate, mealsOutPerWeek, servings, deliveryCostPerMeal]);

  const handleCopyPlan = async () => {
    const summary = plan.days
      .map((d) => `${d.day}: Lunch: ${d.lunch} | Dinner: ${d.dinner}`)
      .join('\n');
    const text = `7-Day ${plan.label} Tiffin Plan:\n\n${summary}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPlan(true);
      setTimeout(() => setCopiedPlan(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Hub</span>
        </Link>
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
          <CalendarDays className="w-3.5 h-3.5" />
          <span>Free Weekly Tiffin &amp; Budget Planner</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Weekly Indian Tiffin Meal Planner &amp; Savings Calculator
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Pick your preferred Indian meal style to generate a 7-day Breakfast, Lunch &amp; Dinner rotation, a weekly grocery list, and see how much you save versus ordering daily on food apps.
        </p>
      </div>

      <AdSlot variant="banner" />

      {/* Controls & Savings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-6 space-y-5 shadow-sm">
          <h2 className="text-lg font-extrabold text-stone-900 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-orange-600" />
            <span>Customize Your Meal Plan</span>
          </h2>

          <div className="space-y-2">
            <div className="text-xs font-bold text-stone-700">Select Meal Style</div>
            <div className="grid grid-cols-1 gap-2">
              {(Object.keys(WEEKLY_PLANS) as DietStyle[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDiet(key)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-colors flex items-center justify-between ${
                    diet === key
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <span>{WEEKLY_PLANS[key].label}</span>
                  <span>~₹{WEEKLY_PLANS[key].costPerPlate}/meal</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 text-xs font-bold text-stone-700">
              <span>People</span>
              <input
                type="number"
                min={1}
                max={10}
                value={servings}
                onChange={(e) => setServings(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-stone-700">
              <span>Meals/Week</span>
              <input
                type="number"
                min={1}
                max={21}
                value={mealsOutPerWeek}
                onChange={(e) => setMealsOutPerWeek(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-stone-700">
              <span>App Order (₹)</span>
              <input
                type="number"
                min={50}
                value={deliveryCostPerMeal}
                onChange={(e) => setDeliveryCostPerMeal(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-7 bg-stone-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
              <IndianRupee className="w-4 h-4" />
              <span>Estimated Yearly Savings vs Food Delivery Apps</span>
            </div>
            <div className="text-4xl sm:text-5xl font-black text-emerald-400">
              ₹{Math.round(savings.yearlySaved).toLocaleString('en-IN')}
              <span className="text-sm text-stone-400 font-semibold ml-2">/ year</span>
            </div>
            <p className="text-xs text-stone-300">
              That’s roughly <strong>₹{Math.round(savings.monthlySaved).toLocaleString('en-IN')}/month</strong> saved for {servings}{' '}
              {servings === 1 ? 'person' : 'people'} across {mealsOutPerWeek} home-cooked meals/week (~₹{plan.costPerPlate}/plate vs ₹{deliveryCostPerMeal} delivered).
            </p>
          </div>

          <div className="bg-stone-800/80 rounded-2xl p-4 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-stone-300">
              Weekly Core Grocery Checklist ({plan.label})
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-stone-200">
              {plan.groceries.map((g) => (
                <li key={g}>• {g}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCopyPlan}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors"
            >
              {copiedPlan ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedPlan ? '7-Day Plan Copied!' : 'Copy 7-Day Meal Plan'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7-Day Table */}
      <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
        <div className="p-5 sm:p-6 border-b border-stone-200 flex items-center justify-between">
          <h2 className="text-lg font-black text-stone-900">
            7-Day Menu Rotation — {plan.label}
          </h2>
          <span className="text-xs font-bold text-stone-500">Est. ₹{plan.costPerPlate}/plate at home</span>
        </div>
        <div className="divide-y divide-stone-100">
          {plan.days.map((row) => (
            <div
              key={row.day}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 sm:px-6 text-xs hover:bg-stone-50/80"
            >
              <div className="md:col-span-2 font-black text-orange-700 uppercase tracking-wide">
                {row.day}
              </div>
              <div className="md:col-span-3 text-stone-700">
                <span className="font-bold text-stone-900 block md:inline">Breakfast: </span>
                {row.breakfast}
              </div>
              <div className="md:col-span-4 text-stone-700">
                <span className="font-bold text-stone-900 block md:inline">Lunch: </span>
                {row.lunch}
              </div>
              <div className="md:col-span-3 text-stone-700">
                <span className="font-bold text-stone-900 block md:inline">Dinner: </span>
                {row.dinner}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AmazonProductGrid
        title="Shop Weekly Tiffin Boxes, Containers &amp; Staples on Amazon.in"
        subtitle="Everything needed to prep and pack this 7-day meal plan at home."
        items={HOME_KITCHEN_AMAZON_PICKS.filter((i) =>
          ['steel-tiffin-carrier', 'glass-meal-containers', 'aged-basmati-ghee-combo', 'digital-air-fryer'].includes(i.id)
        )}
        columns={4}
        compact
      />

      <AdSlot variant="inline" />
    </div>
  );
}
