'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChefHat,
  Store,
  ArrowRight,
  ExternalLink,
  DollarSign,
  QrCode,
  MessageCircle,
  Receipt,
  Navigation,
  Sparkles,
  CheckCircle2,
  HeartHandshake
} from 'lucide-react';
import { CUSTOMER_DOMAIN } from '@/lib/domains';

export default function RasoiPortalLandingPage() {
  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 pb-20">
      {/* Top Banner */}
      <div className="bg-orange-600 text-white py-2 px-4 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-xs">
        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
        <span>Welcome to Rasoi · Bharat&apos;s Zero-Commission Kitchen &amp; Home Chef Ecosystem</span>
      </div>

      {/* Hero Header */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-950 text-xs font-black uppercase tracking-wider border border-orange-200">
          <ChefHat className="w-4 h-4 text-orange-600" />
          <span>rasoi.online · Kitchen Partner Command</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-stone-900 leading-tight">
          Keep 100% of Your Profits. <br />
          <span className="text-orange-700 font-serif italic font-normal">
            Your Kitchen, Your Menu, Your Customers.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 font-medium">
          Say goodbye to 30% aggregator commissions. Get your own digital storefront, printable QR standees, WhatsApp ordering, and a live Kitchen Display System (KDS).
        </p>

        {/* Customer site link */}
        <div className="pt-2">
          <a
            href={`https://${CUSTOMER_DOMAIN}`}
            className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-stone-950 bg-white hover:bg-stone-50 px-4 py-2.5 rounded-xl border border-stone-300 shadow-2xs transition-colors"
          >
            <span>Hungry? Order delicious homemade food at {CUSTOMER_DOMAIN}</span>
            <ExternalLink className="w-3.5 h-3.5 text-orange-600" />
          </a>
        </div>
      </header>

      {/* Main Partner Gateways Grid */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        {/* GATEWAY 1: Existing Kitchen Partner Login */}
        <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center border border-orange-200">
              <Store className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-800 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                Active Kitchen Partners
              </span>
              <h2 className="text-2xl font-black text-stone-900 mt-2">
                Partner Kitchen Login
              </h2>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                Access your real-time Kitchen Display System (KDS) and manage incoming orders instantly.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Live order alerts with sound &amp; status tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Instant &quot;Available / Sold Out&quot; dish toggle</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>One-click KOT &amp; delivery slip printing</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Customer contact book &amp; WhatsApp broadcast</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-stone-100">
            <Link
              href="/partner/login"
              className="w-full py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <ChefHat className="w-4 h-4" />
              <span>Login with Mobile Number (OTP)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* GATEWAY 2: Onboard New Kitchen */}
        <div className="bg-linear-to-br from-stone-900 to-stone-800 text-white rounded-3xl p-8 border border-stone-700 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-stone-700 text-amber-400 flex items-center justify-center border border-stone-600">
              <Sparkles className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 bg-stone-800 px-2 py-0.5 rounded border border-stone-700">
                New Home Chefs &amp; Cloud Kitchens
              </span>
              <h2 className="text-2xl font-black text-white mt-2">
                Start Your Online Kitchen
              </h2>
              <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                Take your culinary passion online in under 3 minutes with zero technical knowledge required.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-stone-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Free custom QR code standee &amp; packaging sticker</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Direct WhatsApp ordering link for Instagram &amp; groups</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Set your own delivery radius &amp; fees (1–25 km)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Govt FoSCoS FSSAI certification badge</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-stone-700">
            <Link
              href="/partner/onboard"
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <HeartHandshake className="w-4 h-4 text-stone-950" />
              <span>Onboard Your Kitchen (₹501 Setup + ₹201/mo)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      {/* Platform Value Pillars Inspired by My Rasoi */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12">
        <div className="text-center mb-6">
          <h3 className="text-base font-extrabold text-stone-900">Everything You Need to Run an Online Food Business</h3>
          <p className="text-xs text-stone-500">Built specifically for home chefs, tiffin services, and independent cloud kitchens.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-stone-600">
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-stone-900 text-sm">0% Commission</h4>
            <p className="text-stone-500 leading-relaxed">
              Customers pay directly to your personal UPI ID. Keep 100% of your menu price without aggregator deductions.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-stone-900 text-sm">Printable QR Standee</h4>
            <p className="text-stone-500 leading-relaxed">
              Generate instant, high-res QR posters to stick on delivery boxes, takeaway bags, or dining tables.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-stone-900 text-sm">WhatsApp Ordering</h4>
            <p className="text-stone-500 leading-relaxed">
              Share your direct menu link on WhatsApp or Instagram bio. Customers can order with 1 tap directly into WhatsApp!
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-stone-900 text-sm">KOT &amp; Delivery Slips</h4>
            <p className="text-stone-500 leading-relaxed">
              Print clean Kitchen Order Tickets (KOT) formatted for thermal receipt printers or standard paper in 1 tap.
            </p>
          </div>
        </div>
      </section>

      {/* Discrete Footer */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 text-center text-xs text-stone-400 space-y-2">
        <p>© 2026 The Cloud Kitchen Network · Powered by Rasoi Infrastructure</p>
        <p className="text-[11px] text-stone-400">
          Serving Home Chefs &amp; Food Entrepreneurs Across Bharat
        </p>
      </footer>
    </div>
  );
}
