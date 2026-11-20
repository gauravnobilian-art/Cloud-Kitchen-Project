import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function FSSAICompliancePage() {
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
          <span>FSSAI E-Commerce FBO Compliance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Food Safety & FSSAI Regulatory Framework
        </h1>
        <p className="text-sm text-stone-500">
          Guidelines issued pursuant to the Food Safety and Standards (Licensing and Registration of Food Businesses) Regulations, 2011
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-extrabold text-emerald-950 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Mandatory 14-Digit FSSAI License Requirement</span>
          </h2>
          <p>
            In strict compliance with directions issued by the Food Safety and Standards Authority of India (FSSAI) for e-commerce platforms, <strong>The Cloud Kitchen strictly prohibits the onboarding or display of any food operator without an active, verified 14-digit FSSAI License or Registration Number</strong>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-stone-900">
            Mandatory Responsibilities for Kitchen Partners (FBOs)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">1. Potable Filtered Water</h3>
              <p className="text-xs text-stone-600">Only clean, tested drinking water conforming to IS 10500 standards shall be used for food preparation and equipment sanitation.</p>
            </div>
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">2. Food-Grade Packaging</h3>
              <p className="text-xs text-stone-600">All prepared food must be packed in virgin food-grade, tamper-evident containers that prevent chemical leaching or spills.</p>
            </div>
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">3. Temperature Monitoring</h3>
              <p className="text-xs text-stone-600">Perishable raw materials must be refrigerated below 5°C and hot food held above 60°C until handover.</p>
            </div>
            <div className="p-4 bg-white border border-stone-200 rounded-xl space-y-1.5">
              <h3 className="font-bold text-xs uppercase text-stone-900">4. Medical Fitness</h3>
              <p className="text-xs text-stone-600">All chefs and food handlers must be free from infectious ailments and wear clean aprons and head covers.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
