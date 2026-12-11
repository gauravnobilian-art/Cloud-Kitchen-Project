import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, ExternalLink, Lightbulb } from 'lucide-react';
import { CULINARY_GUIDES, getGuideBySlug } from '@/lib/guides';
import { ALL_AMAZON_PICKS, buildAmazonSearchUrl } from '@/lib/monetization';
import AdSlot from '@/components/AdSlot';

export function generateStaticParams() {
  return CULINARY_GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = getGuideBySlug(params.slug);
  if (!guide) return { title: 'Guide Not Found' };
  return {
    title: `${guide.title} | The Cloud Kitchen`,
    description: guide.subtitle,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.subtitle,
      type: 'article',
    },
  };
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) return notFound();

  const gearList = ALL_AMAZON_PICKS.filter((item) =>
    guide.recommendedGearIds.includes(item.id)
  );

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.subtitle,
    inLanguage: 'en-IN',
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Link
        href="/guides"
        className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Guides</span>
      </Link>

      <header className="space-y-4 border-b border-stone-200 pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-900">
            {guide.category}
          </span>
          <span className="text-stone-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {guide.readTime}
          </span>
          <span className="text-stone-400">Updated {guide.updatedAt}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight leading-tight">
          {guide.title}
        </h1>
        <p className="text-base text-stone-600 font-medium">{guide.subtitle}</p>

        <div className="grid grid-cols-2 gap-4 pt-2 max-w-md text-xs">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            <div className="text-emerald-800 font-bold">Typical Home Cost</div>
            <div className="text-base font-black text-emerald-950">{guide.avgHomemadeCost}</div>
          </div>
          <div className="bg-stone-100 border border-stone-200 rounded-xl p-3">
            <div className="text-stone-600 font-bold">Typical App Price</div>
            <div className="text-base font-black text-stone-900">{guide.avgDeliveryCost}</div>
          </div>
        </div>
      </header>

      <p className="text-sm sm:text-base text-stone-700 leading-relaxed">{guide.intro}</p>

      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
          Key Takeaways
        </div>
        <ul className="space-y-2 text-xs sm:text-sm text-stone-800">
          {guide.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <AdSlot variant="banner" />

      <div className="space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="text-xl font-black text-stone-900">{section.heading}</h2>
            {section.body.map((para, i) => (
              <p key={i} className="text-sm sm:text-base text-stone-700 leading-relaxed">
                {para}
              </p>
            ))}
            {section.tip && (
              <div className="bg-stone-100 border border-stone-200 rounded-xl p-4 flex items-start gap-2.5 text-xs sm:text-sm text-stone-800">
                <Lightbulb className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Pro Tip:</strong> {section.tip}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      {gearList.length > 0 && (
        <section className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-black text-stone-900">
              Helpful Gear &amp; Packaging for This Setup
            </h3>
            <span className="text-[11px] font-semibold text-stone-400">Affiliate Links</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {gearList.map((gear) => (
              <a
                key={gear.id}
                href={buildAmazonSearchUrl(gear.searchQuery)}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="rounded-2xl border border-stone-200 p-4 hover:border-orange-400 transition-colors flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="text-[10px] font-bold uppercase text-orange-700">{gear.category}</div>
                  <div className="text-xs font-extrabold text-stone-900 mt-0.5">{gear.name}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-1">{gear.badge}</div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-stone-950 bg-amber-400 px-2.5 py-1.5 rounded-lg w-fit">
                  Check Price on Amazon.in <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      <AdSlot variant="inline" />
    </article>
  );
}
