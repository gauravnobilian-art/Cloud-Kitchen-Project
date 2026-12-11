import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export const metadata: Metadata = {
  title: 'Refund & Returns Policy | The Cloud Kitchen',
  description:
    'The Cloud Kitchen sells nothing directly. Returns, refunds and warranty for products bought through its Amazon.in links are handled by Amazon and the seller.',
  alternates: { canonical: '/refund-policy' },
};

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
          Affiliate Disclosure &amp; Non-Service Notice
        </h1>
        <p className="text-sm text-stone-500">
          Clear statement regarding free tools, external purchases, and refunds
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">1. No Direct Sales, Services, or Subscriptions</h2>
          <p>
            <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong> are independent personal informational websites (not a registered company). We do not sell products, prepare food, offer software services, or process payments directly on these domains.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">2. External Merchant Orders &amp; Affiliate Links</h2>
          <p>
            As an Amazon Associate, we earn from qualifying purchases made via our Amazon.in links. Any purchase, shipping, return, or refund is handled exclusively by the third-party merchant (such as Amazon.in) under their official return and refund policy.
          </p>
        </section>
      </div>
    </div>
  );
}
