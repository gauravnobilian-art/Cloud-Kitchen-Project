'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { validateAndAnalyzeFSSAI, FSSAIVerificationResult } from '@/lib/fssai';
import AdSlot from '@/components/AdSlot';
import AmazonProductGrid from '@/components/AmazonProductGrid';
import { KITCHEN_GEAR_ITEMS } from '@/lib/monetization';

export default function FSSAICheckerPage() {
  const [licenseInput, setLicenseInput] = useState('10723001004589');
  const [stateHint, setStateHint] = useState('');
  const [result, setResult] = useState<FSSAIVerificationResult | null>(() =>
    validateAndAnalyzeFSSAI('10723001004589')
  );

  // Eligibility Estimator state
  const [turnoverBand, setTurnoverBand] = useState<'under12L' | '12Lto20Cr' | 'above20Cr'>('under12L');
  const [multiState, setMultiState] = useState(false);

  const eligibility = useMemo(() => {
    if (turnoverBand === 'above20Cr' || multiState) {
      return {
        tier: 'FSSAI Central License (Form B)',
        fee: '₹7,500 / year',
        summary: 'Required for businesses exceeding ₹20 Crore annual turnover or operating across multiple states.',
        docs: [
          'Identity & address proof of proprietor/partners/directors',
          'Premises proof (Rent agreement / Utility bill / NOC)',
          'Food Safety Management System (FSMS) plan & water test report',
          'List of food categories & kitchen layout plan',
        ],
      };
    }
    if (turnoverBand === '12Lto20Cr') {
      return {
        tier: 'FSSAI State License (Form B)',
        fee: '₹2,000 – ₹5,000 / year',
        summary: 'Required for medium cloud kitchens and restaurants with ₹12 Lakh to ₹20 Crore annual turnover within one state.',
        docs: [
          'Passport photo + Aadhaar/PAN of owner',
          'Rent agreement or property ownership proof + owner NOC',
          'Kitchen floor plan & equipment list',
          'Water potability test report from NABL-accredited lab',
        ],
      };
    }
    return {
      tier: 'FSSAI Basic Registration (Form A)',
      fee: '₹100 / year (official govt fee)',
      summary: 'Ideal for home chefs, tiffin services, and small cloud kitchens with annual turnover up to ₹12 Lakh.',
      docs: [
        'Passport-size photograph of the home chef/applicant',
        'Government photo ID (Aadhaar / PAN / Voter ID)',
        'Address proof of kitchen premises (electricity/gas bill or rent agreement)',
      ],
    };
  }, [turnoverBand, multiState]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(validateAndAnalyzeFSSAI(licenseInput, stateHint || undefined));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Hub</span>
        </Link>
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Free Educational FSSAI Tool</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          14-Digit FSSAI Format Analyzer &amp; License Estimator
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Decode what the 14 digits of an Indian FSSAI number represent (license tier, state code, registration year) and check whether your home kitchen needs Basic Registration (₹100/yr) or a State License.
        </p>
      </div>

      <AdSlot variant="banner" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Part 1: 14-Digit Decoder */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200 p-6 sm:p-7 shadow-sm space-y-5">
          <h2 className="text-lg font-extrabold text-stone-900">
            1. Decode Any 14-Digit FSSAI Number
          </h2>
          <form onSubmit={handleAnalyze} className="space-y-4">
            <label className="block space-y-1.5 text-xs font-bold text-stone-700">
              <span>14-Digit FSSAI Number</span>
              <input
                type="text"
                maxLength={18}
                placeholder="e.g. 10723001004589"
                value={licenseInput}
                onChange={(e) => setLicenseInput(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-mono font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-bold text-stone-700">
              <span>Kitchen State (Optional cross-check)</span>
              <input
                type="text"
                placeholder="e.g. Bihar, Delhi, Maharashtra, Karnataka"
                value={stateHint}
                onChange={(e) => setStateHint(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors"
            >
              Analyze 14-Digit Structure
            </button>
          </form>

          {result && (
            <div
              className={`rounded-2xl p-5 border space-y-3 ${
                result.isValidFormat
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-sm text-stone-900">
                  {result.isValidFormat ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                  <span>{result.isValidFormat ? result.licenseType : 'Invalid 14-Digit Format'}</span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-stone-200">
                  Score: {result.confidenceScore}%
                </span>
              </div>

              <ul className="text-xs text-stone-700 space-y-1.5">
                {result.aiNotes.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>

              <p className="text-[11px] text-stone-500 pt-2 border-t border-stone-200/70">
                Note: This tool checks structural format and state codes only. Always confirm active registration status on the official government FoSCoS portal.
              </p>
            </div>
          )}
        </div>

        {/* Part 2: License Tier Estimator */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200 p-6 sm:p-7 shadow-sm space-y-5">
          <h2 className="text-lg font-extrabold text-stone-900">
            2. Which FSSAI License Does Your Kitchen Need?
          </h2>

          <div className="space-y-3">
            <div className="text-xs font-bold text-stone-700">Expected Annual Food Turnover</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-bold">
              {[
                { id: 'under12L', label: 'Up to ₹12 Lakh' },
                { id: '12Lto20Cr', label: '₹12L – ₹20 Crore' },
                { id: 'above20Cr', label: 'Above ₹20 Crore' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTurnoverBand(opt.id as typeof turnoverBand)}
                  className={`p-3 rounded-xl border text-center transition-colors ${
                    turnoverBand === opt.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-stone-700 pt-1">
              <input
                type="checkbox"
                checked={multiState}
                onChange={(e) => setMultiState(e.target.checked)}
                className="rounded border-stone-300 accent-orange-600"
              />
              <span>Kitchen / Brand operates across multiple Indian states</span>
            </label>
          </div>

          <div className="rounded-2xl bg-stone-900 text-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Recommended Category
              </span>
              <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full">
                {eligibility.fee}
              </span>
            </div>
            <h3 className="text-xl font-black">{eligibility.tier}</h3>
            <p className="text-xs text-stone-300 leading-relaxed">{eligibility.summary}</p>
            <div className="pt-2 border-t border-stone-800 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Typical Document Checklist</span>
              </div>
              <ul className="text-xs text-stone-200 space-y-1">
                {eligibility.docs.map((doc) => (
                  <li key={doc}>• {doc}</li>
                ))}
              </ul>
            </div>
          </div>

          <a
            href="https://foscos.fssai.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
          >
            <span>Apply Directly on Official FoSCoS Portal (No Agents Needed)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <AmazonProductGrid
        title="FSSAI Hygiene &amp; Food-Safety Starter Kit"
        subtitle="Essential Schedule 4 compliance items for Indian home chefs and cloud kitchens."
        items={KITCHEN_GEAR_ITEMS.filter((i) =>
          ['hygiene-starter-pack', 'digital-food-thermometer', 'leak-proof-containers', 'tamper-evident-seals'].includes(i.id)
        )}
        columns={4}
        compact
      />

      <AdSlot variant="inline" />
    </div>
  );
}
