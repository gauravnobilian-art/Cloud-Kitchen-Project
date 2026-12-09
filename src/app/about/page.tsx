import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ChefHat, Sparkles, Calculator, ShieldCheck } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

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
          <span>About Our Platform</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          About The Cloud Kitchen &amp; Rasoi.online
        </h1>
        <p className="text-sm text-stone-600">
          An independent Indian knowledge hub and free browser toolkit for home cooks, tiffin planners, and aspiring cloud-kitchen operators.
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-stone-700">
        <p>
          <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong> are free educational and utility websites created to help Indian households plan affordable home-cooked meals and help independent food creators understand unit economics, FSSAI compliance, and lean kitchen operations.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
            <Calculator className="w-5 h-5 text-orange-600" />
            <h2 className="font-extrabold text-stone-900 text-sm">100% Free Calculators</h2>
            <p className="text-xs text-stone-600">
              Instant profit margin, delivery savings, and weekly tiffin planning tools with zero paywalls or signups.
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-stone-900 text-sm">Transparent Information</h2>
            <p className="text-xs text-stone-600">
              We do not sell food, collect commissions, or act as a registered food delivery aggregator.
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <h2 className="font-extrabold text-stone-900 text-sm">Ad &amp; Affiliate Supported</h2>
            <p className="text-xs text-stone-600">
              Our free tools are kept online through display advertising and clearly marked affiliate links to kitchen equipment.
            </p>
          </div>
        </div>

        <div className="bg-stone-100 border border-stone-200 rounded-2xl p-5 text-xs text-stone-700">
          Have a question, correction, sponsorship inquiry, or feedback? Visit our{' '}
          <Link href="/contact" className="text-orange-700 font-bold underline">
            Contact &amp; Inquiries page
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
