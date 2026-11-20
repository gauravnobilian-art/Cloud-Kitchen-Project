import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Scale, FileText, CheckCircle2 } from 'lucide-react';

export default function TermsOfServicePage() {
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider">
          <Scale className="w-3.5 h-3.5" />
          <span>Statutory Legal Document · Intermediary Safe Harbor</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Terms of Service & Platform Agreement
        </h1>
        <p className="text-sm text-stone-500">
          Last Updated: November 2026 · Effective across the Republic of India
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6">
        {/* Section 1: Intermediary Status */}
        <section className="bg-stone-50 border border-stone-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>1. Platform Status as a Technology Intermediary (Safe Harbor Notice)</span>
          </h2>
          <p className="text-stone-700">
            <strong>The Cloud Kitchen</strong> operates strictly as an electronic marketplace and technology intermediary under <strong>Section 79 of the Information Technology Act, 2000</strong> (read with the Information Technology [Intermediary Guidelines and Digital Media Ethics Code] Rules, 2021).
          </p>
          <p className="text-stone-700">
            The Platform provides online discovery, listing, menu presentation, and software facilitation services connecting end-users (&ldquo;Customers&rdquo;) with independent licensed culinary entities, home chefs, and cloud kitchens (&ldquo;Food Business Operators&rdquo; or &ldquo;FBOs&rdquo;).
          </p>
          <div className="p-3 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 font-medium">
            <strong>Crucial Clarification:</strong> The Cloud Kitchen does not own, manage, lease, or operate kitchen premises; does not prepare, handle, cook, or inspect food products; and does not employ culinary staff or delivery personnel. All food preparation and handling is carried out independently by the respective FBO.
          </div>
        </section>

        {/* Section 2: Food Safety & FSSAI Liability */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-stone-900">
            2. Food Quality, Hygiene & FSSAI Regulatory Compliance
          </h2>
          <p>
            Under Section 26 and Section 27 of the <strong>Food Safety and Standards Act, 2006 (FSS Act)</strong>, the sole, comprehensive, and non-delegable legal liability for food safety, quality, raw material sourcing, nutritional disclosures, allergens, contamination, foreign particles, hygiene, adulteration, and proper food-grade packaging lies exclusively with the respective <strong>Food Business Operator (Kitchen Partner)</strong>.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
            <li>
              Every kitchen listed on The Cloud Kitchen is required to hold and maintain a valid 14-digit FSSAI License or Registration certificate.
            </li>
            <li>
              The customer agrees that any civil, consumer, or penal claims arising from foodborne illness, allergic reactions, substandard preparation, incorrect portions, or temperature issues must be addressed directly to the responsible Kitchen Partner.
            </li>
          </ul>
        </section>

        {/* Section 3: Pricing & 0% Commission Subscription Model */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-stone-900">
            3. Pricing, Payments & Direct UPI Settlements
          </h2>
          <p>
            The Cloud Kitchen charges listed Kitchen Partners a one-time onboarding fee of <strong>₹501</strong> upon registration, followed by a monthly software listing fee of <strong>₹201/month</strong> (&ldquo;Active Kitchen Pass&rdquo;) for access to software management tools, storefront hosting, and the Kitchen Display System (KDS).
          </p>
          <p>
            <strong>Zero Commission on Food Sales:</strong> The Platform deducts 0% commission from food sales. When a customer pays via direct UPI intent, funds are settled directly to the designated bank account or UPI handle of the kitchen operator. The Platform does not hold customer funds in escrow.
          </p>
        </section>

        {/* Section 4: Limitation of Liability */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-stone-900">
            4. Limitation of Platform Liability
          </h2>
          <p>
            To the maximum extent permitted by applicable Indian law, The Cloud Kitchen, its solo proprietor, affiliates, developers, and agents shall not be liable for any indirect, incidental, punitive, special, or consequential damages resulting from:
          </p>
          <ol className="list-decimal pl-5 space-y-1 text-stone-600">
            <li>Food preparation defects, spoilage, or health impacts caused by partner kitchens.</li>
            <li>Transit delays, third-party delivery mishaps, or inclement weather conditions.</li>
            <li>Inaccuracies in menu descriptions, ingredient lists, or pricing published by kitchens.</li>
            <li>UPI banking network outages, merchant bank reversals, or telecommunication downtime.</li>
          </ol>
        </section>

        {/* Section 5: Governing Law & Jurisdiction */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-stone-900">
            5. Governing Law & Dispute Resolution
          </h2>
          <p>
            These Terms are governed by the laws of India. Any legal dispute, controversy, or claim arising out of or relating to these terms shall be subject to the exclusive jurisdiction of the competent courts in New Delhi, India.
          </p>
        </section>
      </div>

      <div className="pt-6 border-t border-stone-200 flex flex-wrap gap-4 text-xs font-semibold text-stone-600">
        <Link href="/privacy" className="hover:text-stone-900 underline">Privacy Policy (DPDP Act)</Link>
        <Link href="/refund-policy" className="hover:text-stone-900 underline">Refund & Cancellation Terms</Link>
        <Link href="/fssai-compliance" className="hover:text-stone-900 underline">FSSAI Intermediary Guidelines</Link>
      </div>
    </div>
  );
}
