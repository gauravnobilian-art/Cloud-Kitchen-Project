import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ArrowRight, Clock } from 'lucide-react';
import { CULINARY_GUIDES } from '@/lib/guides';
import AdSlot from '@/components/AdSlot';

export const metadata: Metadata = {
  title: 'Indian Home Food Guides: Thali Costing, Dum Biryani & Tiffin Pricing',
  description:
    'Practical guides on portion costing, clay handi dum biryani ratios, Satvik and Jain kitchen rules, Champaran litti chokha, and monthly tiffin pricing in India.',
  alternates: { canonical: '/guides' },
};

export default function GuidesIndexPage() {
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
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Original Indian Food &amp; Kitchen Playbooks</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Indian Home Food, Tiffin &amp; Cloud Kitchen Guides
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Practical guides on portion costing, authentic regional recipes, Satvik/Jain kitchen standards, and launching a lean home food setup in India.
        </p>
      </div>

      <AdSlot variant="banner" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CULINARY_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group bg-white rounded-3xl border border-stone-200 p-6 shadow-sm hover:shadow-md hover:border-orange-300 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                  {guide.category}
                </span>
                <span className="text-stone-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {guide.readTime}
                </span>
              </div>
              <h2 className="text-lg font-black text-stone-900 group-hover:text-orange-700 transition-colors leading-snug">
                {guide.title}
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">{guide.subtitle}</p>
            </div>

            <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
              <span className="text-stone-500 font-semibold">
                Home cost: <strong className="text-stone-900">{guide.avgHomemadeCost}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-orange-600">
                Read <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <AdSlot variant="inline" />
    </div>
  );
}
