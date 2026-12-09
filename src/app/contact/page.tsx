import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Megaphone, Globe } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/monetization';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export default function ContactPage() {
  const mailtoSubject = encodeURIComponent(`Inquiry regarding ${CUSTOMER_DOMAIN} / ${PARTNER_DOMAIN}`);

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
          <Mail className="w-3.5 h-3.5" />
          <span>Contact &amp; Partnerships</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Contact, Sponsorships &amp; Domain Inquiries
        </h1>
        <p className="text-sm text-stone-600">
          Reach out for editorial corrections, tool suggestions, food-brand sponsorships, or inquiries about {CUSTOMER_DOMAIN} and {PARTNER_DOMAIN}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-stone-900">Direct Email</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            For general feedback, privacy requests under India’s DPDP Act 2023, or reporting an inaccurate guide:
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${mailtoSubject}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{CONTACT_EMAIL}</span>
          </a>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Megaphone className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-stone-900">Advertising &amp; Brand Sponsorships</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Interested in sponsoring our calculators or featuring packaging, kitchenware, or culinary software across <strong>{CUSTOMER_DOMAIN}</strong> and <strong>{PARTNER_DOMAIN}</strong>? Email us with your campaign details.
          </p>
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <Globe className="w-4 h-4 text-orange-600" />
            <span>Domains: {CUSTOMER_DOMAIN} · {PARTNER_DOMAIN}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
