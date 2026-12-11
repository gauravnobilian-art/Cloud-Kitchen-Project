import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ChefHat, Sparkles, Calculator, ShieldCheck } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export const metadata: Metadata = {
  title: 'About The Cloud Kitchen: Free Food Cost Tools for Indian Home Chefs',
  description:
    'What The Cloud Kitchen is, who it is written for, and why the food-cost calculators, tiffin meal planners and FSSAI guides are free to use.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-slate-800">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return Home</span>
      </Link>

      <div className="space-y-3 border-b border-stone-200 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-900 text-xs font-bold">
          <ChefHat className="w-3.5 h-3.5" />
          <span>Independent Informational Websites</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          About {CUSTOMER_DOMAIN} &amp; {PARTNER_DOMAIN}
        </h1>
        <p className="text-sm text-stone-600">
          Independent personal informational websites sharing free kitchen calculators, Indian meal guides, and curated product links.
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-stone-700">
        <p>
          <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong> are independent, personal informational websites—not a registered company, corporate entity, food business, or service provider. We do not sell food, offer software subscriptions, or provide commercial services.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
            <Calculator className="w-5 h-5 text-orange-600" />
            <h2 className="font-extrabold text-stone-900 text-sm">100% Free Browser Tools</h2>
            <p className="text-xs text-stone-600">
              Instant meal planning, cost comparison, and kitchen math tools running free in your browser with no signups.
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-stone-900 text-sm">No Services Offered</h2>
            <p className="text-xs text-stone-600">
              We do not prepare or deliver food, process payments, or act as a food delivery intermediary.
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <h2 className="font-extrabold text-stone-900 text-sm">Ad &amp; Affiliate Supported</h2>
            <p className="text-xs text-stone-600">
              These websites are supported by display advertising and Amazon.in Associates affiliate links.
            </p>
          </div>
        </div>

        <div className="bg-stone-100 border border-stone-200 rounded-2xl p-5 text-xs text-stone-700">
          Have a question, correction, or inquiry? Use our{' '}
          <Link href="/contact" className="text-orange-700 font-bold underline">
            Email Contact Form
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
