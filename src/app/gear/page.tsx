import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, PackageCheck, ShieldCheck } from 'lucide-react';
import { KITCHEN_GEAR_ITEMS, buildAmazonSearchUrl } from '@/lib/monetization';
import AdSlot from '@/components/AdSlot';

export default function GearHubPage() {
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
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <PackageCheck className="w-3.5 h-3.5" />
          <span>Curated Startup Equipment &amp; Packaging</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Cloud Kitchen Equipment, Hygiene &amp; Packaging Checklist
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          A practical buying checklist for Indian home chefs and tiffin kitchens—focused on portion accuracy, zero-leak packaging, and FSSAI hygiene compliance without overspending on fancy commercial machinery.
        </p>
      </div>

      <div className="rounded-2xl bg-stone-100 border border-stone-200 p-4 text-xs text-stone-700 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
        <p>
          <strong>Affiliate Disclosure:</strong> We do not sell products directly. Links below point to Amazon.in search results; if you purchase qualifying equipment through our affiliate links, we may earn a small commission at zero extra cost to you.
        </p>
      </div>

      <AdSlot variant="banner" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {KITCHEN_GEAR_ITEMS.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-stone-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
                <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-200">
                  {item.category}
                </span>
                <span className="text-emerald-700">{item.priceRange}</span>
              </div>
              <h2 className="text-sm font-black text-stone-900 leading-snug">{item.name}</h2>
              <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
              <div className="text-[11px] bg-stone-50 border border-stone-200/70 rounded-xl p-2.5 text-stone-700">
                <strong>Why it matters:</strong> {item.whyItMatters}
              </div>
            </div>

            <a
              href={buildAmazonSearchUrl(item.searchQuery)}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="w-full py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-orange-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Check Prices on Amazon.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

      <AdSlot variant="inline" />
    </div>
  );
}
