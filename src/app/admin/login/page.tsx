'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  Smartphone,
  KeyRound,
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();

  // Authentication Mode: 'otp' (Telegram/Mobile) or 'password' (Master Key + TOTP)
  const [authMode, setAuthMode] = useState<'otp' | 'password'>('otp');

  // OTP State
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devHint, setDevHint] = useState<string | null>(null);

  // Master Key / TOTP State
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [showSetup, setShowSetup] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Status & Feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const authenticatorKey = 'THECLOUDKITCHEN234567SECRETKEYAA';

  const handleCopyKey = () => {
    navigator.clipboard.writeText(authenticatorKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2500);
  };

  // 1. Send OTP to Mobile / Telegram
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_otp', phone }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Failed to dispatch OTP. Please check your mobile number.');
      } else {
        setOtpSent(true);
        setSuccessMsg(data.message || 'OTP dispatched to your Telegram & WhatsApp successfully!');
        if (data.devHintOtp) {
          setDevHint(data.devHintOtp);
        }
      }
    } catch {
      setErrorMsg('Network error. Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_otp', phone, otp }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Invalid or expired OTP. Please try again.');
      } else {
        localStorage.setItem('the_cloud_kitchen_admin_token', data.token);
        router.push('/admin');
      }
    } catch {
      setErrorMsg('Network error during authentication verification.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Fallback: Password + TOTP
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, totpCode }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Authentication rejected. Verify your password or TOTP code.');
      } else {
        localStorage.setItem('the_cloud_kitchen_admin_token', data.token);
        router.push('/admin');
      }
    } catch {
      setErrorMsg('Authentication request failed. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-linear-to-tr from-amber-600 to-amber-400 p-0.5 mx-auto shadow-xl shadow-amber-500/10">
          <div className="w-full h-full bg-stone-950 rounded-[22px] flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-amber-400" />
          </div>
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white">
          Platform Founder Command
        </h1>
        <p className="text-xs text-stone-400 max-w-sm mx-auto">
          Restricted executive console for The Cloud Kitchen Network.
        </p>

        {/* Tab Selector */}
        <div className="flex bg-stone-900 p-1 rounded-xl border border-stone-800 max-w-xs mx-auto text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setAuthMode('otp');
              setErrorMsg('');
            }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              authMode === 'otp'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Telegram / Mobile OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('password');
              setErrorMsg('');
            }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              authMode === 'password'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Master Key / TOTP
          </button>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-stone-900 py-8 px-6 sm:px-10 rounded-3xl border border-stone-800 shadow-2xl relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Error Message */}
          {errorMsg && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div className="mb-6 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              <div className="space-y-1">
                <span className="leading-relaxed">{successMsg}</span>
                {devHint && (
                  <p className="font-mono text-amber-300 bg-stone-950 px-2 py-1 rounded text-[11px] mt-1 inline-block">
                    Dev Fallback Code: {devHint}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 1: TELEGRAM / MOBILE OTP */}
          {authMode === 'otp' && (
            <>
              {!otpSent ? (
                <form onSubmit={handleSendOTP} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-stone-300 mb-1.5 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                      <span>Admin Mobile Number</span>
                    </label>
                    <div className="flex rounded-xl shadow-xs">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-stone-700 bg-stone-800 text-stone-400 text-xs font-mono font-bold">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="flex-1 min-w-0 block w-full px-3.5 py-2.5 rounded-none rounded-r-xl bg-stone-950 border border-stone-700 text-white placeholder-stone-600 text-xs font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
                      />
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1.5">
                      Dispatches instant 6-digit OTP to your registered Telegram bot &amp; WhatsApp.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || phone.length < 10}
                    className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{loading ? 'Dispatching OTP...' : 'Send OTP to Telegram / Phone'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-5">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                        <span>Enter 6-Digit OTP</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtp('');
                        }}
                        className="text-[11px] text-amber-400 hover:underline font-semibold"
                      >
                        Change Number
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      autoFocus
                      placeholder="• • • • • •"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-3 rounded-xl bg-stone-950 border border-stone-700 text-white placeholder-stone-700 text-center text-lg font-mono tracking-widest focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
                    />
                    <p className="text-[11px] text-stone-500 mt-1.5 text-center">
                      Check your Telegram chat for the instant verification code.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Enter Console'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </>
          )}

          {/* TAB 2: MASTER PASSWORD + GOOGLE AUTHENTICATOR */}
          {authMode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Master Administrator Password</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-white placeholder-stone-600 text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>Google Authenticator Code (6-digit TOTP)</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-white placeholder-stone-700 text-center text-sm font-mono tracking-widest focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{loading ? 'Authenticating...' : 'Sign In with Master Key'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Collapsible Authenticator Setup Drawer */}
              <div className="pt-2 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowSetup(!showSetup)}
                  className="w-full flex items-center justify-between text-[11px] text-stone-400 hover:text-amber-300 py-1"
                >
                  <span>Need Google Authenticator Secret Key?</span>
                  {showSetup ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showSetup && (
                  <div className="mt-2 p-3 bg-stone-950 rounded-xl border border-stone-800 text-[11px] text-stone-400 space-y-2">
                    <p>Enter this key manually into Google Authenticator or Microsoft Authenticator:</p>
                    <div className="flex items-center justify-between bg-stone-900 px-2.5 py-1.5 rounded-lg border border-stone-800 font-mono text-[10px] text-amber-300">
                      <span>{authenticatorKey}</span>
                      <button
                        type="button"
                        onClick={handleCopyKey}
                        className="text-stone-400 hover:text-white ml-2 shrink-0"
                      >
                        {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-stone-800/80 text-center text-[10px] text-stone-500">
            Encrypted End-to-End Session · Isolated Executive Layer
          </div>
        </div>
      </div>
    </div>
  );
}
