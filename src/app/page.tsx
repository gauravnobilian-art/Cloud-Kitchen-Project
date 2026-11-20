'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Star,
  Clock,
  ShieldCheck,
  ChefHat,
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Kitchen } from '@/types';

export default function HomePage() {
  const [kitchens, setKitchens] = useState<Kitchen[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnlyFilter, setVegOnlyFilter] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/kitchens')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setKitchens(data.data);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    { id: 'All', label: 'All Kitchens', emoji: '🍽️' },
    { id: 'North Indian', label: 'Homestyle Thalis', emoji: '🍱' },
    { id: 'Biryani', label: 'Dum Biryani', emoji: '🍚' },
    { id: 'Satvik', label: 'Pure Veg & Jain', emoji: '🥗' },
    { id: 'Bakery', label: 'Cloud Bakes', emoji: '🍰' },
  ];

  const filteredKitchens = kitchens.filter(kitchen => {
    // Search match
    const matchesSearch =
      kitchen.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kitchen.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kitchen.cuisineTypes.some(c => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      kitchen.city.toLowerCase().includes(searchQuery.toLowerCase());

    // Category match
    const matchesCategory =
      selectedCategory === 'All' ||
      kitchen.cuisineTypes.some(c => c.toLowerCase().includes(selectedCategory.toLowerCase()));

    // Veg filter match
    const matchesVeg = !vegOnlyFilter || kitchen.vegOnly;

    return matchesSearch && matchesCategory && matchesVeg;
  });

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Banner Section */}
      <section className="relative bg-gradient-to-br from-amber-500 via-brand-600 to-rose-600 text-white py-14 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-lg">
        {/* Abstract background blobs */}
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-black/10 blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Zero Commission · 100% Homemade · Direct From Cloud Kitchens</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Craving Authentic Food? <br />
            <span className="text-amber-200">Order Direct From Independent Kitchens</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-lg text-orange-100 font-medium">
            Discover verified home chefs and local cloud kitchens. No inflated aggregator markups, 100% FSSAI validated, direct UPI payouts.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto bg-white rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row items-center gap-2 text-slate-900">
            <div className="flex items-center gap-2 px-3 py-2 w-full sm:w-auto sm:border-r border-slate-200 text-slate-600 text-sm">
              <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="font-semibold whitespace-nowrap">Pan-India Network</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 flex-1 w-full">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search thali, biryani, cakes, or kitchen name..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-sm text-slate-800 placeholder-slate-400 font-medium"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-400 hover:text-slate-600 px-2"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick stats badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs font-medium text-orange-100">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>Strict 14-Digit FSSAI Verification</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Free Delivery On Direct Orders</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ChefHat className="w-4 h-4 text-amber-300" />
              <span>₹599/Mo Flat Kitchen Subscription</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Category Carousel & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Filter options */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setVegOnlyFilter(!vegOnlyFilter)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                vegOnlyFilter
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span>Pure Veg Only</span>
            </button>
          </div>
        </div>

        {/* Kitchens Grid Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Active Cloud Kitchens ({filteredKitchens.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Freshly prepared by certified culinary partners upon your order
            </p>
          </div>

          <Link
            href="/partner/onboard"
            className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-200 hover:bg-brand-100 transition-colors"
          >
            <span>Run a Kitchen? List for ₹599</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-slate-200" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredKitchens.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
            <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800">No cloud kitchens match your search</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Try searching for different dishes, remove filters, or browse our all-kitchen directory.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setVegOnlyFilter(false);
              }}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Cloud Kitchen Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKitchens.map(kitchen => (
            <Link
              key={kitchen.id}
              href={`/kitchen/${kitchen.id}`}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-brand-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Banner Image & Badges */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={kitchen.bannerImage}
                    alt={kitchen.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

                  {/* FSSAI Verified Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-emerald-800 shadow-sm border border-emerald-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>FSSAI Verified</span>
                  </div>

                  {/* Veg Only Badge if applicable */}
                  {kitchen.vegOnly && (
                    <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm">
                      PURE VEG
                    </div>
                  )}

                  {/* Delivery time pill */}
                  <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md text-white px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{kitchen.preparationTimeMinutes} mins prep</span>
                  </div>

                  {/* Location badge */}
                  <div className="absolute bottom-3 left-3 text-white text-xs font-medium flex items-center gap-1 drop-shadow">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    <span>{kitchen.city}</span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                      {kitchen.name}
                    </h3>
                    <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-lg text-xs font-bold shrink-0 border border-emerald-200">
                      <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                      <span>{kitchen.rating}</span>
                      <span className="text-[10px] text-emerald-600 font-normal">({kitchen.ratingCount})</span>
                    </div>
                  </div>

                  <p className="text-xs text-brand-700 font-medium line-clamp-1">
                    {kitchen.tagline}
                  </p>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {kitchen.description}
                  </p>

                  {/* Cuisine Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {kitchen.cuisineTypes.slice(0, 3).map((cuisine, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                      >
                        {cuisine}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs text-slate-500 font-medium">
                  {kitchen.isOpen ? (
                    <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Accepting Orders
                    </span>
                  ) : (
                    <span className="text-slate-400 font-medium">Opens for Dinner</span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:translate-x-1 transition-transform">
                  View Menu <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Partner Onboarding Promotion Banner (Targeting ₹599 Subscription) */}
        <section className="mt-16 bg-gradient-to-r from-slate-900 via-slate-800 to-brand-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl">
          <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl" />

          <div className="max-w-3xl space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 bg-brand-500/20 border border-brand-400/30 px-3 py-1 rounded-full text-xs font-bold text-brand-300 uppercase tracking-wide">
              <ChefHat className="w-3.5 h-3.5" />
              <span>For Chefs & Cloud Kitchen Owners</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Tired of 30% Swiggy & Zomato Commissions? <br />
              <span className="text-amber-400">Launch Your Cloud Kitchen for Flat ₹599/Month.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Keep 100% of your food profits. Direct customer payments to your UPI ID, automated FSSAI compliance verification, free kitchen display system (KDS), and AI order management.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl space-y-1">
                <span className="text-xl font-bold text-white">0%</span>
                <p className="text-xs text-slate-400">Commission on all customer food orders</p>
              </div>
              <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl space-y-1">
                <span className="text-xl font-bold text-white">₹599</span>
                <p className="text-xs text-slate-400">Fixed monthly pass with 14-day free trial</p>
              </div>
              <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl space-y-1">
                <span className="text-xl font-bold text-emerald-400">Instant</span>
                <p className="text-xs text-slate-400">Direct UPI settlement straight to your bank</p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/partner/onboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-brand-500/25 transition-all hover:scale-105"
              >
                <span>Onboard Your Kitchen Now (14 Days Free)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/partner/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-colors"
              >
                <span>Existing Kitchen Portal</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
