'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChefHat, Phone, KeyRound, ArrowRight, Store, ShieldCheck } from 'lucide-react';

export default function PartnerLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, pin }),
      });

      const data = await res.json();
      if (data.success && data.token && data.kitchen) {
        localStorage.setItem('partner_token', data.token);
        localStorage.setItem('partner_kitchen_id', data.kitchen.id);
        router.push('/partner/dashboard');
      } else {
        setErrorMsg(data.error || 'Failed to authenticate kitchen partner.');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto shadow-sm">
            <ChefHat className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight">Kitchen Partner Login</h1>
          <p className="text-xs text-stone-500">
            Access your live Kitchen Display System (KDS), orders & menu
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Registered Mobile Number *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                placeholder="e.g. 9811234567"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-3 text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              4-Digit Access PIN *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={e => setPin(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-3 text-sm font-mono tracking-widest border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-stone-400 mt-1">
              Sample kitchens use default PIN: <code className="bg-stone-100 px-1 py-0.5 rounded font-mono font-bold text-stone-800">1234</code>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Verifying...</span>
            ) : (
              <>
                <span>Open Kitchen Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center border-t border-stone-100 pt-4 space-y-2 text-xs">
          <p className="text-stone-500">
            Don&apos;t have a cloud kitchen listed yet?
          </p>
          <Link
            href="/partner/onboard"
            className="inline-flex items-center gap-1 font-bold text-orange-700 hover:text-orange-800 underline"
          >
            <span>Onboard Your Kitchen (14-Day Free Trial)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
