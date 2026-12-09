import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import {
  ChefHat,
  ArrowRight,
  ExternalLink,
  Calculator,
  QrCode,
  ShieldCheck,
  PackageCheck,
  CheckCircle2,
  BookOpen,
  TrendingUp,
} from 'lucide-react';
import { getCustomerUrl } from '@/lib/domains';
import { KITCHEN_GEAR_ITEMS, buildAmazonSearchUrl } from '@/lib/monetization';
import { CULINARY_GUIDES } from '@/lib/guides';
import {
  getDailyChefTip,
  getIstDateInfo,
  getPartnerIndustryFeed,
} from '@/lib/live-content';
import LiveFeedSection from '@/components/LiveFeedSection';
import AdSlot from '@/components/AdSlot';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Rasoi.online | Live FSSAI & Cloud Kitchen News, Profit Tools & Chef Gear',
  description:
    'Free B2B toolkit for Indian home chefs & cloud kitchens: hourly FSSAI & food-tech updates, profit & commission calculator, QR menu maker, and starter gear checklist.',
};

export default async function RasoiPortalLandingPage() {
  const { dayIndex, displayDate } = getIstDateInfo();
  const dailyTip = getDailyChefTip(dayIndex);
  const partnerFeed = await getPartnerIndustryFeed();

  const featuredGear = KITCHEN_GEAR_ITEMS.slice(0, 4);
  const businessGuides = CULINARY_GUIDES.filter((g) => g.category === 'Business Guide');

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 pb-16">
      {/* Top Banner */}
      <div className="bg-stone-900 text-white py-2 px-4 text-center text-xs font-bold flex items-center justify-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>Rasoi.online · Daily Cloud Kitchen Playbooks &amp; Hourly Food-Tech Updates</span>
      </div>

      {/* B2B Hero Header */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-950 text-xs font-black uppercase tracking-wider border border-emerald-200">
          <ChefHat className="w-4 h-4 text-emerald-700" />
          <span>For Home Chefs &amp; Kitchen Founders · {displayDate}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-stone-900 leading-tight">
          Build a Profitable Indian Kitchen. <br />
          <span className="text-orange-700">Free Business Tools &amp; Live Industry Pulse.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 font-medium">
          Model delivery-app commissions vs. direct orders, verify 14-digit FSSAI requirements, print WhatsApp/UPI QR menu standees, and track hourly Indian cloud-kitchen &amp; FSSAI news.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/tools/profit-calculator"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-white bg-orange-600 hover:bg-orange-700 px-4 py-2.5 rounded-xl transition-colors"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Open Profit Calculator</span>
          </Link>
          <a
            href={getCustomerUrl('/')}
            className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-stone-950 bg-white hover:bg-stone-50 px-4 py-2.5 rounded-xl border border-stone-300 transition-colors"
          >
            <span>Looking for Meal Planners? Visit thecloudkitchen.online</span>
            <ExternalLink className="w-3.5 h-3.5 text-orange-600" />
          </a>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Daily Auto-Rotating Business & Margin Tip */}
        <section className="rounded-3xl bg-gradient-to-r from-stone-900 to-stone-800 text-white p-6 sm:p-8 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                <TrendingUp className="w-3.5 h-3.5" /> Daily Kitchen Profit Tip · {dailyTip.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Impact: {dailyTip.impact}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">{dailyTip.title}</h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{dailyTip.summary}</p>
          </div>
          <Link
            href={dailyTip.toolHref}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black shrink-0 transition-colors"
          >
            <span>{dailyTip.toolLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        <AdSlot variant="banner" />

        {/* Live Hourly B2B Industry & FSSAI News Feed */}
        <LiveFeedSection
          channel="partner"
          heading="Live FSSAI, Cloud Kitchen &amp; Food-Tech Updates"
          subheading="Hourly automated updates on Indian food safety rules, aggregator commissions, and cloud-kitchen business trends."
          initialItems={partnerFeed.items}
          initialFetchedAt={partnerFeed.fetchedAtIst}
          accentColor="emerald"
        />

        {/* Core B2B Operator Tools */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-stone-900">Profit &amp; Commission Calculator</h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Calculate dish margin, food cost %, 18% GST on commission, and monthly break-even orders.
              </p>
              <div className="text-xs text-stone-700 space-y-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> App vs. Direct margin
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Fixed overhead break-even
                </div>
              </div>
            </div>
            <Link
              href="/tools/profit-calculator"
              className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Open Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-stone-900">Printable QR Menu Maker</h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Generate print-ready A4/A5 menu cards with scannable WhatsApp order or UPI payment QR codes.
              </p>
              <div className="text-xs text-stone-700 space-y-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Download PNG or Print PDF
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> 100% browser-based
                </div>
              </div>
            </div>
            <Link
              href="/tools/qr-menu-maker"
              className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Create QR Poster</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-stone-900">FSSAI Checker &amp; Estimator</h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Decode any 14-digit FSSAI number and check whether you need ₹100/yr Basic or State registration.
              </p>
              <div className="text-xs text-stone-700 space-y-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> State code &amp; tier check
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Direct FoSCoS link
                </div>
              </div>
            </div>
            <Link
              href="/tools/fssai-checker"
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Check FSSAI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Business Playbooks */}
        <section className="space-y-4">
          <h3 className="text-xl font-black text-stone-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange-600" />
            <span>Cloud Kitchen Operations &amp; Tiffin Business Playbooks</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {businessGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-orange-300 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    {guide.category} · {guide.readTime}
                  </span>
                  <h4 className="text-base font-black text-stone-900">{guide.title}</h4>
                  <p className="text-xs text-stone-600">{guide.subtitle}</p>
                </div>
                <span className="text-xs font-extrabold text-orange-600 inline-flex items-center gap-1">
                  Read Playbook <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Recommended Startup Gear (Affiliate Showcase) */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h3 className="text-xl font-black text-stone-900 flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-orange-600" />
                <span>Essential Cloud Kitchen Gear &amp; Packaging</span>
              </h3>
              <p className="text-xs text-stone-500">
                Curated starter equipment on Amazon.in (affiliate links keep our tools free).
              </p>
            </div>
            <Link href="/gear" className="text-xs font-extrabold text-orange-600 hover:underline">
              View All 8 Checklist Items →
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
      </div>
    </div>
  );
}
