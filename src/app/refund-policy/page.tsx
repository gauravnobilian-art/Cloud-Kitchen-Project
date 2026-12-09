import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export default function RefundAndDisclosurePage() {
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-bold">
          <Info className="w-3.5 h-3.5" />
          <span>Affiliate &amp; Non-Commerce Disclosure</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Affiliate Disclosure &amp; Billing Policy
        </h1>
        <p className="text-sm text-stone-500">
          Clear statement regarding free tools, external purchases, and refunds
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">1. Zero Direct Sales or Subscriptions</h2>
          <p>
            <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong> are 100% free informational and utility websites. We do not sell physical products, meals, software subscriptions, or paid onboarding packages directly on these domains, and we never process payments on your behalf.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">2. External Merchant Orders &amp; Affiliate Links</h2>
          <p>
            When you click an equipment or packaging recommendation link (for example to Amazon.in), any purchase, shipping, return, or refund is handled exclusively by that third-party retailer under their official return and refund policy.
          </p>
        </section>
      </div>
    </div>
  );
}
