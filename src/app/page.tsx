import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChefHat,
  Clock,
  ExternalLink,
  Flame,
  Sparkles,
} from 'lucide-react';
import { CULINARY_GUIDES } from '@/lib/guides';
import { getPartnerUrl } from '@/lib/domains';
import {
  getConsumerFoodFeed,
  getDailyConsumerDishSpotlight,
  getIstDateInfo,
} from '@/lib/live-content';
import { getAutoSeoPulse } from '@/lib/seo-engine';
import { HOME_KITCHEN_AMAZON_PICKS, buildAmazonSearchUrl } from '@/lib/monetization';
import HomeSavingsWidget from '@/components/HomeSavingsWidget';
import LiveFeedSection from '@/components/LiveFeedSection';
import AmazonProductGrid from '@/components/AmazonProductGrid';
import AdSlot from '@/components/AdSlot';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'The Cloud Kitchen | Daily Indian Meal Ideas, Tiffin Planner & Food Trends',
  description:
    'Daily rotating Indian home-cooked thali ideas, weekly tiffin meal planner, homemade vs delivery cost calculator, and live Indian food trends updated hourly.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const { dayIndex, displayDate } = getIstDateInfo();
  const dailyDish = getDailyConsumerDishSpotlight(dayIndex);
  const consumerFeed = await getConsumerFoodFeed();
  const seoPulse = await getAutoSeoPulse('b2c');

  const consumerGuides = CULINARY_GUIDES.filter(
    (g) => g.category === 'Home Food' || g.category === 'Regional Specialty'
  );

  const savingsPct = Math.round(
    ((dailyDish.deliveryPrice - dailyDish.homeCost) / dailyDish.deliveryPrice) * 100
  );

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Consumer Hero */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-orange-50/70 via-[#fdfbf7] to-[#fdfbf7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-orange-900 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span>For Food Lovers &amp; Families · Updated {displayDate}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-stone-900 tracking-tight leading-[1.12]">
              Eat Fresh Homestyle Food.{' '}
              <span className="text-orange-600">Stop Overpaying Delivery Markups.</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed font-medium">
              Discover daily rotating Indian thali &amp; biryani cost breakdowns, build a 7-day home tiffin plan in 1 click, and follow live Indian food &amp; grocery trends refreshed every hour.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/tools/tiffin-planner"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
              >
                <CalendarDays className="w-4 h-4" />
                <span>Build 7-Day Tiffin Plan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/guides"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-extrabold transition-colors"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Regional Dish Guides</span>
              </Link>

              <a
                href={getPartnerUrl('/')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs sm:text-sm font-bold transition-colors"
              >
                <ChefHat className="w-4 h-4 text-orange-600" />
                <span>Running a Kitchen? Visit Rasoi.online</span>
                <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HomeSavingsWidget />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        {/* Daily Auto-Rotating Meal Spotlight */}
        <section className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
                <Flame className="w-3.5 h-3.5 text-orange-600" /> Today&apos;s Meal Spotlight · {displayDate}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                {dailyDish.region} · {dailyDish.seasonTag}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              {dailyDish.title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
              {dailyDish.summary}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-bold text-stone-600">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-600" /> Prep: ~{dailyDish.prepMinutes} mins
              </span>
              <Link
                href={`/guides/${dailyDish.guideSlug}`}
                className="text-orange-600 hover:underline inline-flex items-center gap-1 font-extrabold"
              >
                Read Portion &amp; Cost Breakdown <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href={buildAmazonSearchUrl(`${dailyDish.title} cookware spices india`)}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 font-black inline-flex items-center gap-1 transition-colors"
              >
                Shop Cookware &amp; Staples on Amazon.in <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 bg-stone-900 text-white rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-400">Home Cost / Plate</span>
              <span className="text-xl font-black text-emerald-400">₹{dailyDish.homeCost}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-400">Typical App Price</span>
              <span className="text-base font-bold line-through text-stone-400">
                ₹{dailyDish.deliveryPrice}
              </span>
            </div>
            <div className="pt-2 border-t border-stone-800 text-xs font-extrabold text-amber-400">
              Save {savingsPct}% (₹{dailyDish.deliveryPrice - dailyDish.homeCost} per meal) at home
            </div>
          </div>
        </section>

        <AdSlot variant="banner" />

        {/* Live Hourly Consumer Food Feed */}
        <LiveFeedSection
          channel="consumer"
          heading="Live Indian Food, Dining &amp; Grocery Pulse"
          subheading="Fresh consumer food stories, regional cuisine trends, and price updates—automatically refreshed every hour."
          initialItems={consumerFeed.items}
          initialFetchedAt={consumerFeed.fetchedAtIst}
          accentColor="orange"
        />

        {/* Consumer Regional & Home Food Guides */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-orange-600" />
                <span>Homestyle &amp; Regional Indian Food Guides</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Authentic portion ratios, Satvik/Jain kitchen standards, and real dish cost comparisons.
              </p>
            </div>
            <Link href="/guides" className="text-xs font-extrabold text-orange-600 hover:underline">
              Explore All {CULINARY_GUIDES.length} Guides →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {consumerGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group bg-white rounded-3xl border border-stone-200 p-6 shadow-sm hover:shadow-md hover:border-orange-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                      {guide.category}
                    </span>
                    <span className="text-stone-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {guide.readTime}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-stone-900 group-hover:text-orange-700 transition-colors leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{guide.subtitle}</p>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500">
                    Home est: <strong className="text-stone-900">{guide.avgHomemadeCost}</strong>
                  </span>
                  <span className="font-extrabold text-orange-600 inline-flex items-center gap-1">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* B2C Home Kitchen Amazon Picks */}
        <div className="space-y-4">
          <AmazonProductGrid
            title="Top Home Kitchen Appliances, Cookware &amp; Tiffins"
            subtitle="Popular Amazon.in picks for Indian home cooking, zero-leak office tiffins, and weekly meal prep."
            items={HOME_KITCHEN_AMAZON_PICKS}
            columns={4}
          />
          <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-amber-950">Trending Buyer Searches:</span>
              {seoPulse.trendingSearchLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 font-bold text-stone-800 hover:border-amber-400"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <Link href="/picks" className="font-extrabold text-orange-700 hover:underline">
              All Buying Guides →
            </Link>
          </div>
        </div>

        <AdSlot variant="inline" />
      </div>
    </div>
  );
}
