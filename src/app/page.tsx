'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarDays,
  ChefHat,
  Clock,
  ExternalLink,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { CULINARY_GUIDES } from '@/lib/guides';
import { getPartnerUrl } from '@/lib/domains';
import AdSlot from '@/components/AdSlot';

export default function HomePage() {
  const [appMealPrice, setAppMealPrice] = useState(230);
  const [homeMealCost, setHomeMealCost] = useState(65);
  const [mealsPerWeek, setMealsPerWeek] = useState(8);

  const annualSavings = useMemo(() => {
    const diff = Math.max(0, appMealPrice - homeMealCost);
    return Math.round(diff * mealsPerWeek * 52);
  }, [appMealPrice, homeMealCost, mealsPerWeek]);

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-orange-50/70 via-[#fdfbf7] to-[#fdfbf7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-orange-900 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span>100% Free Indian Food &amp; Cloud Kitchen Hub</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-stone-900 tracking-tight leading-[1.12]">
              Plan Better Meals.{' '}
              <span className="text-orange-600">Understand Real Food Costs.</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed font-medium">
              Explore interactive Indian tiffin meal planners, homemade vs. food-app savings calculators, 14-digit FSSAI checkers, printable QR menu makers, and regional dish guides—completely free with zero login walls.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/tools/tiffin-planner"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
              >
                <CalendarDays className="w-4 h-4" />
                <span>Open Weekly Tiffin Planner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/tools/profit-calculator"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-extrabold transition-colors"
              >
                <Calculator className="w-4 h-4 text-amber-400" />
                <span>Cloud Kitchen Profit Calculator</span>
              </Link>

              <a
                href={getPartnerUrl('/')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs sm:text-sm font-bold transition-colors"
              >
                <ChefHat className="w-4 h-4 text-orange-600" />
                <span>Rasoi.online Chef Toolkit</span>
                <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
              </a>
            </div>
          </div>

          {/* Instant Interactive Savings Widget */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-6 sm:p-7 shadow-md space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
                  Instant Interactive Tool
                </div>
                <h2 className="text-lg font-black text-stone-900">
                  Home Food vs. Delivery Savings
                </h2>
              </div>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="space-y-1 text-[11px] font-bold text-stone-600">
                <span>App Meal (₹)</span>
                <input
                  type="number"
                  min={50}
                  value={appMealPrice}
                  onChange={(e) => setAppMealPrice(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-sm font-bold text-stone-900"
                />
              </label>
              <label className="space-y-1 text-[11px] font-bold text-stone-600">
                <span>Home Cost (₹)</span>
                <input
                  type="number"
                  min={20}
                  value={homeMealCost}
                  onChange={(e) => setHomeMealCost(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-sm font-bold text-stone-900"
                />
              </label>
              <label className="space-y-1 text-[11px] font-bold text-stone-600">
                <span>Meals / Wk</span>
                <input
                  type="number"
                  min={1}
                  max={21}
                  value={mealsPerWeek}
                  onChange={(e) => setMealsPerWeek(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-sm font-bold text-stone-900"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-stone-900 text-white p-4 space-y-1">
              <div className="text-[11px] uppercase tracking-wider font-bold text-stone-400">
                Estimated Yearly Savings (1 Person)
              </div>
              <div className="text-3xl font-black text-emerald-400">
                ₹{annualSavings.toLocaleString('en-IN')}
                <span className="text-xs text-stone-400 font-semibold ml-1.5">/ year</span>
              </div>
            </div>

            <Link
              href="/tools/tiffin-planner"
              className="w-full py-2.5 px-4 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Generate Full 7-Day Menu &amp; Grocery List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        {/* Free Interactive Toolkit Grid */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight">
                Free Interactive Tools
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Practical browser utilities built for Indian families, tiffin planners, and independent kitchens.
              </p>
            </div>
            <Link href="/gear" className="text-xs font-extrabold text-orange-600 hover:underline">
              Browse Kitchen Startup Gear →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              href="/tools/tiffin-planner"
              className="bg-white rounded-3xl border border-stone-200 p-6 hover:border-orange-300 hover:shadow-md transition-all space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <CalendarDays className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-stone-900">Weekly Tiffin Planner</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                7-day North Indian, Satvik/Jain, Bihari, and High-Protein home meal plans with grocery list.
              </p>
            </Link>

            <Link
              href="/tools/profit-calculator"
              className="bg-white rounded-3xl border border-stone-200 p-6 hover:border-orange-300 hover:shadow-md transition-all space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-stone-900">Kitchen Profit Calculator</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Compare food cost %, aggregator commission + GST, packaging, and direct WhatsApp margins.
              </p>
            </Link>

            <Link
              href="/tools/fssai-checker"
              className="bg-white rounded-3xl border border-stone-200 p-6 hover:border-orange-300 hover:shadow-md transition-all space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-stone-900">FSSAI Checker &amp; Guide</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Decode any 14-digit FSSAI license number and check whether you need ₹100 Basic or State license.
              </p>
            </Link>

            <Link
              href="/tools/qr-menu-maker"
              className="bg-white rounded-3xl border border-stone-200 p-6 hover:border-orange-300 hover:shadow-md transition-all space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-stone-900">Printable QR Menu Maker</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Generate a scannable WhatsApp or UPI QR standee poster and download or print PDF free.
              </p>
            </Link>
          </div>
        </section>

        <AdSlot variant="banner" />

        {/* Regional Culinary & Business Guides */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-orange-600" />
                <span>Indian Culinary &amp; Kitchen Playbooks</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Detailed portioning, authentic regional cooking techniques, and realistic unit-cost breakdowns.
              </p>
            </div>
            <Link href="/guides" className="text-xs font-extrabold text-orange-600 hover:underline">
              View All {CULINARY_GUIDES.length} Guides →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CULINARY_GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group bg-white rounded-3xl border border-stone-200 p-6 shadow-sm hover:shadow-md hover:border-orange-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                      {guide.category}
                    </span>
                    <span className="text-stone-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {guide.readTime}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-stone-900 group-hover:text-orange-700 transition-colors leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{guide.subtitle}</p>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500">
                    Home est: <strong className="text-stone-900">{guide.avgHomemadeCost}</strong>
                  </span>
                  <span className="font-extrabold text-orange-600 inline-flex items-center gap-1">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Gear Callout */}
        <section className="bg-stone-900 text-white rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
              <PackageCheck className="w-4 h-4" />
              <span>Lean Setup Checklist</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">
              Setting Up a Home Tiffin or Cloud Kitchen?
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              See our vetted checklist of essential kitchen scales, 58mm thermal KOT printers, leak-proof microwave-safe containers, and FSSAI hygiene kits—without wasting money on oversized restaurant gear.
            </p>
          </div>
          <Link
            href="/gear"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-black shrink-0 transition-colors"
          >
            <span>Explore Equipment Checklist</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        <AdSlot variant="inline" />
      </div>
    </div>
  );
}
