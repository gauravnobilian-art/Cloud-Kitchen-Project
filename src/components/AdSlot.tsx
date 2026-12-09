'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Calculator, ExternalLink, Sparkles } from 'lucide-react';
import {
  ADSENSE_CLIENT,
  ADSENSE_SLOT_BANNER,
  ADSENSE_SLOT_INLINE,
  buildAmazonSearchUrl,
} from '@/lib/monetization';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  variant?: 'banner' | 'inline';
  slotId?: string;
  className?: string;
}

/**
 * AdSense-ready display slot.
 * Renders a real Google AdSense unit when NEXT_PUBLIC_ADSENSE_CLIENT and a slot ID
 * are configured; otherwise renders a useful house tool/gear callout (never an empty box).
 */
export default function AdSlot({ variant = 'inline', slotId, className = '' }: AdSlotProps) {
  const pathname = usePathname();
  const resolvedSlot =
    slotId || (variant === 'banner' ? ADSENSE_SLOT_BANNER : ADSENSE_SLOT_INLINE);
  const canRenderAdSense = Boolean(ADSENSE_CLIENT && resolvedSlot);
  const isOnProfitCalc = pathname === '/tools/profit-calculator';

  useEffect(() => {
    if (!canRenderAdSense) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push errors in React strict mode
    }
  }, [canRenderAdSense]);

  if (canRenderAdSense) {
    return (
      <div className={`my-6 overflow-hidden rounded-2xl border border-stone-200 bg-white p-3 text-center ${className}`}>
        <div className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 mb-1">
          Advertisement
        </div>
        <ins
          className="adsbygoogle block"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={resolvedSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // Helpful, policy-safe house callout when AdSense slots are not yet populated
  if (variant === 'banner') {
    return (
      <div
        className={`rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${className}`}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-orange-700">
              Free Home Chef Tool
            </p>
            <p className="text-sm font-bold text-stone-900">
              {isOnProfitCalc
                ? 'Plan a 7-day Indian tiffin menu & calculate annual food-app savings'
                : 'Calculate your exact dish margin & aggregator commission savings in 30 seconds'}
            </p>
          </div>
        </div>
        <Link
          href={isOnProfitCalc ? '/tools/tiffin-planner' : '/tools/profit-calculator'}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shrink-0 transition-colors"
        >
          <span>{isOnProfitCalc ? 'Open Tiffin Planner' : 'Open Profit Calculator'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
            Recommended Kitchen Gear (Affiliate)
          </p>
          <p className="text-sm font-bold text-stone-900">
            58mm Thermal KOT Printers, Digital Scales &amp; Leak-Proof Packaging on Amazon.in
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/gear"
          className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
        >
          View Checklist
        </Link>
        <a
          href={buildAmazonSearchUrl('cloud kitchen food packaging containers scale india')}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors"
        >
          <span>Browse Gear</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
