'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  UtensilsCrossed,
  ShoppingBag,
  ChefHat,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  Store,
  Download,
  Lock
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import InstallAppModal from './InstallAppModal';

export default function Navbar() {
  const pathname = usePathname();
  const { totalCount, subtotal } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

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
            {/* Logo & Brand Name: The Cloud Kitchen */}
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
                    FSSAI Intermediary
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-medium">
                  Direct Home Chefs & Cloud Kitchens · 0% Commission
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/"
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive('/') && pathname === '/'
                    ? 'bg-stone-100 text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                Browse Kitchens
              </Link>

              <Link
                href="/partner/onboard"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive('/partner/onboard')
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5 text-orange-600" />
                <span>Start Your Kitchen</span>
                <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md">
                  ₹501 Setup
                </span>
              </Link>

              <Link
                href="/partner/login"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive('/partner') && !isActive('/partner/onboard')
                    ? 'bg-stone-100 text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-stone-500" />
                <span>Kitchen Portal (KDS)</span>
              </Link>

              <Link
                href="/admin"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive('/admin')
                    ? 'bg-purple-50 text-purple-700'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Lock className="w-3.5 h-3.5 text-purple-600" />
                <span>Admin Console</span>
              </Link>

              {/* Install PWA / Desktop App Button */}
              <button
                onClick={() => setInstallModalOpen(true)}
                className="flex items-center gap-1.5 ml-1 px-3 py-1.5 rounded-xl text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200/80 transition-all hover:scale-102"
                title="Save on Desktop or Android phone"
              >
                <Download className="w-3.5 h-3.5 text-orange-600" />
                <span>Save App</span>
              </button>
            </nav>

            {/* Cart & Actions */}
            <div className="flex items-center gap-3">
              <Link
                href="/cart"
                className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-all shadow-sm"
              >
                <ShoppingBag className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold hidden sm:inline">Cart</span>
                {totalCount > 0 ? (
                  <div className="flex items-center gap-1">
                    <span className="w-5 h-5 bg-orange-600 text-white text-[11px] font-black rounded-full flex items-center justify-center">
                      {totalCount}
                    </span>
                    <span className="text-xs text-orange-200 font-medium">· ₹{subtotal}</span>
                  </div>
                ) : (
                  <span className="text-xs text-stone-400">0</span>
                )}
              </Link>

              {/* Mobile menu toggle */}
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

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-4 space-y-1 text-sm font-medium">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-stone-800 hover:bg-stone-50"
            >
              Browse Kitchens
            </Link>
            <Link
              href="/partner/onboard"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-orange-700 hover:bg-orange-50"
            >
              <span className="flex items-center gap-2 font-bold">
                <ChefHat className="w-4 h-4" /> Start Your Kitchen
              </span>
              <span className="text-xs font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                ₹501 Setup
              </span>
            </Link>
            <Link
              href="/partner/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-stone-800 hover:bg-stone-50"
            >
              <Store className="w-4 h-4 text-stone-500" /> Kitchen Partner Login
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-purple-700 hover:bg-purple-50 font-bold"
            >
              <Lock className="w-4 h-4" /> Founder Admin Console
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setInstallModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-stone-800 bg-stone-100 hover:bg-stone-200"
            >
              <span className="flex items-center gap-2 font-bold">
                <Download className="w-4 h-4 text-orange-600" /> Save as Mobile / Desktop App
              </span>
              <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded border">PWA</span>
            </button>
          </div>
        )}
      </header>

      {/* App Install Modal */}
      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </>
  );
}
