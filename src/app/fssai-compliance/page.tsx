import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, CheckCircle2, ExternalLink } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FSSAI Licence & Schedule 4 Hygiene Guide for Home Kitchens',
  description:
    'What the 14 digits of an FSSAI number mean, when a home kitchen needs Basic Registration at Rs 100 a year instead of a State Licence, and the Schedule 4 hygiene checklist.',
  alternates: { canonical: '/fssai-compliance' },
};

export default function FSSAICompliancePage() {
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
          <span>Educational FSSAI Compliance Guide</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          FSSAI Licensing &amp; Hygiene Guide for Indian Home Chefs
        </h1>
        <p className="text-sm text-stone-500">
          Plain-English summary based on the Food Safety and Standards (Licensing and Registration of Food Businesses) Regulations
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-extrabold text-emerald-950 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Why Every Home Kitchen Needs a 14-Digit FSSAI Registration</span>
          </h2>
          <p>
            Under Indian law, anyone preparing and selling food—including home-based tiffin services and cloud kitchens—must hold a valid 14-digit FSSAI Registration or License. For most small home kitchens with turnover up to ₹12 Lakh/year, official Basic Registration costs just ₹100/year on the government FoSCoS portal.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/tools/fssai-checker"
              className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold no-underline"
            >
              Open Free FSSAI Checker &amp; Estimator
            </Link>
            <a
              href="https://foscos.fssai.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-bold no-underline"
            >
              <span>Official FoSCoS Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-stone-900">
            Schedule 4 Hygiene Checklist for Home Kitchens
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">1. Potable Filtered Water</h3>
              <p className="text-xs text-stone-600">Use clean, tested drinking water for cooking, ice, and washing raw produce and utensils.</p>
            </div>
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">2. Food-Grade Packaging</h3>
              <p className="text-xs text-stone-600">Pack hot dishes in virgin food-grade (PP-5) or steel containers rather than low-grade recycled plastics.</p>
            </div>
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">3. Temperature &amp; Storage</h3>
              <p className="text-xs text-stone-600">Keep perishables refrigerated below 5°C, cover dry spices in airtight jars, and keep raw meats separate from cooked food.</p>
            </div>
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">4. Personal Hygiene</h3>
              <p className="text-xs text-stone-600">Food handlers should wear clean aprons, hairnets/caps, and keep nails trimmed while prepping meals.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
