import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Star,
} from 'lucide-react';
import {
  BUYER_PICK_GUIDES,
  getAutoSeoPulse,
  getBuyerPickBySlug,
  getProductForGuide,
} from '@/lib/seo-engine';
import { buildAmazonSearchUrl } from '@/lib/monetization';
import AdSlot from '@/components/AdSlot';

export const revalidate = 3600;

export function generateStaticParams() {
  return BUYER_PICK_GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = getBuyerPickBySlug(params.slug);
  if (!guide) {
    return { title: 'Buyer Guide Not Found' };
  }
  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    keywords: guide.keywords,
    alternates: { canonical: `/picks/${guide.slug}` },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      type: 'article',
    },
  };
}

export default async function BuyerPickDetailPage({ params }: { params: { slug: string } }) {
  const guide = getBuyerPickBySlug(params.slug);
  if (!guide) return notFound();

  const product = getProductForGuide(guide);
  const pulse = await getAutoSeoPulse(guide.audience);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <Link
        href="/picks"
        className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Buyer Guides</span>
      </Link>

      <header className="space-y-4 border-b border-stone-200 pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-900">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
            {product?.badge || '4★+ Most Reviewed'}
          </span>
          <span className="text-stone-500">Live Updated: {pulse.updatedAtIst}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight leading-tight">
          {guide.headline}
        </h1>
        <p className="text-base text-stone-600 font-medium leading-relaxed">{guide.intro}</p>
      </header>

      {/* Primary High-Trust Amazon Conversion Card */}
      {product && (
        <div className="rounded-3xl bg-stone-900 text-white p-6 sm:p-8 space-y-5 shadow-md">
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
              Recommended Amazon.in Search Filter (4★+ &amp; Budget)
            </div>
            <h2 className="text-2xl font-black">{product.name}</h2>
            <p className="text-xs sm:text-sm text-stone-300">{product.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={buildAmazonSearchUrl(product.searchQuery, 'review-rank')}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors"
            >
              <span>Shop Top Reviewed (4★+) on Amazon.in</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={buildAmazonSearchUrl(product.searchQuery, 'price-asc-rank')}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="py-3.5 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-white border border-stone-600 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowDownWideNarrow className="w-4 h-4 text-amber-400" />
              <span>Sort Lowest Price First (4★+)</span>
            </a>
          </div>

          <p className="text-[11px] text-stone-400">
            As an Amazon Associate, we earn from qualifying purchases at zero extra cost to you.
          </p>
        </div>
      )}

      <AdSlot variant="banner" />

      {/* Buying Checklist */}
      <section className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-7 space-y-4">
        <h2 className="text-xl font-black text-stone-900">
          What to Check Before You Buy
        </h2>
        <ul className="space-y-3 text-sm text-stone-700">
          {guide.buyingChecklist.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Frequently Asked Questions (SEO Rich Snippet Schema) */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-orange-600" />
          <span>Frequently Asked Questions</span>
        </h2>
        <div className="space-y-3">
          {guide.faqs.map((faq) => (
            <div key={faq.q} className="bg-white rounded-2xl border border-stone-200 p-5 space-y-1.5">
              <h3 className="text-sm font-extrabold text-stone-900">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <AdSlot variant="inline" />
    </article>
  );
}
