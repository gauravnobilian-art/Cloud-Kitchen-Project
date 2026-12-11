import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ExternalLink, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { BUYER_PICK_GUIDES, getAutoSeoPulse, getProductForGuide } from '@/lib/seo-engine';
import { buildAmazonSearchUrl } from '@/lib/monetization';
import AdSlot from '@/components/AdSlot';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Best Budget Kitchen & Cloud Kitchen Picks (4★+ Most Reviewed) | The Cloud Kitchen',
  description:
    'Buyer guides comparing 4★+ top-reviewed, lowest-rate cookware, tiffins, air fryers, packaging containers, and thermal printers in India.',
  alternates: { canonical: '/picks' },
};

export default async function PicksIndexPage() {
  const pulse = await getAutoSeoPulse('b2c');
  const homePicks = BUYER_PICK_GUIDES.filter((g) => g.audience === 'b2c');
  const businessPicks = BUYER_PICK_GUIDES.filter((g) => g.audience === 'b2b');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Hub</span>
        </Link>
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
          <span>4★+ Highest-Reviewed · Lowest-Rate Buyer Guides</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Best Budget Kitchen &amp; Food Business Buying Guides (India)
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Every guide focuses on proven, high-review-count essentials at budget-friendly Amazon.in prices—organized separately for everyday home cooks and commercial/tiffin kitchens.
        </p>
      </div>

      {/* Automated Hourly Trending Searches */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-stone-900 inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-orange-600" />
            <span>Auto-Updated Trending 4★+ Searches ({pulse.updatedAtIst})</span>
          </span>
          <span className="text-[11px] text-stone-500">
            Topics: {pulse.extractedTopics.join(' · ') || 'home cooking · kitchen · tiffin'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {pulse.trendingSearchLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-950 transition-colors"
            >
              <ShoppingBag className="w-3 h-3 text-orange-600" />
              <span>{item.label}</span>
              <ExternalLink className="w-3 h-3 text-amber-700" />
            </a>
          ))}
        </div>
      </div>

      <AdSlot variant="banner" />

      {/* B2C Customer Buying Guides */}
      <section className="space-y-4">
        <h2 className="text-2xl font-black text-stone-900">
          For Home Cooks, Students &amp; Families (Customer Picks)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {homePicks.map((guide) => {
            const product = getProductForGuide(guide);
            return (
              <div
                key={guide.slug}
                className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                    {product?.badge || '4★+ Top Reviewed'}
                  </span>
                  <h3 className="text-lg font-black text-stone-900 leading-snug">{guide.headline}</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{guide.intro}</p>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Link
                    href={`/picks/${guide.slug}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>Read Buying Checklist &amp; FAQs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {product && (
                    <a
                      href={buildAmazonSearchUrl(product.searchQuery, 'review-rank')}
                      target="_blank"
                      rel="noopener noreferrer nofollow sponsored"
                      className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <span>Shop 4★+ Deals on Amazon.in</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* B2B Business Buying Guides */}
      <section className="space-y-4">
        <h2 className="text-2xl font-black text-stone-900">
          For Cloud Kitchens, Home Chefs &amp; Tiffin Businesses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {businessPicks.map((guide) => {
            const product = getProductForGuide(guide);
            return (
              <div
                key={guide.slug}
                className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {product?.badge || 'B2B Value Pick'}
                  </span>
                  <h3 className="text-lg font-black text-stone-900 leading-snug">{guide.headline}</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{guide.intro}</p>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Link
                    href={`/picks/${guide.slug}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>Read Buying Checklist &amp; FAQs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {product && (
                    <a
                      href={buildAmazonSearchUrl(product.searchQuery, 'price-asc-rank')}
                      target="_blank"
                      rel="noopener noreferrer nofollow sponsored"
                      className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <span>Lowest Price 4★+ on Amazon.in</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AdSlot variant="inline" />
    </div>
  );
}
