import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Lock } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-slate-800">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to The Cloud Kitchen</span>
      </Link>

      <div className="space-y-3 border-b border-stone-200 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>DPDP Act 2023 Compliant</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Privacy & Data Protection Policy
        </h1>
        <p className="text-sm text-stone-500">
          Digital Personal Data Protection Act, 2023 (Republic of India)
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">1. Data Minimization & Collection Notice</h2>
          <p>
            <strong>The Cloud Kitchen</strong> operates on strict zero-surveillance and data minimization principles. We collect only data strictly necessary to route food orders:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Customer Name & Mobile Number:</strong> Required to contact you regarding order cooking and delivery handover.</li>
            <li><strong>Delivery Address:</strong> Used strictly by the kitchen and delivery partner to complete your drop-off.</li>
            <li><strong>Kitchen Operator Information:</strong> Name, phone, operating facility address, FSSAI registration certificate, and UPI handle.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">2. No Third-Party Data Monetization</h2>
          <p>
            We do <strong>not</strong> sell, rent, monetize, or trade your personal data, phone numbers, or order habits with advertising networks, third-party brokerages, or marketing trackers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">3. Rights of the Data Principal</h2>
          <p>
            Under the Digital Personal Data Protection Act (DPDP Act, 2023), you hold the right to review, update, or request the deletion of your personal records from our system. To request record purge, contact the founder via the Admin desk.
          </p>
        </section>
      </div>
    </div>
  );
}
