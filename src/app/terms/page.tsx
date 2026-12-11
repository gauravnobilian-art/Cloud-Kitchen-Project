import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Scale, ShieldAlert } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export const metadata: Metadata = {
  title: 'Terms of Use | The Cloud Kitchen',
  description:
    'The terms that apply when you use The Cloud Kitchen calculators, meal planners and guides, including the Amazon affiliate links.',
  alternates: { canonical: '/terms' },
};

export default function TermsOfServicePage() {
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider">
          <Scale className="w-3.5 h-3.5" />
          <span>Terms of Use &amp; Editorial Disclaimer</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Terms of Service
        </h1>
        <p className="text-sm text-stone-500">
          Last Updated: December 2026 · Applies to {CUSTOMER_DOMAIN} and {PARTNER_DOMAIN}
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="bg-stone-50 border border-stone-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>1. Personal Informational Websites Only (Not a Registered Company)</span>
          </h2>
          <p>
            <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong> are independent personal informational websites and are not operated by a registered company or commercial entity. We publish free browser-based calculators, meal planners, QR menu templates, and informational articles only. We do not offer any commercial services, sell food, process orders, or collect subscription fees.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">2. Calculator &amp; FSSAI Tool Estimates</h2>
          <p>
            All profit estimates, food cost percentages, meal-plan savings, and 14-digit FSSAI structural analyses are provided for informational convenience only. They do not constitute legal, tax, accounting, or regulatory advice. Before starting any food activity or relying on any FSSAI license status, always verify official rules and registrations directly at{' '}
            <a
              href="https://foscos.fssai.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-700 font-bold underline"
            >
              foscos.fssai.gov.in
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">3. Advertising &amp; Affiliate Links</h2>
          <p>
            These websites may display third-party advertisements (such as Google AdSense) and include Amazon.in Associates affiliate links. Clicking an external link or purchasing from a third-party seller such as Amazon.in is governed solely by that seller’s own terms and policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">4. Governing Law &amp; Contact</h2>
          <p>
            These Terms are governed by the laws of India. Questions may be sent via email on our{' '}
            <Link href="/contact" className="text-orange-700 font-bold underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
