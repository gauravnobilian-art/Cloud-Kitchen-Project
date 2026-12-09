import React from 'react';
import { ArrowDownWideNarrow, ExternalLink, ShoppingBag, Star } from 'lucide-react';
import { AmazonProductPick, buildAmazonSearchUrl } from '@/lib/monetization';

interface AmazonProductGridProps {
  title: string;
  subtitle?: string;
  items: AmazonProductPick[];
  columns?: 3 | 4;
  compact?: boolean;
}

export default function AmazonProductGrid({
  title,
  subtitle,
  items,
  columns = 4,
  compact = false,
}: AmazonProductGridProps) {
  const gridCols =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-100/90 border border-amber-200 px-2.5 py-0.5 rounded-full mb-1.5">
            <ShoppingBag className="w-3 h-3" />
            <span>4★+ Highest-Reviewed · Lowest-Rate Amazon.in Picks</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">{title}</h2>
          {subtitle && <p className="text-xs sm:text-sm text-stone-600 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-[11px] text-stone-500 font-medium">
          As an Amazon Associate, we earn from qualifying purchases
        </span>
      </div>

      <div className={`grid ${gridCols} gap-4`}>
        {items.map((item) => (
          <div
            key={item.id}
            className="group bg-white rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider">
                <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-200">
                  {item.category}
                </span>
                <span className="text-emerald-700 inline-flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                  <span>{item.badge}</span>
                </span>
              </div>
              <h3 className="text-sm font-black text-stone-900 leading-snug">{item.name}</h3>
              {!compact && (
                <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
              )}
              <p className="text-[11px] text-stone-500 bg-stone-50 border border-stone-200/70 rounded-xl p-2.5">
                <strong>Why buyers trust it:</strong> {item.whyItMatters}
              </p>
            </div>

            <div className="space-y-2">
              <a
                href={buildAmazonSearchUrl(item.searchQuery, 'review-rank')}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="w-full py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Top Reviewed (4★+) on Amazon.in</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={buildAmazonSearchUrl(item.searchQuery, 'price-asc-rank')}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="w-full py-1.5 px-3 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
              >
                <ArrowDownWideNarrow className="w-3 h-3" />
                <span>Sort Lowest Price First (4★+)</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
