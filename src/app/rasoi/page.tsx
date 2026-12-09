'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChefHat,
  ArrowRight,
  ExternalLink,
  Calculator,
  QrCode,
  ShieldCheck,
  CalendarDays,
  PackageCheck,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { getCustomerUrl } from '@/lib/domains';
import { KITCHEN_GEAR_ITEMS, buildAmazonSearchUrl } from '@/lib/monetization';
import AdSlot from '@/components/AdSlot';

export default function RasoiPortalLandingPage() {
  const featuredGear = KITCHEN_GEAR_ITEMS.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 pb-20">
      {/* Top Banner */}
      <div className="bg-orange-600 text-white py-2 px-4 text-center text-xs font-bold flex items-center justify-center gap-2">
        <span className="w-2 h-2 rounded-full bg-white" />
        <span>Rasoi.online · 100% Free Cloud Kitchen &amp; Home Chef Business Toolkit</span>
      </div>

      {/* Hero Header */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-950 text-xs font-black uppercase tracking-wider border border-orange-200">
          <ChefHat className="w-4 h-4 text-orange-600" />
          <span>rasoi.online · Free Home Chef Toolkit</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-stone-900 leading-tight">
          Smart Tools for Indian Home Chefs. <br />
          <span className="text-orange-700">100% Free. No Signups.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 font-medium">
          Calculate exact dish profits after delivery-app commissions, check 14-digit FSSAI requirements, generate printable WhatsApp/UPI QR standees, and plan your lean kitchen setup.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <a
            href={getCustomerUrl('/')}
            className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-stone-950 bg-white hover:bg-stone-50 px-4 py-2.5 rounded-xl border border-stone-300 transition-colors"
          >
            <span>Explore Meal Planners &amp; Guides on thecloudkitchen.online</span>
            <ExternalLink className="w-3.5 h-3.5 text-orange-600" />
          </a>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-8">
        <AdSlot variant="banner" />
      </div>

      {/* Primary Free Tools Grid */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-7 border border-stone-200 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Calculator className="w-6 h-6" />
            </div>
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-orange-800 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
              Unit Economics
            </span>
            <h2 className="text-2xl font-black text-stone-900">
              Profit &amp; Commission Calculator
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              Model your dish price, ingredient cost, packaging, 25%–30% aggregator commission + 18% GST, and break-even daily orders.
            </p>
            <div className="space-y-1.5 text-xs text-stone-700 pt-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Side-by-side delivery app vs. direct WhatsApp margin</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Food Cost % &amp; monthly fixed overhead break-even</span>
              </div>
            </div>
          </div>
          <Link
            href="/tools/profit-calculator"
            className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Profit Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-3xl p-7 border border-stone-700 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-stone-700 text-amber-400 flex items-center justify-center border border-stone-600">
              <QrCode className="w-6 h-6" />
            </div>
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-amber-400 bg-stone-800 px-2 py-0.5 rounded border border-stone-700">
              Direct Ordering Tool
            </span>
            <h2 className="text-2xl font-black text-white">
              Printable QR Menu &amp; Standee Maker
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              Generate a ready-to-print A4/A5 menu card with a scannable WhatsApp order QR or UPI payment QR to include in delivery bags.
            </p>
            <div className="space-y-1.5 text-xs text-stone-200 pt-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Download crisp PNG QR or print PDF immediately</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>100% browser-based, zero fees or account needed</span>
              </div>
            </div>
          </div>
          <Link
            href="/tools/qr-menu-maker"
            className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Create Free QR Menu Poster</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-7 border border-stone-200 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-black text-stone-900">
              14-Digit FSSAI Analyzer &amp; Tier Estimator
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              Check state codes inside any 14-digit FSSAI number and verify whether your home kitchen qualifies for ₹100/year Basic Registration.
            </p>
          </div>
          <Link
            href="/tools/fssai-checker"
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Check FSSAI Eligibility</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-7 border border-stone-200 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-black text-stone-900">
              Weekly Tiffin Menu &amp; Cost Planner
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              Plan 7-day North Indian, Satvik/Jain, Bihari, or High-Protein menus with core grocery lists and WhatsApp sharing.
            </p>
          </div>
          <Link
            href="/tools/tiffin-planner"
            className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Tiffin Planner</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      {/* Recommended Startup Gear (Affiliate Showcase) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="text-xl font-black text-stone-900 flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-orange-600" />
              <span>Essential Cloud Kitchen Gear &amp; Packaging</span>
            </h3>
            <p className="text-xs text-stone-500">
              Curated starter equipment on Amazon.in (affiliate links support our free tools).
            </p>
          </div>
          <Link href="/gear" className="text-xs font-extrabold text-orange-600 hover:underline">
            View Full Checklist →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {featuredGear.map((item) => (
            <a
              key={item.id}
              href={buildAmazonSearchUrl(item.searchQuery)}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="bg-white rounded-2xl p-5 border border-stone-200 hover:border-orange-400 transition-colors flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase text-orange-700">
                  {item.category} · {item.priceRange}
                </div>
                <h4 className="font-bold text-stone-900 text-sm">{item.name}</h4>
                <p className="text-stone-500 leading-relaxed">{item.whyItMatters}</p>
              </div>
              <span className="inline-flex items-center gap-1 font-extrabold text-orange-600">
                Check Amazon.in <ExternalLink className="w-3 h-3" />
              </span>
            </a>
          ))}
        </div>

        <AdSlot variant="inline" className="mt-6" />
      </section>

      {/* Guides Callout & Footer */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 text-center text-xs text-stone-500 space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-4 font-bold text-stone-600">
          <Link href="/guides" className="hover:text-orange-600 inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Culinary Guides
          </Link>
          <Link href="/fssai-compliance" className="hover:text-orange-600">
            FSSAI Guide
          </Link>
          <Link href="/about" className="hover:text-orange-600">
            About
          </Link>
          <Link href="/contact" className="hover:text-orange-600">
            Contact &amp; Sponsorships
          </Link>
          <Link href="/privacy" className="hover:text-orange-600">
            Privacy &amp; Cookies
          </Link>
          <Link href="/terms" className="hover:text-orange-600">
            Terms
          </Link>
        </div>
        <p>© {new Date().getFullYear()} Rasoi.online &amp; The Cloud Kitchen · Free Home Chef Tools for India</p>
      </footer>
    </div>
  );
}
