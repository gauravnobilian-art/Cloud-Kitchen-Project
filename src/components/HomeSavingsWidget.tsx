'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, TrendingUp } from 'lucide-react';

export default function HomeSavingsWidget() {
  const [appMealPrice, setAppMealPrice] = useState(230);
  const [homeMealCost, setHomeMealCost] = useState(65);
  const [mealsPerWeek, setMealsPerWeek] = useState(8);

  const annualSavings = useMemo(() => {
    const diff = Math.max(0, appMealPrice - homeMealCost);
    return Math.round(diff * mealsPerWeek * 52);
  }, [appMealPrice, homeMealCost, mealsPerWeek]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-7 shadow-md space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
            Instant Interactive Tool
          </div>
          <h2 className="text-lg font-black text-stone-900">Home Food vs. Delivery Savings</h2>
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
  );
}
