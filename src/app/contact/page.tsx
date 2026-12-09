'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MessageSquare, Send, AlertCircle, ShieldCheck } from 'lucide-react';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [site, setSite] = useState(CUSTOMER_DOMAIN);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          site,
          subject,
          message,
          website: websiteHoneypot,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(`${data.message} (Reference: ${data.ref})`);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setErrorMsg(data.error || 'Could not submit your message.');
      }
    } catch {
      setErrorMsg('Network error. Please try submitting the form again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-slate-800">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return Home</span>
      </Link>

      <div className="space-y-3 border-b border-stone-200 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-900 text-xs font-bold">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Contact Us Form</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Contact Us
        </h1>
        <p className="text-sm text-stone-600 max-w-2xl">
          Have a question, feedback, or privacy request regarding <strong>{CUSTOMER_DOMAIN}</strong> or{' '}
          <strong>{PARTNER_DOMAIN}</strong>? Submit the form below and we will reply directly to your email address.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Info Card (No email/phone/WhatsApp exposed) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-stone-900">How Replies Work</h2>
            <ul className="space-y-2.5 text-xs text-stone-600 leading-relaxed">
              <li>• Submit your question or feedback using the Contact Us form.</li>
              <li>• You will receive our response at the email address you provide (sent from a no-reply address).</li>
              <li>• If you need to follow up, simply submit a new message through this form.</li>
            </ul>
            <p className="text-[11px] text-stone-500 pt-2 border-t border-stone-100">
              Independent informational websites (not a registered company). Form-only contact—no phone calls or WhatsApp.
            </p>
          </div>
        </div>

        {/* Contact Us Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="text-lg font-black text-stone-900">Send a Message</h2>

          {successMsg && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-2.5 text-xs text-emerald-950 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-xs text-rose-900 font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 text-xs font-bold text-stone-700">
                <span>Your Name</span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-stone-700">
                <span>Your Email Address</span>
                <input
                  type="email"
                  required
                  maxLength={120}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 text-xs font-bold text-stone-700">
                <span>Website</span>
                <select
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value={CUSTOMER_DOMAIN}>{CUSTOMER_DOMAIN}</option>
                  <option value={PARTNER_DOMAIN}>{PARTNER_DOMAIN}</option>
                </select>
              </label>

              <label className="space-y-1 text-xs font-bold text-stone-700">
                <span>Subject</span>
                <input
                  type="text"
                  required
                  maxLength={150}
                  placeholder="Product question, feedback, inquiry..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-bold text-stone-700">
              <span>Message</span>
              <textarea
                rows={4}
                required
                maxLength={2000}
                placeholder="Write your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
