'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChefHat,
  ShieldCheck,
  Lock,
  ArrowRight,
  ExternalLink,
  Store,
  DollarSign,
  Award,
  Sparkles,
  CheckCircle2,
  Navigation,
  FileSpreadsheet
} from 'lucide-react';
import { CUSTOMER_DOMAIN } from '@/lib/domains';

export default function RasoiPortalLandingPage() {
  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 pb-20">
      {/* Top Banner */}
      <div className="bg-stone-900 text-stone-300 py-2.5 px-4 text-center text-xs font-semibold flex items-center justify-center gap-2 border-b border-stone-800">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Official Partner & Management Infrastructure for The Cloud Kitchen Network</span>
      </div>

      {/* Hero Header */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-900 text-xs font-black uppercase tracking-wider border border-orange-200">
          <ChefHat className="w-4 h-4 text-orange-600" />
          <span>rasoi.online · Cloud Kitchen Partner & Admin Portal</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-stone-900 leading-tight">
          The Operating System for <br />
          <span className="text-orange-700 font-serif italic font-normal">
            Independent Cloud Kitchens in Bharat.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 font-medium">
          Zero aggregator commissions. 100% direct customer UPI payouts. Manage your orders, menu, delivery radius, and FSSAI credentials in one unified dashboard.
        </p>

        {/* Customer site link */}
        <div className="pt-2">
          <a
            href={`https://${CUSTOMER_DOMAIN}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-100 px-4 py-2 rounded-xl border border-stone-300 shadow-2xs transition-colors"
          >
            <span>Looking for delicious food? Visit Customer Storefront ({CUSTOMER_DOMAIN})</span>
            <ExternalLink className="w-3.5 h-3.5 text-orange-600" />
          </a>
        </div>
      </header>

      {/* Main Dual Gateways Grid */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        {/* GATEWAY 1: Kitchen Partner */}
        <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-md hover:shadow-xl transition-all flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center border border-orange-200">
              <Store className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-800 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                Kitchen Partner Portal
              </span>
              <h2 className="text-2xl font-black text-stone-900 mt-2">
                Home Chefs & Cloud Kitchens
              </h2>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                Log into your isolated Kitchen Display System (KDS) using your registered 10-digit mobile number and WhatsApp OTP.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Live incoming customer orders stream (Real-time KDS)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Menu pricing, photos & live out-of-stock toggles</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Self-delivery boundary & pinpoint GPS slider (1–25 km)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Govt FoSCoS FSSAI registry auto-validation</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-stone-100">
            <Link
              href="/partner/login"
              className="w-full py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <ChefHat className="w-4 h-4" />
              <span>Partner Login (Mobile + OTP)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/partner/onboard"
              className="w-full py-3 px-4 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Onboard New Kitchen (₹501 Setup + ₹201/mo)</span>
            </Link>
          </div>
        </div>

        {/* GATEWAY 2: Super Admin */}
        <div className="bg-stone-900 text-white rounded-3xl p-8 border border-stone-800 shadow-md hover:shadow-xl transition-all flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-stone-800 text-amber-400 flex items-center justify-center border border-stone-700">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 bg-stone-800 px-2 py-0.5 rounded border border-stone-700">
                Super Admin Console
              </span>
              <h2 className="text-2xl font-black text-white mt-2">
                Platform Founder Command
              </h2>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Secured via Master Password and RFC 6238 Google Authenticator TOTP two-factor authentication.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-stone-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>In-app AI Platform Copilot (Modify code & DB)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>1-Click CSV Exports (All Partners & Customer Orders)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>FSSAI Sentinel desk & statutory license audit</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Monthly Recurring Revenue (MRR) & UPI AutoPay tracker</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-stone-800">
            <Link
              href="/admin/login"
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>Admin 2FA Login (Google Authenticator)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <div className="text-center text-[11px] text-stone-500 pt-1">
              Zero static passwords exposed · Cryptographically signed sessions
            </div>
          </div>
        </div>
      </main>

      {/* Platform Value Pillars */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-stone-600">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>0% Commission Payouts</span>
            </div>
            <p className="text-stone-500 leading-relaxed">
              Customer payments route straight to the kitchen owner's personal UPI ID. The platform takes zero percentage cuts.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
              <Navigation className="w-4 h-4 text-sky-600" />
              <span>Zero-Cost Haversine Engine</span>
            </div>
            <p className="text-stone-500 leading-relaxed">
              Hyperlocal self-delivery radius prevents out-of-boundary orders with zero recurring Google Maps API bills.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
              <FileSpreadsheet className="w-4 h-4 text-purple-600" />
              <span>Instant Data Ownership</span>
            </div>
            <p className="text-stone-500 leading-relaxed">
              Super Admin and Kitchen Partners retain complete access and download rights to customer contacts and fulfillment metrics.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
