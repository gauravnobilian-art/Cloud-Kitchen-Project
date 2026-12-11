import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, PackageCheck, ShieldCheck } from 'lucide-react';
import { HOME_KITCHEN_AMAZON_PICKS, KITCHEN_GEAR_ITEMS } from '@/lib/monetization';
import AmazonProductGrid from '@/components/AmazonProductGrid';
import AdSlot from '@/components/AdSlot';

export const metadata: Metadata = {
  title: 'Cloud Kitchen Equipment Checklist: Scales, KOT Printers & Packaging',
  description:
    'Every tool a home cloud kitchen needs: 1g portion scales, 58mm KOT printers, leak-proof PP-5 containers, FSSAI hygiene kits and daily cookware, with 4-star Amazon.in picks.',
  alternates: { canonical: '/gear' },
};

export default function GearHubPage() {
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
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <PackageCheck className="w-3.5 h-3.5" />
          <span>Complete Amazon.in Kitchen &amp; Packaging Catalog</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Cloud Kitchen &amp; Home Cooking Equipment Checklist
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Every essential tool for home meal prep and lean cloud-kitchen operations—portion scales, thermal KOT printers, leak-proof packaging, FSSAI hygiene kits, and daily cookware.
        </p>
      </div>

      <div className="rounded-2xl bg-stone-100 border border-stone-200 p-4 text-xs text-stone-700 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
        <p>
          <strong>Amazon Associates Disclosure:</strong> As an Amazon Associate, we earn from qualifying purchases made through our links at zero extra cost to you.
        </p>
      </div>

      <AdSlot variant="banner" />

      <AmazonProductGrid
        title="Cloud Kitchen Operations, Packaging &amp; Hygiene Gear"
        subtitle="Built for Indian home chefs, tiffin subscriptions, and delivery-first kitchens."
        items={KITCHEN_GEAR_ITEMS}
        columns={4}
      />

      <AmazonProductGrid
        title="Home Cookware, Appliances &amp; Tiffin Essentials"
        subtitle="Popular everyday home kitchen upgrades for healthier, lower-cost cooking."
        items={HOME_KITCHEN_AMAZON_PICKS}
        columns={4}
      />

      <AdSlot variant="inline" />
    </div>
  );
}
