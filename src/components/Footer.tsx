'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChefHat, ShieldCheck, Heart, Download, Scale } from 'lucide-react';
import InstallAppModal from './InstallAppModal';
import { getPartnerUrl } from '@/lib/domains';

export default function Footer() {
  const [installModalOpen, setInstallModalOpen] = useState(false);

  return (
    <>
      <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 pt-14 pb-8 mt-20 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Story */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold">
                  <ChefHat className="w-5 h-5" />
                </div>
                <span className="font-black text-xl text-white tracking-tight">
                  The Cloud <span className="text-orange-500">Kitchen</span>
                </span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                Free Indian food-cost calculators, weekly tiffin meal planners, FSSAI compliance tools, and culinary playbooks built for home cooks and aspiring kitchen founders.
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1.5 rounded-lg w-fit">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>100% Free Educational Hub</span>
              </div>
            </div>

            {/* Free Tools */}
            <div className="space-y-3">
              <h3 className="text-white font-bold text-xs uppercase tracking-wider">Free Tools</h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/tools/tiffin-planner" className="hover:text-white transition-colors">
                    Weekly Tiffin Meal Planner
                  </Link>
                </li>
                <li>
                  <Link href="/tools/profit-calculator" className="hover:text-white transition-colors">
                    Cloud Kitchen Profit Calculator
                  </Link>
                </li>
                <li>
                  <Link href="/tools/fssai-checker" className="hover:text-white transition-colors">
                    14-Digit FSSAI Analyzer
                  </Link>
                </li>
                <li>
                  <Link href="/tools/qr-menu-maker" className="hover:text-white transition-colors">
                    Printable QR Menu Maker
                  </Link>
                </li>
                <li>
                  <a href={getPartnerUrl('/')} className="hover:text-white transition-colors text-orange-400">
                    Rasoi.online Chef Toolkit
                  </a>
                </li>
              </ul>
            </div>

            {/* Guides & Resources */}
            <div className="space-y-3">
              <h3 className="text-white font-bold text-xs uppercase tracking-wider">Guides &amp; Gear</h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/picks" className="hover:text-white transition-colors">
                    4★+ Buyer Guides &amp; Top Picks
                  </Link>
                </li>
                <li>
                  <Link href="/guides" className="hover:text-white transition-colors">
                    All Culinary &amp; Cost Guides
                  </Link>
                </li>
                <li>
                  <Link href="/gear" className="hover:text-white transition-colors">
                    Kitchen Equipment Checklist
                  </Link>
                </li>
                <li>
                  <Link href="/fssai-compliance" className="hover:text-white transition-colors">
                    FSSAI Hygiene Guidelines
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Contact &amp; Sponsorships
                  </Link>
                </li>
              </ul>
            </div>

            {/* Policies & PWA */}
            <div className="space-y-3">
              <h3 className="text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-stone-400" />
                <span>Policies &amp; Disclosures</span>
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy &amp; Cookie Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-white transition-colors">
                    Affiliate &amp; Billing Disclosure
                  </Link>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  onClick={() => setInstallModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl text-xs font-bold border border-stone-700 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-orange-400" />
                  <span>Save as Desktop / Mobile App</span>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-stone-950/80 rounded-2xl p-4 border border-stone-800 text-[11px] text-stone-400 leading-relaxed">
            <strong className="text-stone-300">Independent Informational Websites &amp; Affiliate Disclosure:</strong> The Cloud Kitchen and Rasoi.online are independent personal informational websites—not a registered company or commercial service. We do not sell food, offer paid services, or process orders. As an Amazon Associate, we earn from qualifying purchases made via our Amazon.in links, and this site may display third-party advertisements.
          </div>

          <div className="border-t border-stone-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
            <p>© {new Date().getFullYear()} The Cloud Kitchen &amp; Rasoi.online · Independent Informational Sites</p>
            <span className="flex items-center gap-1">
              Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> in India
            </span>
          </div>
        </div>
      </footer>

      <InstallAppModal isOpen={installModalOpen} onClose={() => setInstallModalOpen(false)} />
    </>
  );
}
