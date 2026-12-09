'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Mail, Send, AlertCircle } from 'lucide-react';

interface TicketDetails {
  ref: string;
  toEmail: string;
  toName: string;
  subject: string;
  site: string;
}

function QuickReplyForm() {
  const params = useSearchParams();
  const token = params.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [error, setError] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState('');

  useEffect(() => {
    if (!token) {
      setError('Missing reply token.');
      setLoading(false);
      return;
    }

    fetch(`/api/support/reply?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setTicket(res.data);
        } else {
          setError(res.error || 'Invalid or expired reply link.');
        }
      })
      .catch(() => setError('Could not load inquiry details.'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !token) return;
    setSending(true);
    setError('');

    try {
      const res = await fetch('/api/support/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, replyMessage }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSentNotice(data.message || 'Reply sent!');
        setReplyMessage('');
      } else {
        setError(data.error || 'Failed to send reply.');
      }
    } catch {
      setError('Network error while sending reply.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-sm text-stone-600">
        Loading inquiry details...
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-8 space-y-3 text-center">
        <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
        <h1 className="text-lg font-black text-rose-950">Link Unavailable</h1>
        <p className="text-xs text-rose-800">{error}</p>
        <Link href="/" className="inline-block text-xs font-bold underline text-stone-800">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="space-y-1.5 border-b border-stone-100 pb-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full">
          <Mail className="w-3.5 h-3.5" />
          <span>Telegram Quick Email Reply · {ticket?.ref}</span>
        </div>
        <h1 className="text-2xl font-black text-stone-900">
          Reply to {ticket?.toName}
        </h1>
        <p className="text-xs text-stone-600">
          <strong>To:</strong> {ticket?.toEmail} · <strong>Site:</strong> {ticket?.site}
        </p>
        <p className="text-xs text-stone-600">
          <strong>Subject:</strong> {ticket?.subject}
        </p>
      </div>

      {sentNotice ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-2 text-emerald-950">
          <div className="flex items-center gap-2 font-black text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{sentNotice}</span>
          </div>
          <p className="text-xs text-emerald-800">
            You can close this Telegram browser tab now, or send another follow-up below.
          </p>
        </div>
      ) : null}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-1.5 text-xs font-bold text-stone-700">
          <span>Your Email Reply</span>
          <textarea
            rows={5}
            required
            placeholder="Write your reply here... It will be emailed directly to the visitor."
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={sending}
            className="flex-1 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Sending Email...' : 'Send Email Reply Now'}</span>
          </button>

          {ticket && (
            <a
              href={`mailto:${ticket.toEmail}?subject=${encodeURIComponent(`Re: ${ticket.subject} [${ticket.ref}]`)}`}
              className="py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Mail className="w-4 h-4" />
              <span>Open Email App Instead</span>
            </a>
          )}
        </div>
      </form>
    </div>
  );
}

export default function SupportReplyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <Suspense
        fallback={
          <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-sm text-stone-500">
            Loading...
          </div>
        }
      >
        <QuickReplyForm />
      </Suspense>
    </div>
  );
}
