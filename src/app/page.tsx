'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  formatDistance,
  reverseGeocodeCoordinates,
  resolveUserLocation,
  ResolvedLocation,
  CITY_LOCALITY_GROUPS,
  getLocalizedHubs,
  getCityGroupsSortedByProximity,
  getLocalizedTestimonials,
  LocationLocality,
  POPULAR_INDIAN_LOCATION_HUBS,
  getGoogleMapsPinUrl,
  getGoogleMapsDirectionsUrl
} from '@/lib/location';
import { getPartnerUrl } from '@/lib/domains';

export default function HomePage() {
  const [kitchens, setKitchens] = useState<Kitchen[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnlyFilter, setVegOnlyFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  // Pinpoint Customer Location State (Automatic Device GPS + Free Haversine Math)
  const [customerLat, setCustomerLat] = useState<number | null>(null);
  const [customerLng, setCustomerLng] = useState<number | null>(null);
  const [locationLabel, setLocationLabel] = useState<string>('Detecting device GPS...');
  const [detectedLocation, setDetectedLocation] = useState<ResolvedLocation | null>(null);
  const [gpsAccuracyMeters, setGpsAccuracyMeters] = useState<number | null>(null);
  const [gpsPermissionState, setGpsPermissionState] = useState<'requesting' | 'granted' | 'denied' | 'custom'>('requesting');
  const [detectingGps, setDetectingGps] = useState<boolean>(true);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>('Chhapra');

  // Intelligently sort & include user's detected city first
  const availableCityGroups = useMemo(() => {
    return getCityGroupsSortedByProximity(customerLat, customerLng, detectedLocation);
  }, [customerLat, customerLng, detectedLocation]);

  // Dynamically compute strictly localized neighborhood hubs for the active city or coordinates
  const localizedHubs = useMemo(() => {
    return getLocalizedHubs(customerLat, customerLng, selectedCity, availableCityGroups);
  }, [customerLat, customerLng, selectedCity, availableCityGroups]);

  // Dynamically compute authentic customer testimonials localized to the user's city & region
  const localizedTestimonials = useMemo(() => {
    return getLocalizedTestimonials(selectedCity, detectedLocation?.state);
  }, [selectedCity, detectedLocation]);

  // Automatically request device GPS Location
  const requestDeviceGPS = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsPermissionState('denied');
      setDetectingGps(false);
      setGpsError('Geolocation is not supported by your browser or device.');
      return;
    }

    setDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCustomerLat(latitude);
        setCustomerLng(longitude);
        setGpsAccuracyMeters(Math.round(accuracy));
        setGpsPermissionState('granted');
        setDetectingGps(false);

        // Store coordinates
        localStorage.setItem('ck_customer_lat', latitude.toString());
        localStorage.setItem('ck_customer_lng', longitude.toString());

        // Reverse geocode to get locality name
        try {
          const resolved = await resolveUserLocation(latitude, longitude);
          setLocationLabel(resolved.label);
          setDetectedLocation(resolved);
          localStorage.setItem('ck_customer_label', resolved.label);
          localStorage.setItem('ck_customer_city', resolved.city);

          // Intelligently set selectedCity to the detected location
          if (/chhapra|chapra|saran/i.test(resolved.city) || /chhapra|chapra|saran/i.test(resolved.label)) {
            setSelectedCity('Chhapra');
          } else if (/patna/i.test(resolved.city) || /patna/i.test(resolved.label)) {
            setSelectedCity('Patna');
          } else if (/bengaluru|bangalore/i.test(resolved.city) || /bengaluru|bangalore/i.test(resolved.label)) {
            setSelectedCity('Bengaluru');
          } else if (/mumbai|thane|navi mumbai/i.test(resolved.city) || /mumbai|thane|navi mumbai/i.test(resolved.label)) {
            setSelectedCity('Mumbai');
          } else if (/pune|pcmc/i.test(resolved.city) || /pune|pcmc/i.test(resolved.label)) {
            setSelectedCity('Pune');
          } else if (/delhi|noida|ghaziabad|gurgaon|gurugram|faridabad/i.test(resolved.city) || /delhi|noida|ghaziabad|gurgaon|gurugram|faridabad/i.test(resolved.label)) {
            setSelectedCity('Delhi NCR');
          } else if (resolved.city && resolved.city !== 'Local Area' && resolved.city !== 'Local Hub') {
            setSelectedCity(resolved.city);
          }
        } catch {
          const fallback = `GPS Pinpoint (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
          setLocationLabel(fallback);
          localStorage.setItem('ck_customer_label', fallback);
        }
      },
      (err) => {
        setDetectingGps(false);
        const hasSaved = typeof window !== 'undefined' && localStorage.getItem('ck_customer_lat');
        if (!hasSaved) {
          setGpsPermissionState('denied');
        }
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('GPS permission was not granted. Please allow location access in your browser or select your neighborhood below.');
        } else if (err.code === err.TIMEOUT) {
          setGpsError('GPS request timed out. Please retry or select your neighborhood.');
        } else {
          setGpsError('Could not determine live GPS fix. Please select an area or retry.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 15000,
      }
    );
  };

  const handleSelectHub = (hub: LocationLocality) => {
    setCustomerLat(hub.latitude);
    setCustomerLng(hub.longitude);
    setLocationLabel(`${hub.name} (${hub.pincode})`);
    if (hub.city) {
      if (/delhi|ghaziabad|noida/i.test(hub.city)) setSelectedCity('Delhi NCR');
      else setSelectedCity(hub.city);
    }
    setGpsAccuracyMeters(10);
    setGpsPermissionState('custom');
    setGpsError(null);
    localStorage.setItem('ck_customer_lat', hub.latitude.toString());
    localStorage.setItem('ck_customer_lng', hub.longitude.toString());
    localStorage.setItem('ck_customer_label', `${hub.name} (${hub.pincode})`);
  };

  useEffect(() => {
    // 1. Check if user already had a saved location in localStorage
    const savedLat = localStorage.getItem('ck_customer_lat');
    const savedLng = localStorage.getItem('ck_customer_lng');
    const savedLabel = localStorage.getItem('ck_customer_label');
    const savedCity = localStorage.getItem('ck_customer_city');

    if (savedLat && savedLng) {
      setCustomerLat(parseFloat(savedLat));
      setCustomerLng(parseFloat(savedLng));
      if (savedLabel) setLocationLabel(savedLabel);
      if (savedCity) setSelectedCity(savedCity);
      setGpsPermissionState('granted');
      setDetectingGps(false);
    }

    // 2. Automatically prompt for device GPS location on mount
    requestDeviceGPS();

    // 3. Load kitchens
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
    if (customerLat !== null && customerLng !== null) {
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

  // STRICT REQUIREMENT: Customers only see kitchens that deliver to their location!
  const filteredKitchens = kitchensWithDistance
    .filter(kitchen => {
      if (customerLat !== null && customerLng !== null) {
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
    })
    .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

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

          {/* Pinpoint Delivery Location Bar (Automatic Device GPS + Strict Self-Delivery Range Filtering) */}
          <div className="max-w-2xl mx-auto bg-stone-900 text-white rounded-2xl p-4 shadow-xl border border-stone-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  detectingGps
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 animate-pulse'
                    : gpsPermissionState === 'granted'
                    ? 'bg-emerald-600/30 text-emerald-400 border-emerald-500/40'
                    : 'bg-orange-600/30 text-orange-400 border-orange-500/40'
                }`}>
                  <Crosshair className={`w-5 h-5 ${detectingGps ? 'animate-spin' : ''}`} />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider">
                      Delivery Pinpoint
                    </span>
                    {detectingGps ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                        Detecting Device GPS...
                      </span>
                    ) : gpsPermissionState === 'granted' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Live GPS {gpsAccuracyMeters ? `(±${gpsAccuracyMeters}m)` : ''}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-orange-400">
                        Hub Selected
                      </span>
                    )}
                  </div>
                  <div className="font-extrabold text-white text-xs truncate max-w-[260px] sm:max-w-sm mt-0.5">
                    {locationLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={requestDeviceGPS}
                  disabled={detectingGps}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-stone-700 text-white font-bold text-xs shadow transition-all"
                  title="Detect exact coordinates via device GPS"
                >
                  <Crosshair className={`w-3.5 h-3.5 ${detectingGps ? 'animate-spin' : ''}`} />
                  <span>{detectingGps ? 'Locating...' : 'Detect GPS'}</span>
                </button>
              </div>
            </div>

            {/* City & Local Localities Selector */}
            <div className="pt-2 border-t border-stone-800/80 space-y-2 text-[11px]">
              {/* City Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                <span className="text-stone-400 font-semibold shrink-0">City:</span>
                {availableCityGroups.map(group => (
                  <button
                    key={group.city}
                    type="button"
                    onClick={() => {
                      setSelectedCity(group.city);
                      handleSelectHub(group.localities[0]);
                    }}
                    className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-bold text-[10px] transition-all cursor-pointer ${
                      selectedCity.toLowerCase() === group.city.toLowerCase()
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {group.label}
                  </button>
                ))}
              </div>

              {/* Localities of Selected City */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <span className="text-stone-400 font-semibold shrink-0">Localities:</span>
                {localizedHubs.map(hub => (
                  <button
                    key={hub.name}
                    type="button"
                    onClick={() => handleSelectHub(hub)}
                    className={`px-2.5 py-1 rounded-md whitespace-nowrap font-semibold text-[10px] transition-all cursor-pointer ${
                      locationLabel.includes(hub.locality)
                        ? 'bg-amber-400 text-stone-950 font-black shadow-xs'
                        : 'bg-stone-800/80 hover:bg-stone-700 text-stone-300'
                    }`}
                  >
                    {hub.locality}
                  </button>
                ))}
              </div>
            </div>

            {gpsError && (
              <p className="text-[11px] text-amber-400 font-medium text-left">{gpsError}</p>
            )}

            <div className="text-[11px] text-stone-400 text-left pt-0.5 flex items-center justify-between">
              <span>Strict Rule: Only kitchens that self-deliver to your pinpoint are visible.</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                ✓ Hyperlocal Delivery Radius
              </span>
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

        {/* Location Access Prompt Banner (When GPS access is not yet provided) */}
        {customerLat === null && !loading && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-900 border border-amber-300 flex items-center justify-center shrink-0">
                  <Crosshair className="w-6 h-6 animate-pulse text-orange-600" />
                </div>
                <div>
                  <h3 className="font-black text-base sm:text-lg text-stone-900">
                    {detectingGps ? 'Detecting Your Device GPS Location...' : 'Please Allow GPS Location Access'}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1 max-w-xl leading-relaxed">
                    <strong>The Cloud Kitchen</strong> strictly shows kitchens that self-deliver to your exact doorstep. Please allow device location access, or select your neighborhood below to discover kitchens delivering to you.
                  </p>
                </div>
              </div>

              <button
                onClick={requestDeviceGPS}
                disabled={detectingGps}
                className="px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-stone-400 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 shrink-0"
              >
                <Crosshair className={`w-4 h-4 ${detectingGps ? 'animate-spin' : ''}`} />
                <span>{detectingGps ? 'Pinpointing GPS...' : 'Allow GPS Location'}</span>
              </button>
            </div>

            <div className="pt-3 border-t border-amber-200/80 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-stone-700">Or pick your locality ({selectedCity}):</span>
              {localizedHubs.map(hub => (
                <button
                  key={hub.name}
                  type="button"
                  onClick={() => handleSelectHub(hub)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 font-bold border border-stone-300 text-xs shadow-2xs transition-all cursor-pointer"
                >
                  📍 {hub.locality}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Kitchens Grid Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900">
              Kitchens Delivering To You ({filteredKitchens.length})
            </h2>
            <p className="text-xs text-stone-500">
              {customerLat !== null
                ? `Showing cloud kitchens within their self-delivery reach of ${locationLabel}`
                : 'Showing active registered cloud kitchens'}
            </p>
          </div>

          <a
            href={getPartnerUrl('/partner/onboard')}
            className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-orange-700 hover:text-orange-800 bg-orange-50 px-3.5 py-2 rounded-xl border border-orange-200 hover:bg-orange-100 transition-colors"
          >
            <ChefHat className="w-4 h-4 text-orange-600" />
            <span>Own a Kitchen? ₹501 Setup + ₹201/mo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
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
              No Cloud Kitchens Delivering to Your Location
            </h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
              You are at <strong>{locationLabel}</strong>. There are currently no registered cloud kitchens whose self-delivery radius reaches this exact location. Kitchens outside their delivery reach are hidden to prevent cold or unserviceable food deliveries.
            </p>
            <div className="pt-2 flex flex-col items-center gap-3">
              <span className="text-xs text-stone-500 font-semibold">Explore local service areas in {selectedCity}:</span>
              <div className="flex flex-wrap justify-center gap-2 text-xs max-w-lg">
                {localizedHubs.map(hub => (
                  <button
                    key={hub.name}
                    type="button"
                    onClick={() => handleSelectHub(hub)}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold border border-stone-300 transition-all cursor-pointer"
                  >
                    📍 {hub.locality}
                  </button>
                ))}
              </div>
              <button
                onClick={requestDeviceGPS}
                className="mt-3 px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 inline-flex items-center gap-1.5 shadow-sm"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Re-detect GPS Location</span>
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
                      <div className="flex items-center gap-1.5 bg-slate-950/95 text-white backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-extrabold border border-white/25 shadow-md">
                        <Navigation className="w-3 h-3 text-sky-400" />
                        <span>{formatDistance(kitchen.distanceKm)} away · Delivers here</span>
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

                  {/* Delivery Radius & Maps Route */}
                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                    <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-bold">
                      🛵 Delivers up to {kitchen.deliveryRadiusKm || 5} km
                    </span>
                    {customerLat !== null && customerLng !== null && (
                      <a
                        href={getGoogleMapsDirectionsUrl(
                          customerLat,
                          customerLng,
                          kitchen.latitude || 28.6139,
                          kitchen.longitude || 77.2090
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-bold text-sky-700 hover:text-sky-900 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200 text-[10px]"
                        title="Open turn-by-turn route in Google Maps"
                      >
                        <span>Maps Route</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>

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
              Community Testimonials · {selectedCity}
            </span>
            <h3 className="text-2xl font-black text-stone-900">
              Loved by Food Enthusiasts in {selectedCity} &amp; Across Bharat
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {localizedTestimonials.map((t, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-[#faf7f2] border border-stone-200/80 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Quote className="w-6 h-6 text-orange-400" />
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-stone-700 leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-2 border-t border-stone-200 text-xs">
                  <span className="font-bold text-stone-900">{t.author}</span>
                  <span className="text-stone-400 block text-[11px]">{t.location}</span>
                </div>
              </div>
            ))}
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
              <a
                href={getPartnerUrl('/partner/onboard')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-lg transition-all hover:scale-102"
              >
                <span>Onboard Your Kitchen (₹501 Setup)</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={getPartnerUrl('/partner/login')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs border border-stone-700"
              >
                <span>Existing Kitchen Login</span>
              </a>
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
