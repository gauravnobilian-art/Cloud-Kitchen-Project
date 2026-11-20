import React from 'react';
import Link from 'next/link';
import { UtensilsCrossed, ShieldCheck, Heart, Zap, Bot, Send } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white">
                Rasoi<span className="text-brand-500">Cloud</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Democratizing food entrepreneurship across India. Empowering home chefs & cloud kitchen owners with zero commissions and direct customer ordering.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1.5 rounded-lg w-fit">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% FSSAI Compliant Kitchens</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">For Customers</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Browse Cloud Kitchens
                </Link>
              </li>
              <li>
                <Link href="/?category=Thalis" className="hover:text-white transition-colors">
                  Authentic Ghar Ka Khana
                </Link>
              </li>
              <li>
                <Link href="/?category=Biryani" className="hover:text-white transition-colors">
                  Dum Biryani Specials
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  My Order Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* For Kitchen Owners */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">For Kitchen Partners</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/partner/onboard" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <span>Start Your Kitchen</span>
                  <span className="bg-brand-500 text-white text-[10px] px-1.5 py-0.5 rounded font-bold">₹599/mo</span>
                </Link>
              </li>
              <li>
                <Link href="/partner/dashboard" className="hover:text-white transition-colors">
                  Kitchen Display Portal (KDS)
                </Link>
              </li>
              <li>
                <span className="text-slate-400">Zero Commission on Food Sales</span>
              </li>
              <li>
                <span className="text-slate-400">Direct Instant UPI Settlements</span>
              </li>
            </ul>
          </div>

          {/* 1-Man Company & Automation Stack */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">1-Man Autonomous Ops</h3>
            <p className="text-xs text-slate-400 mb-3">
              Powered by AI Sentinel Agents & Telegram Bots for 100% employee-less 24/7 reliability.
            </p>
            <div className="space-y-2">
              <Link
                href="/admin"
                className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 transition-colors"
              >
                <Bot className="w-3.5 h-3.5 text-brand-400" />
                <span>Founder Admin Console</span>
              </Link>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Send className="w-3 h-3 text-sky-400" />
                <span>Instant alerts sent via Telegram API</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} RasoiCloud Platform. Zero Marginal Cost Architecture.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Indian Cloud Kitchen Founders
          </p>
        </div>
      </div>
    </footer>
  );
}
