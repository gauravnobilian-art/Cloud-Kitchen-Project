import React from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';

export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-slate-800">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to The Cloud Kitchen</span>
      </Link>

      <div className="space-y-3 border-b border-stone-200 pb-6">
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Cancellation, Return & Refund Policy
        </h1>
        <p className="text-sm text-stone-500">
          Clear rules for direct cloud kitchen orders and partner subscriptions
        </p>
      </div>

      <div className="prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-stone-700">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">1. Customer Food Orders Cancellation</h2>
          <p>
            Because food items are freshly prepared upon receipt of an order:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Before Cooking Commences:</strong> If you cancel an order immediately while the status is still &ldquo;Order Placed&rdquo;, you may receive a full refund from the kitchen.</li>
            <li><strong>After Cooking Commences:</strong> Once the kitchen advances status to &ldquo;Kitchen Preparing&rdquo;, food ingredients have been consumed; cancellation is not eligible for refund.</li>
            <li><strong>Quality / Packaging Defects:</strong> If the received food is spilled, spoiled, or incorrect, photographic evidence must be shared with the kitchen partner within 30 minutes of delivery. Direct UPI reversals will be issued by the kitchen.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-stone-900">2. Kitchen Partner Onboarding (₹501) & Monthly Pass (₹201)</h2>
          <p>
            The one-time onboarding fee of ₹501 covers profile setup, FSSAI verification review, and platform onboarding. The monthly listing fee of ₹201 keeps your cloud kitchen prominently listed and active. If you choose to de-list or shut your kitchen, future billing is cancelled. Once paid for an active cycle, listing fees are non-refundable.
          </p>
        </section>
      </div>
    </div>
  );
}
