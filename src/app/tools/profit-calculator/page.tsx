'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calculator,
  IndianRupee,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import AdSlot from '@/components/AdSlot';
import AmazonProductGrid from '@/components/AmazonProductGrid';
import { KITCHEN_GEAR_ITEMS } from '@/lib/monetization';

export default function ProfitCalculatorPage() {
  const [dishPrice, setDishPrice] = useState(220);
  const [ingredientCost, setIngredientCost] = useState(75);
  const [packagingCost, setPackagingCost] = useState(18);
  const [aggregatorCommissionPct, setAggregatorCommissionPct] = useState(26);
  const [discountPct, setDiscountPct] = useState(10);
  const [directSharePct, setDirectSharePct] = useState(30);
  const [dailyOrders, setDailyOrders] = useState(25);
  const [monthlyFixedCost, setMonthlyFixedCost] = useState(18000);

  const metrics = useMemo(() => {
    const safePrice = Math.max(1, dishPrice);
    const baseMakingCost = ingredientCost + packagingCost;

    // Aggregator order economics (commission + 18% GST on commission + discount share)
    const effectiveOrderValue = safePrice * (1 - discountPct / 100);
    const commissionAmount = effectiveOrderValue * (aggregatorCommissionPct / 100);
    const gstOnCommission = commissionAmount * 0.18;
    const netPayoutAggregator = effectiveOrderValue - commissionAmount - gstOnCommission;
    const aggregatorProfitPerOrder = netPayoutAggregator - baseMakingCost;

    // Direct WhatsApp / repeat order economics (0% commission)
    const directProfitPerOrder = safePrice - baseMakingCost;

    const directRatio = Math.min(100, Math.max(0, directSharePct)) / 100;
    const blendedProfitPerOrder =
      directProfitPerOrder * directRatio + aggregatorProfitPerOrder * (1 - directRatio);

    const monthlyOrders = dailyOrders * 30;
    const monthlyGrossContribution = blendedProfitPerOrder * monthlyOrders;
    const monthlyNetProfit = monthlyGrossContribution - monthlyFixedCost;

    const breakEvenOrdersPerDay =
      blendedProfitPerOrder > 0 ? Math.ceil(monthlyFixedCost / (blendedProfitPerOrder * 30)) : Infinity;

    const foodCostPct = (ingredientCost / safePrice) * 100;
    const extraIfAllDirect = (directProfitPerOrder - aggregatorProfitPerOrder) * monthlyOrders;

    return {
      effectiveOrderValue,
      commissionAmount,
      gstOnCommission,
      netPayoutAggregator,
      aggregatorProfitPerOrder,
      directProfitPerOrder,
      blendedProfitPerOrder,
      monthlyOrders,
      monthlyNetProfit,
      breakEvenOrdersPerDay,
      foodCostPct,
      extraIfAllDirect,
    };
  }, [
    dishPrice,
    ingredientCost,
    packagingCost,
    aggregatorCommissionPct,
    discountPct,
    directSharePct,
    dailyOrders,
    monthlyFixedCost,
  ]);

  const formatINR = (val: number) =>
    `₹${Math.round(val).toLocaleString('en-IN')}`;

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
          <Calculator className="w-3.5 h-3.5" />
          <span>100% Free Cloud Kitchen Tool</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Cloud Kitchen Profit &amp; Commission Calculator (India)
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          See how much money you actually take home per plate after raw ingredients, packaging, aggregator commissions (+18% GST on commission), discounts, and monthly kitchen overheads.
        </p>
      </div>

      <AdSlot variant="banner" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Inputs */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200 p-6 sm:p-7 shadow-sm space-y-5">
          <h2 className="text-lg font-extrabold text-stone-900 flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-orange-600" />
            <span>Enter Your Kitchen Numbers</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs font-bold text-stone-700">
              <span>Menu Selling Price (₹)</span>
              <input
                type="number"
                min={20}
                value={dishPrice}
                onChange={(e) => setDishPrice(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>

            <label className="space-y-1.5 text-xs font-bold text-stone-700">
              <span>Raw Ingredient Cost (₹)</span>
              <input
                type="number"
                min={0}
                value={ingredientCost}
                onChange={(e) => setIngredientCost(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>

            <label className="space-y-1.5 text-xs font-bold text-stone-700">
              <span>Packaging &amp; Cutlery Cost (₹)</span>
              <input
                type="number"
                min={0}
                value={packagingCost}
                onChange={(e) => setPackagingCost(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>

            <label className="space-y-1.5 text-xs font-bold text-stone-700">
              <span>Average Orders / Day</span>
              <input
                type="number"
                min={1}
                value={dailyOrders}
                onChange={(e) => setDailyOrders(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>

            <label className="space-y-1.5 text-xs font-bold text-stone-700">
              <span>Aggregator Commission (%)</span>
              <input
                type="number"
                min={0}
                max={45}
                value={aggregatorCommissionPct}
                onChange={(e) => setAggregatorCommissionPct(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>

            <label className="space-y-1.5 text-xs font-bold text-stone-700">
              <span>Promo Discount Burn (%)</span>
              <input
                type="number"
                min={0}
                max={60}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-bold text-stone-700">
              <span>Direct Orders Share (WhatsApp / Repeat Customers)</span>
              <span className="text-orange-600">{directSharePct}% Direct</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={directSharePct}
              onChange={(e) => setDirectSharePct(Number(e.target.value))}
              className="w-full accent-orange-600"
            />
          </div>

          <label className="block space-y-1.5 text-xs font-bold text-stone-700">
            <span>Monthly Fixed Overheads (Rent, LPG, Electricity, Helper) (₹)</span>
            <input
              type="number"
              min={0}
              step={500}
              value={monthlyFixedCost}
              onChange={(e) => setMonthlyFixedCost(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </label>
        </div>

        {/* Live Output */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl bg-stone-900 text-white p-6 sm:p-7 space-y-5 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Estimated Monthly Net Profit
              </span>
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-4xl sm:text-5xl font-black tracking-tight">
              <span className={metrics.monthlyNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {formatINR(metrics.monthlyNetProfit)}
              </span>
              <span className="text-sm font-semibold text-stone-400 ml-2">/ month</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              Based on {metrics.monthlyOrders.toLocaleString('en-IN')} orders/month ({directSharePct}% direct, {100 - directSharePct}% via delivery apps) after deducting {formatINR(monthlyFixedCost)} fixed costs.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-stone-800 text-xs">
              <div className="bg-stone-800/80 rounded-2xl p-3.5">
                <div className="text-stone-400">Food Cost %</div>
                <div className="text-lg font-black text-white mt-0.5">
                  {metrics.foodCostPct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-stone-400">
                  {metrics.foodCostPct <= 35 ? 'Healthy target (≤35%)' : 'High—consider repricing'}
                </div>
              </div>
              <div className="bg-stone-800/80 rounded-2xl p-3.5">
                <div className="text-stone-400">Break-Even Volume</div>
                <div className="text-lg font-black text-white mt-0.5">
                  {Number.isFinite(metrics.breakEvenOrdersPerDay)
                    ? `${metrics.breakEvenOrdersPerDay} orders/day`
                    : 'Negative margin'}
                </div>
                <div className="text-[11px] text-stone-400">To cover fixed costs</div>
              </div>
            </div>
          </div>

          {/* Per-Order Side-by-Side Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-stone-500">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span>Via Delivery App</span>
              </div>
              <div className="text-2xl font-black text-stone-900">
                {formatINR(metrics.aggregatorProfitPerOrder)}{' '}
                <span className="text-xs font-semibold text-stone-500">/ order</span>
              </div>
              <div className="text-xs text-stone-600 space-y-1 pt-1">
                <div>After discount: {formatINR(metrics.effectiveOrderValue)}</div>
                <div>Commission + GST: -{formatINR(metrics.commissionAmount + metrics.gstOnCommission)}</div>
                <div>Food + Pack: -{formatINR(ingredientCost + packagingCost)}</div>
              </div>
            </div>

            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Direct WhatsApp / Repeat</span>
              </div>
              <div className="text-2xl font-black text-emerald-950">
                {formatINR(metrics.directProfitPerOrder)}{' '}
                <span className="text-xs font-semibold text-emerald-700">/ order</span>
              </div>
              <div className="text-xs text-emerald-900 space-y-1 pt-1">
                <div>Full menu price: {formatINR(dishPrice)}</div>
                <div>Commission: ₹0</div>
                <div>
                  Potential extra if 100% direct: <strong>+{formatINR(metrics.extraIfAllDirect)}/mo</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="text-xs text-amber-950">
              <strong>Want more direct orders?</strong> Generate a free printable WhatsApp QR standee to slip inside every delivery box.
            </div>
            <Link
              href="/tools/qr-menu-maker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0"
            >
              <span>QR Maker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <AmazonProductGrid
        title="Equipment That Cuts Food &amp; Fuel Costs"
        subtitle="Improve your dish margins immediately with portion scales, induction burners, and zero-leak packaging."
        items={KITCHEN_GEAR_ITEMS.filter((i) =>
          ['digital-weighing-scale', 'commercial-induction', 'leak-proof-containers', 'thermal-kot-printer'].includes(i.id)
        )}
        columns={4}
        compact
      />

      <AdSlot variant="inline" />

      {/* Educational SEO Section */}
      <section className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 space-y-4 text-sm text-stone-700 leading-relaxed">
        <h2 className="text-xl font-black text-stone-900">
          How Cloud Kitchen Unit Economics Work in India
        </h2>
        <p>
          Many first-time home chefs price a thali or biryani bowl by doubling their raw ingredient cost—only to discover at month-end that 25%–30% aggregator commissions, 18% GST charged on those commissions, mandatory promo discounts, and leak-proof packaging containers consume most of the margin.
        </p>
        <p>
          A sustainable rule of thumb for Indian delivery kitchens is to keep <strong>raw food cost below 35%</strong> of your listed menu price, batch tiffin or neighborhood deliveries to convert first-time app buyers into repeat WhatsApp/UPI regulars, and measure every portion with a digital kitchen scale.
        </p>
      </section>
    </div>
  );
}
