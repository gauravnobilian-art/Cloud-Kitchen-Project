'use client';

import React, { useState } from 'react';
import { ExternalLink, Newspaper, RefreshCw } from 'lucide-react';
import type { LiveNewsItem } from '@/lib/live-content';

interface LiveFeedSectionProps {
  channel: 'consumer' | 'partner';
  heading: string;
  subheading: string;
  initialItems: LiveNewsItem[];
  initialFetchedAt: string;
  accentColor?: 'orange' | 'emerald';
}

export default function LiveFeedSection({
  channel,
  heading,
  subheading,
  initialItems,
  initialFetchedAt,
  accentColor = 'orange',
}: LiveFeedSectionProps) {
  const [items, setItems] = useState<LiveNewsItem[]>(initialItems);
  const [fetchedAt, setFetchedAt] = useState(initialFetchedAt);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/live-feed?channel=${channel}&fresh=1&t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
          if (data.fetchedAtIst) setFetchedAt(data.fetchedAtIst);
        }
      }
    } catch {
      // Keep current items if network fails
    } finally {
      setRefreshing(false);
    }
  };

  const badgeStyle =
    accentColor === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-orange-50 text-orange-800 border-orange-200';

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${badgeStyle}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Auto-Updated Hourly · {fetchedAt}
            </span>
          </div>
          <h2 className="text-2xl font-black text-stone-900 tracking-tight flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-orange-600" />
            <span>{heading}</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-600">{subheading}</p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-xs font-bold text-stone-700 self-start sm:self-auto transition-colors disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Updating...' : 'Refresh Now'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, index) => (
          <a
            key={`${item.link}-${index}`}
            href={item.link}
            target={item.link.startsWith('http') ? '_blank' : undefined}
            rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="group bg-white rounded-2xl border border-stone-200 p-5 hover:border-orange-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-stone-500">
                <span className="truncate max-w-[70%] text-orange-700">{item.source}</span>
                <span>{item.publishedAt}</span>
              </div>
              <h3 className="text-sm font-extrabold text-stone-900 group-hover:text-orange-700 leading-snug line-clamp-3 transition-colors">
                {item.title}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-500 group-hover:text-orange-600">
              <span>Read Update</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
