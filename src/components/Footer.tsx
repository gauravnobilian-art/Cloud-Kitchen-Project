'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChefHat, ShieldCheck, Heart, Download, Scale, Lock } from 'lucide-react';
import InstallAppModal from './InstallAppModal';

export default function Footer() {
  const [installModalOpen, setInstallModalOpen] = useState(false);

  return (
    <>
      <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 pt-14 pb-8 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Story */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold">
                  <ChefHat className="w-5 h-5" />
                </div>
                <span className="font-black text-xl text-white tracking-tight">
                  The Cloud <span className="text-orange-500">Kitchen</span>
                </span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                Bharat&apos;s direct home chef & cloud kitchen platform. Zero commissions on food sales, direct UPI bank settlements, and verified FSSAI compliance.
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1.5 rounded-lg w-fit">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>100% Verified FSSAI Intermediary</span>
              </div>
            </div>

            {/* Ordering & Food (Customers) */}
            <div className="space-y-3">
              <h3 className="text-white font-bold text-xs uppercase tracking-wider">
                For Food Lovers
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/" className="hover:text-white transition-colors">
                    Explore All Kitchens
                  </Link>
                </li>
                <li>
                  <Link href="/?category=North Indian" className="hover:text-white transition-colors">
                    Ghar Ki Thalis & Subzi
                  </Link>
                </li>
                <li>
                  <Link href="/?category=Biryani" className="hover:text-white transition-colors">
                    Clay Handi Dum Biryani
                  </Link>
                </li>
                <li>
                  <Link href="/?category=Satvik" className="hover:text-white transition-colors">
                    Pure Jain & Cold-Pressed Food
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white transition-colors">
                    My Order Cart
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kitchen Partner Hub (Restaurant / Delivery Partners) */}
            <div className="space-y-3">
              <h3 className="text-white font-bold text-xs uppercase tracking-wider">
                Restaurant Partners
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/partner/onboard" className="hover:text-white transition-colors flex items-center gap-1.5">
                    <span>Register Your Kitchen</span>
                    <span className="bg-orange-600 text-white text-[9px] px-1.5 py-0.5 rounded font-black">₹501 Setup</span>
                  </Link>
                </li>
                <li>
                  <Link href="/partner/login" className="hover:text-white transition-colors">
                    Partner Portal (KDS Login)
                  </Link>
                </li>
                <li>
                  <Link href="/fssai-compliance" className="hover:text-white transition-colors">
                    FSSAI Licensing Guidelines
                  </Link>
                </li>
                <li>
                  <span className="text-emerald-400 font-semibold">0% Commission on Food Sales</span>
                </li>
              </ul>
            </div>

            {/* Legal & App Installation */}
            <div className="space-y-3">
              <h3 className="text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-stone-400" />
                <span>Statutory Compliance</span>
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Service (IT Act Sec 79)
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy (DPDP Act 2023)
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-white transition-colors">
                    Refund & Cancellation Rules
                  </Link>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  onClick={() => setInstallModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl text-xs font-bold border border-stone-700 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-orange-400" />
                  <span>Get Mobile / Desktop App</span>
                </button>
              </div>
            </div>
          </div>

          {/* Statutory Intermediary Disclaimer Bar */}
          <div className="bg-stone-950/80 rounded-2xl p-4 border border-stone-800 text-[11px] text-stone-400 leading-relaxed space-y-1.5">
            <div className="font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              <span>Legal Intermediary Disclosure & Safe Harbor Notice</span>
            </div>
            <p>
              The Cloud Kitchen operates solely as an electronic e-commerce marketplace and software intermediary pursuant to Section 79 of the Information Technology Act, 2000. All kitchens and chefs listed on this platform are independent third-party Food Business Operators (FBOs) holding mandatory FSSAI registrations. The Cloud Kitchen does not own kitchen premises, prepare or inspect food, or employ delivery fleets. Civil, penal, and consumer liability regarding food hygiene, quality, packaging, freshness, and direct taxes resides entirely with the respective culinary partner.
            </p>
          </div>

          {/* Bottom Copyright & Discreet Staff Link */}
          <div className="border-t border-stone-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
            <p>© {new Date().getFullYear()} The Cloud Kitchen. Built for Indian Food Entrepreneurs.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> in New Delhi, India
              </span>
              <span className="text-stone-700">·</span>
              <Link href="/admin/login" className="text-stone-600 hover:text-stone-400 flex items-center gap-1" title="Restricted Staff Desk">
                <Lock className="w-3 h-3" />
                <span>Console</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </>
  );
}
