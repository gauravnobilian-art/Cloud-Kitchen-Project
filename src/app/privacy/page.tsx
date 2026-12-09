import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';
import { CONTACT_EMAIL } from '@/lib/monetization';

export default function PrivacyPolicyPage() {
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Privacy, Cookies &amp; AdSense Notice</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Privacy &amp; Cookie Policy
        </h1>
        <p className="text-sm text-stone-500">
          Updated December 2026 · Covers {CUSTOMER_DOMAIN} &amp; {PARTNER_DOMAIN}
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">1. Client-Side Tools &amp; Minimal Data</h2>
          <p>
            Our interactive tools—including the Profit Calculator, Weekly Tiffin Planner, FSSAI Format Checker, and QR Menu Maker—run locally in your browser. We do not require account registration and do not collect or sell personal phone numbers, addresses, or payment details.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">2. Google AdSense &amp; Third-Party Advertising Cookies</h2>
          <p>
            Third-party vendors, including Google, may use cookies to serve ads based on a visitor’s prior visits to this website or other websites on the internet.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Google’s use of advertising cookies enables it and its partners to serve ads based on your visit to our sites and/or other sites on the Internet.
            </li>
            <li>
              Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-700 font-bold underline"
              >
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-700 font-bold underline"
              >
                aboutads.info
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">3. Affiliate Links Disclosure</h2>
          <p>
            Some product and equipment checklist links on our Gear &amp; Guide pages point to Amazon.in or other external merchants. Those external sites operate under their own privacy policies and cookie notices.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">4. DPDP Act 2023 &amp; Contact</h2>
          <p>
            In line with India’s Digital Personal Data Protection Act, 2023, you may email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-orange-700 font-bold underline">
              {CONTACT_EMAIL}
            </a>{' '}
            for any privacy questions or requests.
          </p>
        </section>
      </div>
    </div>
  );
}
