import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export const metadata: Metadata = {
  title: 'Privacy Policy | The Cloud Kitchen',
  description:
    'How The Cloud Kitchen handles the information you enter into its calculators, the cookies the site and its advertising partners use, and the choices you have.',
  alternates: { canonical: '/privacy' },
};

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
          <h2 className="text-base font-extrabold text-stone-900">1. Minimal Data Collection</h2>
          <p>
            <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong> are personal informational websites (not a registered company). Our interactive tools run locally in your browser without account registration. The only personal information processed is what you voluntarily submit in our email Contact Us form (name, email address, and message) solely to reply to your inquiry.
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
          <h2 className="text-base font-extrabold text-stone-900">3. Amazon Associates &amp; External Links</h2>
          <p>
            As an Amazon Associate, we earn from qualifying purchases made through links to Amazon.in. External retail websites operate under their own privacy policies and cookie notices.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">4. Contact</h2>
          <p>
            For any privacy questions or inquiries under applicable Indian law, please submit a message via our{' '}
            <Link href="/contact" className="text-orange-700 font-bold underline">
              Contact Us form
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
