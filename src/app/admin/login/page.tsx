'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Lock, ArrowRight, Smartphone, KeyRound, HelpCircle, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const authenticatorKey = 'THECLOUDKITCHEN234567SECRETKEYAA';

  const handleCopyKey = () => {
    navigator.clipboard.writeText(authenticatorKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          totpCode: totpCode.replace(/\s+/g, ''),
        }),
      });

      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('admin_token', data.token);
        router.push('/admin');
      } else {
        setErrorMsg(data.error || 'Authentication failed. Please verify your credentials.');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-900 to-indigo-700 text-white flex items-center justify-center mx-auto shadow-md shadow-purple-900/20">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight">Super Admin 2FA Login</h1>
          <p className="text-xs text-stone-500 max-w-xs mx-auto">
            Restricted Solo-Founder Command Center with Google Authenticator TOTP Verification
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Master Password */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Master Admin Password *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="Enter master admin password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-3 text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Google Authenticator TOTP */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Google Authenticator 6-Digit Code *
              </label>
              <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-md">
                TOTP 2FA
              </span>
            </div>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-purple-600 absolute left-3.5 top-3.5" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000 000"
                value={totpCode}
                onChange={e => setTotpCode(e.target.value.replace(/\D/g, ''))}
                required
                className="w-full pl-10 pr-3 py-3 text-base font-mono font-bold tracking-widest text-stone-900 border border-stone-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none transition-all"
              />
            </div>
            <p className="text-[11px] text-stone-400 mt-1">
              Enter the live 6-digit rolling code generated in your Google Authenticator app.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-purple-900 to-indigo-900 hover:from-purple-800 hover:to-indigo-800 text-white rounded-xl font-black text-sm shadow-lg shadow-purple-900/20 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Verifying 2FA Credentials...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verify & Enter Console</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Collapsible Authenticator Setup Info */}
        <div className="border border-stone-200 rounded-2xl p-4 bg-stone-50/60 text-xs space-y-3">
          <button
            type="button"
            onClick={() => setShowSetup(!showSetup)}
            className="w-full flex items-center justify-between font-bold text-stone-700 hover:text-stone-900 text-xs"
          >
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-purple-600" />
              <span>First Time? How to connect Google Authenticator</span>
            </span>
            {showSetup ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showSetup && (
            <div className="pt-2 border-t border-stone-200 space-y-2.5 text-stone-600 text-[11px] leading-relaxed">
              <p>
                1. Open <strong>Google Authenticator</strong> (or Microsoft Authenticator / Authy) on your smartphone.
              </p>
              <p>
                2. Tap <strong>+</strong> &rarr; <strong>Enter a setup key</strong>.
              </p>
              <div className="bg-white p-2.5 rounded-xl border border-stone-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-500">Account Name:</span>
                  <span className="font-mono text-stone-800 font-bold">The Cloud Kitchen Super Admin</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-500">Your Key:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-purple-700 font-bold text-[10px] bg-purple-50 px-1.5 py-0.5 rounded">
                      {authenticatorKey}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyKey}
                      className="p-1 hover:bg-stone-100 rounded text-stone-500"
                      title="Copy Key"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-500">Type of key:</span>
                  <span className="text-stone-700">Time-based (TOTP)</span>
                </div>
              </div>
              <p>
                3. Your app will immediately display a 6-digit rolling code that refreshes every 30 seconds.
              </p>
            </div>
          )}
        </div>

        <div className="text-center border-t border-stone-100 pt-4">
          <Link href="/" className="text-xs text-stone-500 hover:text-stone-800 font-medium">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
