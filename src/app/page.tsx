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
  CheckCircle2,
  AlertCircle,
  Heart,
  Quote,
  Download,
  Navigation,
  Crosshair,
  Building2,
  ExternalLink
} from 'lucide-react';
import { Kitchen } from '@/types';
import InstallAppModal from '@/components/InstallAppModal';
import {
  calculateHaversineDistance,
  isWithinDeliveryRadius,
  POPULAR_INDIAN_LOCATION_HUBS,
  getGoogleMapsPinUrl
} from '@/lib/location';

export default function HomePage() {
  const [kitchens, setKitchens] = useState<Kitchen[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnlyFilter, setVegOnlyFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  // Pinpoint Customer Location State (Free Geolocation + Haversine Radius)
  const [customerLat, setCustomerLat] = useState<number | null>(28.6083); // Default Mayur Vihar, Delhi
  const [customerLng, setCustomerLng] = useState<number | null>(77.2952);
  const [locationLabel, setLocationLabel] = useState<string>('Mayur Vihar, New Delhi (110091)');
  const [locationFilterActive, setLocationFilterActive] = useState<boolean>(true);
  const [detectingGps, setDetectingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Detect GPS Location
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCustomerLat(latitude);
        setCustomerLng(longitude);
        setLocationLabel(`Pinpoint GPS (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`);
        setLocationFilterActive(true);
        setDetectingGps(false);
      },
      (err) => {
        console.warn('GPS location error:', err);
        setGpsError('Could not access GPS. Please select a city hub or allow location access.');
        setDetectingGps(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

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
    { id: 'Biryani', label: 'Dum Biryani in Handi', emoji: '🍚' },
    { id: 'Satvik', label: 'Satvik & Jain Meals', emoji: '🥗' },
    { id: 'Bakery', label: 'Artisan Micro-Bakes', emoji: '🥖' },
  ];

  const kitchensWithDistance = kitchens.map(kitchen => {
    if (customerLat && customerLng) {
      const kLat = kitchen.latitude || 28.6139;
      const kLng = kitchen.longitude || 77.2090;
      const radius = kitchen.deliveryRadiusKm || 5.0;
      const { isDeliverable, distanceKm } = isWithinDeliveryRadius(
        customerLat,
        customerLng,
        kLat,
        kLng,
        radius
      );
      return {
        ...kitchen,
        distanceKm,
        isDeliverable,
      };
    }
    return {
      ...kitchen,
      distanceKm: undefined,
      isDeliverable: true,
    };
  });

  const filteredKitchens = kitchensWithDistance.filter(kitchen => {
    // Delivery Radius Filter (Strict requirement: customers only see kitchens that deliver to them!)
    if (locationFilterActive && customerLat && customerLng) {
      if (!kitchen.isDeliverable) return false;
    }

    const matchesSearch =
      kitchen.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kitchen.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kitchen.cuisineTypes.some(c => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      kitchen.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      kitchen.cuisineTypes.some(c => c.toLowerCase().includes(selectedCategory.toLowerCase()));

    const matchesVeg = !vegOnlyFilter || kitchen.vegOnly;

    return matchesSearch && matchesCategory && matchesVeg;
  });

  return (
    <div className="space-y-12 pb-20">
      {/* Warm Editorial Hero Section */}
      <section className="relative bg-[#f5ede3] text-stone-900 border-b border-stone-200/80 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle decorative grain background */}
        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-stone-300 text-stone-800 text-xs font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>FSSAI Compliant · Direct From Local Indian Kitchens · 0% Aggregator Cuts</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-stone-900">
            Real Food. Real Chefs. <br />
            <span className="text-orange-700 font-serif italic font-normal">
              Freshly cooked upon your order.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 font-medium leading-relaxed">
            Support local culinary entrepreneurs in your neighborhood. No factory cloud commissaries or microwave reheating. Prepared in small batches with heirloom spices.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto bg-white rounded-2xl p-2.5 shadow-xl border border-stone-200/90 flex flex-col sm:flex-row items-center gap-2 text-stone-900">
            <div className="flex items-center gap-2 px-3.5 py-2 w-full sm:w-auto sm:border-r border-stone-200 text-stone-700 text-xs font-bold">
              <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Verified Kitchens</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 flex-1 w-full">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                placeholder="Search ghar ki thali, mutton biryani, sourdough loaf..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-xs sm:text-sm text-stone-800 placeholder-stone-400 font-medium"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-stone-400 hover:text-stone-600 px-2"
              >
                Clear
              </button>
            )}
          </div>

          {/* Pinpoint Delivery Location Bar (Free Maps + Strict Self-Delivery Range Filtering) */}
          <div className="max-w-2xl mx-auto bg-stone-900 text-white rounded-2xl p-4 shadow-xl border border-stone-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600/30 border border-orange-500/40 flex items-center justify-center text-orange-400 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider">
                    Customer Delivery Pinpoint
                  </div>
                  <div className="font-extrabold text-white text-xs truncate max-w-[240px] sm:max-w-xs">
                    {locationLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDetectGPS}
                  disabled={detectingGps}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow transition-all"
                  title="Detect exact coordinates via browser GPS"
                >
                  <Crosshair className={`w-3.5 h-3.5 ${detectingGps ? 'animate-spin' : ''}`} />
                  <span>{detectingGps ? 'Pinpointing GPS...' : 'Detect GPS'}</span>
                </button>

                <button
                  onClick={() => setLocationFilterActive(!locationFilterActive)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    locationFilterActive
                      ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-stone-800 text-stone-400 border-stone-700'
                  }`}
                  title="Toggle delivery radius filtering"
                >
                  {locationFilterActive ? '✓ Delivery Filter: ON' : 'Show All India'}
                </button>
              </div>
            </div>

            {/* Quick Location Hub Selector */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pt-2 border-t border-stone-800/80 text-[11px]">
              <span className="text-stone-400 whitespace-nowrap font-medium">Quick Hubs:</span>
              {POPULAR_INDIAN_LOCATION_HUBS.map(hub => (
                <button
                  key={hub.name}
                  onClick={() => {
                    setCustomerLat(hub.latitude);
                    setCustomerLng(hub.longitude);
                    setLocationLabel(`${hub.name} (${hub.pincode})`);
                    setLocationFilterActive(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-semibold transition-all ${
                    locationLabel.includes(hub.name)
                      ? 'bg-amber-500 text-stone-950 font-bold'
                      : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                  }`}
                >
                  {hub.name.split(',')[0]}
                </button>
              ))}
              <button
                onClick={() => {
                  setLocationFilterActive(false);
                  setLocationLabel('All India (Browsing all kitchens)');
                }}
                className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-semibold transition-all ${
                  !locationFilterActive
                    ? 'bg-orange-500 text-white font-bold'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-400'
                }`}
              >
                All India
              </button>
            </div>

            {gpsError && (
              <p className="text-[11px] text-amber-400 font-medium text-left">{gpsError}</p>
            )}

            <div className="text-[11px] text-stone-400 text-left pt-0.5 flex items-center justify-between">
              <span>Only kitchens within self-delivery range ({locationFilterActive ? 'Active' : 'Off'}) are shown.</span>
              <span className="text-amber-400 font-bold">Free Haversine Map Engine</span>
            </div>
          </div>

          {/* Value Pillars */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-xs font-semibold text-stone-600">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Mandatory 14-Digit FSSAI License</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-orange-700" />
              <span>0% Food Markups (Direct UPI)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Download className="w-4 h-4 text-stone-700" />
              <button
                onClick={() => setInstallModalOpen(true)}
                className="underline hover:text-stone-900"
              >
                Save as Desktop & Android App
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Category Carousel & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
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
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white text-emerald-900 border-emerald-300 hover:bg-emerald-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>100% Pure Veg Only</span>
            </button>
          </div>
        </div>

        {/* Kitchens Grid Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900">
              Kitchens Near You ({filteredKitchens.length})
            </h2>
            <p className="text-xs text-stone-500">
              Cooked fresh to order · Direct WhatsApp / Call available with the chef
            </p>
          </div>

          <Link
            href="/partner/onboard"
            className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-orange-700 hover:text-orange-800 bg-orange-50 px-3.5 py-2 rounded-xl border border-orange-200 hover:bg-orange-100 transition-colors"
          >
            <ChefHat className="w-4 h-4 text-orange-600" />
            <span>Own a Kitchen? ₹501 Setup + ₹201/mo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="bg-white rounded-3xl h-80 animate-pulse border border-stone-200" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredKitchens.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8 space-y-4">
            <AlertCircle className="w-12 h-12 text-stone-400 mx-auto" />
            <h3 className="text-lg font-bold text-stone-800">
              {locationFilterActive ? 'No Kitchens Delivering To Your Location' : 'No matching cloud kitchens found'}
            </h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              {locationFilterActive
                ? `Currently no cloud kitchens are within self-delivery range of ${locationLabel}. Kitchens outside their delivery zone remain hidden to prevent order cancellations.`
                : 'Try adjusting your search keywords, clear filters, or browse our full verified directory.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              {locationFilterActive && (
                <button
                  onClick={() => {
                    setLocationFilterActive(false);
                    setLocationLabel('All India (Browsing all kitchens)');
                  }}
                  className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 shadow-sm"
                >
                  Show Kitchens Everywhere
                </button>
              )}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setVegOnlyFilter(false);
                }}
                className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}

        {/* Cloud Kitchen Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredKitchens.map(kitchen => (
            <Link
              key={kitchen.id}
              href={`/kitchen/${kitchen.id}`}
              className="group bg-white rounded-3xl overflow-hidden border border-stone-200/90 hover:border-orange-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Banner Image & Badges */}
                <div className="relative h-52 w-full overflow-hidden bg-stone-100">
                  <img
                    src={kitchen.bannerImage}
                    alt={kitchen.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-stone-950/20" />

                  {/* FSSAI & Govt FoSCoS Verified Badge */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                    <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold text-emerald-900 shadow-sm border border-emerald-100">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>🏛️ FoSCoS Verified</span>
                    </div>

                    {/* Pinpoint Delivery Distance Badge */}
                    {kitchen.distanceKm !== undefined && (
                      <div className="flex items-center gap-1 bg-slate-900/90 text-white backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-white/20">
                        <Navigation className="w-3 h-3 text-sky-400" />
                        <span>{kitchen.distanceKm} km away · Delivers here</span>
                      </div>
                    )}
                  </div>

                  {/* Karma Visibility Rank Badge */}
                  {kitchen.ranking && (
                    <div
                      className={`absolute top-11 left-3 flex items-center gap-1 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${
                        kitchen.ranking.isPaymentOverdue
                          ? 'bg-rose-100/95 text-rose-800 border border-rose-300'
                          : kitchen.ranking.visibilityScore >= 80
                          ? 'bg-amber-100/95 text-amber-900 border border-amber-300'
                          : 'bg-stone-100/95 text-stone-800 border border-stone-300'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      <span>
                        {kitchen.ranking.isPaymentOverdue
                          ? `Overdue (${kitchen.ranking.visibilityScore} Karma)`
                          : `Score: ${kitchen.ranking.visibilityScore}/100 · ${kitchen.ranking.rankTier}`}
                      </span>
                    </div>
                  )}

                  {/* Veg Only Badge if applicable */}
                  {kitchen.vegOnly && (
                    <div className="absolute top-3 right-3 bg-emerald-700 text-white px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wider shadow-sm">
                      PURE VEG
                    </div>
                  )}

                  {/* Delivery time pill */}
                  <div className="absolute bottom-3 right-3 bg-stone-900/85 backdrop-blur-md text-white px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-white/10">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>~{kitchen.preparationTimeMinutes} mins prep</span>
                  </div>

                  {/* City */}
                  <div className="absolute bottom-3 left-3 text-white text-xs font-semibold flex items-center gap-1 drop-shadow">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    <span>{kitchen.city}</span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-lg text-stone-900 group-hover:text-orange-700 transition-colors line-clamp-1">
                      {kitchen.name}
                    </h3>
                    <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-lg text-xs font-bold shrink-0 border border-emerald-200">
                      <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                      <span>{kitchen.rating}</span>
                      <span className="text-[10px] text-emerald-700 font-normal">({kitchen.ratingCount})</span>
                    </div>
                  </div>

                  <p className="text-xs text-orange-800 font-medium line-clamp-1">
                    {kitchen.tagline}
                  </p>

                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                    {kitchen.description}
                  </p>

                  {/* Cuisine Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {kitchen.cuisineTypes.slice(0, 3).map((cuisine, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-lg font-medium"
                      >
                        {cuisine}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
                <div className="text-xs text-stone-600 font-medium">
                  {kitchen.isOpen ? (
                    <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Taking Orders Now
                    </span>
                  ) : (
                    <span className="text-stone-400 font-medium">Opens for dinner</span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 group-hover:translate-x-1 transition-transform">
                  View Full Menu <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Authentic Customer Testimonials Section */}
        <section className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
              Community Testimonials
            </span>
            <h3 className="text-2xl font-black text-stone-900">
              Loved by Food Enthusiasts Across the Neighborhood
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-[#faf7f2] border border-stone-200/80 space-y-3">
              <Quote className="w-6 h-6 text-orange-400" />
              <p className="text-xs text-stone-700 leading-relaxed italic">
                &ldquo;Ordered the Special Ghar Ki Thali from Maa Ki Rasoi for my elderly parents in Mayur Vihar. The phulkas were soft with pure desi ghee, exactly like my mother makes. Real food!&rdquo;
              </p>
              <div className="pt-2 border-t border-stone-200 text-xs">
                <span className="font-bold text-stone-900">Pooja Sharma</span>
                <span className="text-stone-400 block text-[11px]">Mayur Vihar, New Delhi</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf7f2] border border-stone-200/80 space-y-3">
              <Quote className="w-6 h-6 text-orange-400" />
              <p className="text-xs text-stone-700 leading-relaxed italic">
                &ldquo;Because there are zero 30% aggregator commissions, our family biryani order was ₹300 cheaper than usual. Paid the chef on UPI directly upon delivery. 10/10 concept.&rdquo;
              </p>
              <div className="pt-2 border-t border-stone-200 text-xs">
                <span className="font-bold text-stone-900">Karan Mehta</span>
                <span className="text-stone-400 block text-[11px]">Indiranagar, Bengaluru</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf7f2] border border-stone-200/80 space-y-3">
              <Quote className="w-6 h-6 text-orange-400" />
              <p className="text-xs text-stone-700 leading-relaxed italic">
                &ldquo;As a Jain family, finding trustworthy food with zero onion and garlic used to be stressful. Knowing their 14-digit FSSAI is verified gives complete peace of mind.&rdquo;
              </p>
              <div className="pt-2 border-t border-stone-200 text-xs">
                <span className="font-bold text-stone-900">Bhavik Jain</span>
                <span className="text-stone-400 block text-[11px]">Viman Nagar, Pune</span>
              </div>
            </div>
          </div>
        </section>

        {/* Partner Promotion Banner: ₹501 Onboarding + ₹201/mo */}
        <section className="bg-stone-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl space-y-6">
          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-orange-600/30 border border-orange-500/40 text-orange-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <ChefHat className="w-3.5 h-3.5" />
              <span>For Independent Culinary Creators</span>
            </span>

            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              Keep 100% of Your Culinary Profits. <br />
              <span className="text-orange-400">₹501 Setup + Flat ₹201/Month to Stay Active.</span>
            </h2>

            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-2xl">
              No 30% commission cuts. Direct customer UPI settlements straight to your personal bank account. Free live Kitchen Display System (KDS), automated FSSAI compliance verification, and transparent merit-based search rankings.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/partner/onboard"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-lg transition-all hover:scale-102"
              >
                <span>Onboard Your Kitchen (₹501 Setup)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/partner/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs border border-stone-700"
              >
                <span>Existing Kitchen Login</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}
