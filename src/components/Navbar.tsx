'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChefHat, Menu, X, Download, Calculator } from 'lucide-react';
import InstallAppModal from './InstallAppModal';
import { getCustomerUrl, getPartnerUrl } from '@/lib/domains';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [isRasoiHost, setIsRasoiHost] = useState(false);

  useEffect(() => {
    const host = window.location.hostname.toLowerCase();
    setIsRasoiHost(host.includes('rasoi.online') || pathname?.startsWith('/rasoi'));
  }, [pathname]);

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname?.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs transition-all print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/15 group-hover:scale-105 transition-transform">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xl tracking-tight text-stone-900">
                    {isRasoiHost ? (
                      <>
                        Rasoi<span className="text-orange-600 font-extrabold">.online</span>
                      </>
                    ) : (
                      <>
                        The Cloud <span className="text-orange-600 font-extrabold">Kitchen</span>
                      </>
                    )}
                  </span>
                  <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                    {isRasoiHost ? 'Home Chef Toolkit' : 'Food & Meal Hub'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-medium">
                  {isRasoiHost
                    ? 'Live FSSAI Updates, Profit Calculators & Chef Playbooks'
                    : 'Daily Meal Ideas, Tiffin Planner & Indian Food Trends'}
                </p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/"
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive('/') ? 'bg-stone-100 text-stone-900' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Home
              </Link>
              <Link
                href="/tools/tiffin-planner"
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive('/tools/tiffin-planner')
                    ? 'bg-stone-100 text-stone-900 font-bold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Tiffin Planner
              </Link>
              <Link
                href="/tools/profit-calculator"
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive('/tools/profit-calculator')
                    ? 'bg-stone-100 text-stone-900 font-bold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Profit Calculator
              </Link>
              <Link
                href="/picks"
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive('/picks')
                    ? 'bg-stone-100 text-stone-900 font-bold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Top Picks
              </Link>
              <Link
                href="/guides"
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive('/guides')
                    ? 'bg-stone-100 text-stone-900 font-bold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Guides
              </Link>
              <Link
                href="/gear"
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive('/gear')
                    ? 'bg-stone-100 text-stone-900 font-bold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Kitchen Gear
              </Link>
              {isRasoiHost ? (
                <a
                  href={getCustomerUrl('/')}
                  className="flex items-center gap-1.5 ml-2 px-3.5 py-2 rounded-xl text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 transition-colors"
                >
                  <span>Food Hub</span>
                </a>
              ) : (
                <a
                  href={getPartnerUrl('/')}
                  className="flex items-center gap-1.5 ml-2 px-3.5 py-2 rounded-xl text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5 text-orange-600" />
                  <span>Rasoi Toolkit</span>
                </a>
              )}
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setInstallModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors"
                title="Save as Desktop or Android App"
              >
                <Download className="w-3.5 h-3.5 text-orange-600" />
                <span>Save App</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-stone-600 hover:bg-stone-100 transition-colors"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-4 space-y-1 text-xs font-bold">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-800 hover:bg-stone-50">
              Home
            </Link>
            <Link href="/tools/tiffin-planner" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              Weekly Tiffin Planner
            </Link>
            <Link href="/tools/profit-calculator" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              Cloud Kitchen Profit Calculator
            </Link>
            <Link href="/tools/fssai-checker" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              FSSAI License Checker
            </Link>
            <Link href="/tools/qr-menu-maker" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              Printable QR Menu Maker
            </Link>
            <Link href="/picks" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              Top Reviewed Buying Guides
            </Link>
            <Link href="/guides" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              Culinary &amp; Kitchen Guides
            </Link>
            <Link href="/gear" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50">
              Kitchen Equipment Checklist
            </Link>
            <a
              href={isRasoiHost ? getCustomerUrl('/') : getPartnerUrl('/')}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-orange-700 bg-orange-50 hover:bg-orange-100"
            >
              {isRasoiHost ? 'Visit The Cloud Kitchen (Food Hub)' : 'Visit Rasoi.online (Chef Toolkit)'}
            </a>
          </div>
        )}
      </header>

      <InstallAppModal isOpen={installModalOpen} onClose={() => setInstallModalOpen(false)} />
    </>
  );
}
