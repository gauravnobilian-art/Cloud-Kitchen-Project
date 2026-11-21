'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  ChefHat,
  Menu,
  X,
  Download,
  MapPin,
  UtensilsCrossed
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import InstallAppModal from './InstallAppModal';
import { getPartnerUrl } from '@/lib/domains';

export default function Navbar() {
  const pathname = usePathname();
  const { totalCount, subtotal } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  // If we are inside /admin, /partner dashboard, or /rasoi portal, we don't show the customer navbar
  const isAdminRoute = pathname?.startsWith('/admin');
  const isPartnerDashboard = pathname?.startsWith('/partner/dashboard');
  const isRasoiPortal = pathname?.startsWith('/rasoi');

  if (isAdminRoute || isPartnerDashboard || isRasoiPortal) {
    return null; // Admin and Kitchen Partners have their own specialized management dashboards!
  }

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname?.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Customer Logo & Brand Name */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/15 group-hover:scale-105 transition-transform">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xl tracking-tight text-stone-900">
                    The Cloud <span className="text-orange-600 font-extrabold">Kitchen</span>
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                    Direct Desi Food
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-medium">
                  Verified Local Home Chefs · 0% Aggregator Markups
                </p>
              </div>
            </Link>

            {/* Desktop Customer Navigation - STRICTLY CUSTOMER FOCUSED */}
            <nav className="hidden md:flex items-center gap-1.5">
              <Link
                href="/"
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive('/') && pathname === '/'
                    ? 'bg-stone-100 text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Explore Kitchens
              </Link>

              <Link
                href="/?category=North Indian"
                className="px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-50"
              >
                Ghar Ki Thalis
              </Link>

              <Link
                href="/?category=Biryani"
                className="px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-50"
              >
                Dum Biryani
              </Link>

              <Link
                href="/?category=Satvik"
                className="px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-50"
              >
                Satvik & Jain
              </Link>

              {/* Discrete Partner link */}
              <a
                href={getPartnerUrl('/partner/onboard')}
                className="flex items-center gap-1.5 ml-2 px-3.5 py-2 rounded-xl text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 transition-colors"
              >
                <ChefHat className="w-3.5 h-3.5 text-orange-600" />
                <span>Partner With Us</span>
              </a>

              {/* Install PWA / Desktop App Button */}
              <button
                onClick={() => setInstallModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                title="Save on Desktop or Android phone"
              >
                <Download className="w-3.5 h-3.5 text-orange-600" />
                <span>Save App</span>
              </button>
            </nav>

            {/* Cart & Mobile Hamburger */}
            <div className="flex items-center gap-3">
              <Link
                href="/cart"
                className="relative flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-stone-900 text-white hover:bg-stone-800 transition-all shadow-sm"
              >
                <ShoppingBag className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold hidden sm:inline">My Cart</span>
                {totalCount > 0 ? (
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 bg-orange-600 text-white text-[11px] font-black rounded-full flex items-center justify-center">
                      {totalCount}
                    </span>
                    <span className="text-xs text-orange-200 font-medium">· ₹{subtotal}</span>
                  </div>
                ) : (
                  <span className="text-xs text-stone-400">0</span>
                )}
              </Link>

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

        {/* Mobile Customer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-4 space-y-1 text-xs font-bold">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-stone-800 hover:bg-stone-50"
            >
              Explore Kitchens
            </Link>
            <Link
              href="/?category=North Indian"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50"
            >
              Ghar Ki Thalis
            </Link>
            <Link
              href="/?category=Biryani"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50"
            >
              Dum Biryani
            </Link>
            <Link
              href="/?category=Satvik"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-stone-600 hover:bg-stone-50"
            >
              Satvik & Jain Meals
            </Link>
            <a
              href={getPartnerUrl('/partner/onboard')}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-orange-700 bg-orange-50 hover:bg-orange-100"
            >
              <span className="flex items-center gap-2">
                <ChefHat className="w-4 h-4" /> Partner With Us (Chef Signup)
              </span>
              <span className="text-[10px] font-extrabold bg-orange-200 text-orange-900 px-1.5 py-0.5 rounded">
                ₹501 Setup
              </span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setInstallModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-stone-700 bg-stone-100 hover:bg-stone-200"
            >
              <span className="flex items-center gap-2">
                <Download className="w-4 h-4 text-orange-600" /> Save App on Desktop & Android
              </span>
              <span className="text-[10px] font-bold bg-white px-1.5 py-0.5 rounded border">PWA</span>
            </button>
          </div>
        )}
      </header>

      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </>
  );
}
