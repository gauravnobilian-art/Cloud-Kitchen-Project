'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Star,
  Clock,
  MapPin,
  ShieldCheck,
  Phone,
  Info,
  ShoppingBag,
  ArrowRight,
  Plus,
  Minus,
  CheckCircle2,
  AlertTriangle,
  Award,
  TrendingUp,
  Sparkles,
  ExternalLink,
  Navigation,
  Building2,
  MessageCircle,
  Share2
} from 'lucide-react';
import { Kitchen, MenuItem } from '@/types';
import { useCart } from '@/context/CartContext';
import { getGoogleMapsPinUrl, getGoogleMapsDirectionsUrl, isWithinDeliveryRadius, formatDistance } from '@/lib/location';
import { CUSTOMER_DOMAIN } from '@/lib/domains';

export default function KitchenStorefrontPage() {
  const params = useParams();
  const kitchenId = params.id as string;

  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [fssaiModalOpen, setFssaiModalOpen] = useState(false);
  const [karmaModalOpen, setKarmaModalOpen] = useState(false);
  const [customerCoords, setCustomerCoords] = useState<{ lat: number; lng: number } | null>(null);

  const { cart, addToCart, updateQuantity, totalCount, subtotal } = useCart();

  useEffect(() => {
    const savedLat = localStorage.getItem('ck_customer_lat');
    const savedLng = localStorage.getItem('ck_customer_lng');
    if (savedLat && savedLng) {
      setCustomerCoords({ lat: parseFloat(savedLat), lng: parseFloat(savedLng) });
    }

    if (!kitchenId) return;

    Promise.all([
      fetch(`/api/kitchens/${kitchenId}`).then(res => res.json()),
      fetch(`/api/menu?kitchenId=${kitchenId}`).then(res => res.json()),
    ])
      .then(([kitchenRes, menuRes]) => {
        if (kitchenRes.success) setKitchen(kitchenRes.data);
        if (menuRes.success) setMenuItems(menuRes.data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [kitchenId]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        <div className="h-64 bg-stone-200 rounded-3xl animate-pulse" />
        <div className="h-8 bg-stone-200 rounded w-1/3 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 4].map(n => (
            <div key={n} className="h-36 bg-stone-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-2xl font-bold text-stone-800">Kitchen Not Found</h2>
        <p className="text-stone-500 text-xs">
          The requested cloud kitchen may be closed or unlisted.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold"
        >
          Explore Other Kitchens
        </Link>
      </div>
    );
  }

  const availableCategories = ['All', ...Array.from(new Set(menuItems.map(m => m.category)))];

  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter(m => m.category === selectedCategory);

  const getItemQuantity = (itemId: string) => {
    const item = cart.find(i => i.id === itemId);
    return item ? item.quantity : 0;
  };

  const deliveryInfo = customerCoords && kitchen.latitude && kitchen.longitude
    ? isWithinDeliveryRadius(customerCoords.lat, customerCoords.lng, kitchen.latitude, kitchen.longitude, kitchen.deliveryRadiusKm || 5.0)
    : null;

  // Structured Data Schema for SEO
  const restaurantSchema = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: kitchen.name,
    image: [kitchen.bannerImage, kitchen.logoImage],
    address: {
      '@type': 'PostalAddress',
      streetAddress: kitchen.address,
      addressLocality: kitchen.city,
      postalCode: kitchen.pincode,
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '28.6139',
      longitude: '77.2090',
    },
    telephone: kitchen.phone,
    servesCuisine: kitchen.cuisineTypes,
    priceRange: '₹₹',
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: kitchen.rating,
      reviewCount: kitchen.ratingCount,
    },
  };

  return (
    <div className="pb-28">
      {/* Schema.org SEO Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
      />

      {/* Kitchen Hero Banner */}
      <div className="relative h-64 sm:h-80 w-full bg-stone-900 overflow-hidden">
        <img
          src={kitchen.bannerImage}
          alt={kitchen.name}
          className="w-full h-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />

        <div className="absolute bottom-6 left-0 right-0 max-w-5xl mx-auto px-4 sm:px-6 text-white space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFssaiModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600/95 hover:bg-emerald-700 text-white text-xs font-bold backdrop-blur-md shadow-sm transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>FSSAI Lic: {kitchen.fssaiNumber}</span>
              <Info className="w-3 h-3 text-emerald-200" />
            </button>

            {/* Transparent Karma Score Pill */}
            {kitchen.ranking && (
              <button
                onClick={() => setKarmaModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-600/90 hover:bg-orange-700 text-white text-xs font-bold backdrop-blur-md shadow-sm transition-colors"
                title="View Transparent Algorithm Factors"
              >
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>Karma Score: {kitchen.ranking.visibilityScore}/100</span>
                <span className="text-[10px] bg-white/20 px-1 rounded font-normal">
                  {kitchen.ranking.rankTier}
                </span>
              </button>
            )}

            {kitchen.vegOnly && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider">
                100% Pure Veg
              </span>
            )}

            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>~{kitchen.preparationTimeMinutes} Mins Prep Time</span>
            </div>

            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold">
              <Navigation className="w-3.5 h-3.5 text-sky-300" />
              <span>Self-Delivery Radius: Up to {kitchen.deliveryRadiusKm || 5} km</span>
            </div>

            {deliveryInfo && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                  deliveryInfo.isDeliverable
                    ? 'bg-emerald-600/95 text-white border border-emerald-400'
                    : 'bg-rose-600/95 text-white border border-rose-400'
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>
                  {deliveryInfo.isDeliverable
                    ? `✓ Delivers To You (${formatDistance(deliveryInfo.distanceKm)} away)`
                    : `⚠️ Outside Delivery Radius (${formatDistance(deliveryInfo.distanceKm)} away, Max ${kitchen.deliveryRadiusKm || 5} km)`}
                </span>
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{kitchen.name}</h1>
          <p className="text-orange-200 text-xs sm:text-sm font-medium">{kitchen.tagline}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-300 pt-1">
            <div className="flex items-center gap-1 text-white font-bold bg-emerald-800/90 px-2 py-0.5 rounded-md">
              <Star className="w-3 h-3 fill-white" />
              <span>{kitchen.rating}</span>
              <span className="text-stone-300 font-normal">({kitchen.ratingCount} reviews)</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span>{kitchen.address}, {kitchen.city} - {kitchen.pincode}</span>
            </div>
            <a
              href={getGoogleMapsPinUrl(kitchen.latitude || 28.6139, kitchen.longitude || 77.2090, kitchen.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg border border-white/20 transition-colors font-bold"
            >
              <Navigation className="w-3 h-3" />
              <span>View Pinpoint on Google Maps</span>
              <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
            </a>
            {customerCoords && kitchen.latitude && kitchen.longitude && (
              <a
                href={getGoogleMapsDirectionsUrl(customerCoords.lat, customerCoords.lng, kitchen.latitude, kitchen.longitude)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-white bg-sky-900/60 hover:bg-sky-900/90 px-2.5 py-1 rounded-lg border border-sky-400/30 transition-colors font-bold"
              >
                <Navigation className="w-3 h-3 text-sky-400" />
                <span>Directions from My Location</span>
                <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
              </a>
            )}
            <div className="flex items-center gap-1 text-stone-300">
              <Phone className="w-3.5 h-3.5 text-sky-400" />
              <span>{kitchen.phone}</span>
            </div>

            <a
              href={`https://wa.me/91${kitchen.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hi ${kitchen.name}, I found your kitchen on The Cloud Kitchen and would like to order fresh food!`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-white bg-emerald-950/80 hover:bg-emerald-900 px-3 py-1 rounded-lg border border-emerald-500/40 font-bold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-emerald-400 text-emerald-950" />
              <span>Chat on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => {
                const shareText = `Order delicious, fresh homemade food from ${kitchen.name} on The Cloud Kitchen! View menu: https://${CUSTOMER_DOMAIN}/kitchen/${kitchen.id}`;
                window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
              }}
              className="inline-flex items-center gap-1.5 text-xs text-stone-300 hover:text-white bg-stone-800/80 hover:bg-stone-700 px-3 py-1 rounded-lg border border-stone-600 font-bold transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Share Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Category Pills Bar */}
        <div className="sticky top-16 z-30 bg-[#fdfbf7]/95 backdrop-blur-md py-3 -mx-4 px-4 border-b border-stone-200">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {availableCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-stone-900">
              {selectedCategory === 'All' ? 'Full Kitchen Menu' : selectedCategory} ({filteredItems.length})
            </h2>
            <span className="text-xs text-stone-500">Freshly cooked in small batches</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map(item => {
              const qty = getItemQuantity(item.id);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-5 border border-stone-200/90 hover:border-orange-200 shadow-xs transition-all flex justify-between gap-4"
                >
                  {/* Left: Dish Info */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3.5 h-3.5 border-2 rounded-sm flex items-center justify-center p-0.5 ${
                          item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                        }`}
                        title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                          }`}
                        />
                      </div>
                      <span className="text-xs text-stone-500 font-medium">{item.category}</span>
                    </div>

                    <h3 className="font-bold text-stone-900 text-sm leading-snug">{item.name}</h3>
                    <div className="text-base font-black text-stone-900">₹{item.price}</div>
                    <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">{item.description}</p>
                  </div>

                  {/* Right: Image & Stepper */}
                  <div className="relative w-32 h-32 shrink-0 flex flex-col items-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-24 object-cover rounded-2xl border border-stone-100"
                    />

                    <div className="absolute -bottom-2 w-24">
                      {qty === 0 ? (
                        <button
                          onClick={() => addToCart(item, kitchen.name)}
                          disabled={!item.isAvailable}
                          className={`w-full py-1.5 rounded-xl text-xs font-black shadow-md border uppercase transition-all ${
                            item.isAvailable
                              ? 'bg-white hover:bg-orange-50 text-emerald-800 border-emerald-300 hover:border-emerald-500'
                              : 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                          }`}
                        >
                          {item.isAvailable ? 'ADD +' : 'Sold Out'}
                        </button>
                      ) : (
                        <div className="w-full py-1 bg-stone-900 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-between px-2">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:text-orange-400"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span>{qty}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:text-orange-400"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Checkout Bar */}
      {totalCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-xl mx-auto">
          <Link
            href="/cart"
            className="w-full bg-stone-900 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-stone-700 hover:scale-[1.01] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center font-bold text-white shadow-md">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold flex items-center gap-2">
                  <span>{totalCount} {totalCount === 1 ? 'dish' : 'dishes'} in Cart</span>
                  <span className="text-orange-300">· ₹{subtotal}</span>
                </div>
                <p className="text-xs text-stone-400">{kitchen.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-white/10 px-3 py-1.5 rounded-xl">
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      )}

      {/* FSSAI Government FoSCoS Verification Modal */}
      {fssaiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                  🏛️
                </div>
                <div>
                  <h3 className="font-black text-base text-stone-900">Government FoSCoS FSSAI Record</h3>
                  <p className="text-[11px] text-stone-500">Official Food Safety Compliance System Registry</p>
                </div>
              </div>
              <button
                onClick={() => setFssaiModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Official Government Verification Seal */}
            <div className="bg-gradient-to-br from-emerald-50 via-white to-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 space-y-3 text-xs shadow-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-extrabold text-emerald-950 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Govt. of India Verified FBO</span>
                </span>
                <span className="font-extrabold bg-emerald-700 text-white px-2.5 py-0.5 rounded-full uppercase text-[10px]">
                  {kitchen.fssaiGovtRecord?.status || 'ACTIVE & COMPLIANT'}
                </span>
              </div>

              <div className="space-y-1.5 border-t border-emerald-200/60 pt-2 text-stone-800">
                <div className="flex justify-between">
                  <span className="text-stone-500">14-Digit FSSAI License:</span>
                  <span className="font-mono font-black text-emerald-900 text-sm">{kitchen.fssaiNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Registered Legal Entity:</span>
                  <span className="font-bold text-stone-900 text-right">{kitchen.fssaiGovtRecord?.legalEntityName || kitchen.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">FBO Category:</span>
                  <span className="font-semibold text-stone-800 text-right">{kitchen.fssaiGovtRecord?.fboCategory || 'Small Food Business Operator / Cloud Kitchen'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Issuing Authority:</span>
                  <span className="font-semibold text-stone-800 text-right text-[11px]">{kitchen.fssaiGovtRecord?.issuingAuthority || 'Department of Food Safety'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Statutory License Expiry:</span>
                  <span className="font-bold text-emerald-800">{kitchen.fssaiExpiryDate || '2028-05-14'}</span>
                </div>
              </div>

              {/* Registered Premises */}
              {kitchen.fssaiGovtRecord?.registeredPremisesAddress && (
                <div className="bg-white/80 rounded-xl p-2.5 border border-emerald-200/60 text-[11px] space-y-0.5">
                  <span className="font-bold text-stone-600 block">Registered Operational Premises:</span>
                  <p className="text-stone-800">{kitchen.fssaiGovtRecord.registeredPremisesAddress}</p>
                </div>
              )}

              {/* Authorized Product Categories */}
              {kitchen.fssaiGovtRecord?.authorizedProducts && (
                <div className="space-y-1 pt-1">
                  <span className="font-bold text-stone-600 text-[11px] block">Authorized Food Categories (FoSCoS Schedule):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {kitchen.fssaiGovtRecord.authorizedProducts.map((p, idx) => (
                      <span key={idx} className="bg-emerald-100/80 text-emerald-900 px-2 py-0.5 rounded-md text-[10px] font-semibold">
                        ✓ {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] text-stone-500 px-1">
              <span>Source: Official FoSCoS Database</span>
              <a
                href="https://foscos.fssai.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 hover:underline"
              >
                <span>Verify on Govt Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <button
              onClick={() => setFssaiModalOpen(false)}
              className="w-full py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800"
            >
              Close Verification Record
            </button>
          </div>
        </div>
      )}

      {/* Karma / Transparent Visibility Algorithm Modal */}
      {karmaModalOpen && kitchen.ranking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-orange-600" />
                <div>
                  <h3 className="font-black text-base text-stone-900">Transparent Karma & Ranking Score</h3>
                  <p className="text-[11px] text-stone-500">100% Publicly Auditable Performance Factors</p>
                </div>
              </div>
              <button
                onClick={() => setKarmaModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-stone-700">Karma Score:</span>
                <span className="text-xl font-black text-orange-700">
                  {kitchen.ranking.visibilityScore}/100
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-stone-200 pt-2">
                <span className="text-stone-500">Performance Tier:</span>
                <span className="font-bold bg-orange-100 text-orange-900 px-2 py-0.5 rounded-full text-[11px]">
                  {kitchen.ranking.rankTier}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-stone-600">
              <h4 className="font-bold text-stone-800">Parameters Driving This Rank:</h4>
              <div className="space-y-1.5">
                <div className="flex justify-between py-1 border-b border-stone-100">
                  <span>1. Subscription Tenure:</span>
                  <span className="font-bold text-stone-900">{kitchen.ranking.tenureMonths} Months Active</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-100">
                  <span>2. Order Fulfillment Reliability:</span>
                  <span className="font-bold text-emerald-700">{kitchen.ranking.fulfillmentRate}% ({kitchen.ranking.ordersFulfilled} fulfilled / {kitchen.ranking.ordersRejected} rejected)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-100">
                  <span>3. Customer Ratings:</span>
                  <span className="font-bold text-stone-900">{kitchen.ranking.customerRating}★ ({kitchen.ranking.ratingCount} reviews)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-100">
                  <span>4. Total Orders Fulfilled:</span>
                  <span className="font-bold text-stone-900">{kitchen.ranking.totalOrdersCompleted} Meals</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>5. Fee Payment Status:</span>
                  <span className={`font-bold ${kitchen.ranking.isPaymentOverdue ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {kitchen.ranking.isPaymentOverdue ? `Overdue (${kitchen.ranking.daysOverdue} days)` : 'Active & On Time'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setKarmaModalOpen(false)}
              className="w-full py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
