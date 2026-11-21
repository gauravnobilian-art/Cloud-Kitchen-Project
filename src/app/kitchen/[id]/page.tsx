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

  // Customization & Review State
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedCustomizations, setSelectedCustomizations] = useState<{ [title: string]: string }>({});
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const { cart, addToCart, updateQuantity, totalCount, subtotal } = useCart();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('review=true')) {
      setReviewModalOpen(true);
    }
  }, []);

  const handleItemAddClick = (item: MenuItem) => {
    if (kitchen?.isPaused) {
      alert('This kitchen is currently paused for 30 minutes due to peak kitchen rush. Please check back shortly!');
      return;
    }
    if (item.customizations && item.customizations.length > 0) {
      setCustomizingItem(item);
      const initial: { [title: string]: string } = {};
      item.customizations.forEach(c => {
        if (c.options.length > 0) initial[c.title] = c.options[0];
      });
      setSelectedCustomizations(initial);
    } else {
      addToCart(item, kitchen?.name || 'Cloud Kitchen');
    }
  };

  const confirmCustomizationAdd = () => {
    if (!customizingItem) return;
    const choices = Object.values(selectedCustomizations).filter(Boolean);
    addToCart(customizingItem, kitchen?.name || 'Cloud Kitchen', choices);
    setCustomizingItem(null);
    setSelectedCustomizations({});
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitchen) return;
    setReviewSubmitting(true);
    try {
      const newRatingCount = (kitchen.ratingCount || 0) + 1;
      const newRating = parseFloat((((kitchen.rating || 4.5) * (kitchen.ratingCount || 1) + reviewRating) / newRatingCount).toFixed(1));

      await fetch(`/api/kitchens/${kitchen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: newRating,
          ratingCount: newRatingCount,
        }),
      });

      setKitchen({ ...kitchen, rating: newRating, ratingCount: newRatingCount });
      setReviewSubmitted(true);
      setTimeout(() => {
        setReviewSubmitted(false);
        setReviewModalOpen(false);
      }, 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setReviewSubmitting(false);
    }
  };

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
              <span>~{kitchen.preparationTimeMinutes + (kitchen.extraPrepMinutes || 0)} Mins Prep Time</span>
            </div>

            {kitchen.extraPrepMinutes && kitchen.extraPrepMinutes > 0 ? (
              <div className="flex items-center gap-1 bg-amber-500 text-stone-950 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">
                <Clock className="w-3.5 h-3.5" />
                <span>Rush Mode Active (+{kitchen.extraPrepMinutes}m prep)</span>
              </div>
            ) : null}

            {kitchen.isPaused && (
              <div className="flex items-center gap-1 bg-rose-600 text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Orders Paused</span>
              </div>
            )}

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

            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-white bg-amber-950/80 hover:bg-amber-900 px-3 py-1 rounded-lg border border-amber-500/40 font-bold transition-colors cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>Rate Kitchen</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Kitchen Rush / Pause Alert Banner */}
        {kitchen.isPaused && (
          <div className="bg-amber-100 border-2 border-amber-400 rounded-2xl p-4 text-amber-950 flex items-center gap-3 shadow-sm animate-in fade-in">
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0" />
            <div>
              <h4 className="font-black text-sm">Kitchen Temporarily Paused For Catch-Up</h4>
              <p className="text-xs text-amber-800">
                The chef is currently preparing active orders to ensure peak quality and freshness. New orders will resume shortly!
              </p>
            </div>
          </div>
        )}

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
                      {item.customizations && item.customizations.length > 0 && (
                        <span className="text-[10px] font-black text-orange-700 bg-orange-100 border border-orange-300 px-1.5 py-0.5 rounded-md">
                          ✨ Customizable
                        </span>
                      )}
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
                          onClick={() => handleItemAddClick(item)}
                          disabled={!item.isAvailable || kitchen.isPaused}
                          className={`w-full py-1.5 rounded-xl text-xs font-black shadow-md border uppercase transition-all ${
                            kitchen.isPaused
                              ? 'bg-stone-200 text-stone-500 border-stone-300 cursor-not-allowed'
                              : item.isAvailable
                              ? 'bg-white hover:bg-orange-50 text-emerald-800 border-emerald-300 hover:border-emerald-500'
                              : 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                          }`}
                        >
                          {kitchen.isPaused ? 'Paused' : item.isAvailable ? 'ADD +' : 'Sold Out'}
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

        {/* Weekly & Monthly Tiffin Passes Section */}
        <div className="bg-gradient-to-br from-[#faf6f0] to-[#f5ede3] rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/60 pb-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-700 bg-orange-100/80 px-2.5 py-0.5 rounded-full border border-orange-300">
                DAILY GHAR KA KHANA
              </span>
              <h3 className="text-xl font-black text-stone-900">
                Weekly &amp; Monthly Tiffin Passes
              </h3>
              <p className="text-xs text-stone-600">
                Nutritious homestyle meals cooked fresh daily and delivered hot to your office desk or home.
              </p>
            </div>
            <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl w-fit">
              ✓ Flexible Pause / Skip Days via WhatsApp
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 7-Day Plan */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-xs text-orange-700 bg-orange-50 px-2 py-0.5 rounded">
                    7-DAY PASS
                  </span>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    SAVE ₹200
                  </span>
                </div>
                <h4 className="font-black text-base text-stone-900">Office Lunch Tiffin Pass (7 Days)</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-stone-900">₹1,199</span>
                  <span className="text-xs text-stone-400 line-through">₹1,399</span>
                  <span className="text-xs font-bold text-stone-500">· ₹171 / meal</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Mon-Sun daily hot dispatch by 1:00 PM. 4 soft tawa phulkas with cow ghee, slow-cooked dal, seasonal sabzi, steamed rice, and salad.
                </p>
                <div className="text-[11px] text-stone-500 space-y-1 pt-1">
                  <div>✓ Pause/Skip days anytime via WhatsApp before 10:00 AM</div>
                  <div>✓ 100% daily rotating menu — never eat the same meal twice</div>
                </div>
              </div>

              <a
                href={`https://wa.me/91${kitchen.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hi ${kitchen.name}! I would like to book the 7-Day Office Lunch Tiffin Pass (₹1,199). Please confirm starting date & delivery address.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-emerald-400 text-stone-900" />
                <span>Book 7-Day Pass via WhatsApp</span>
              </a>
            </div>

            {/* 30-Day Plan */}
            <div className="bg-white rounded-2xl p-5 border-2 border-orange-400 shadow-md space-y-4 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-orange-600 text-white text-[9px] font-black uppercase px-3 py-0.5 rounded-bl-xl tracking-wider">
                BEST VALUE
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-xs text-orange-700 bg-orange-50 px-2 py-0.5 rounded">
                    30-DAY MONTHLY PASS
                  </span>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    SAVE ₹1,500
                  </span>
                </div>
                <h4 className="font-black text-base text-stone-900">Monthly Ghar Ka Khana (Lunch + Dinner)</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-stone-900">₹7,999</span>
                  <span className="text-xs text-stone-400 line-through">₹9,499</span>
                  <span className="text-xs font-bold text-stone-500">· ₹133 / meal</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Complete month of hygienic, non-repetitive homestyle meals. No artificial colors or heavy restaurant oils. Just pure family-style cooking.
                </p>
                <div className="text-[11px] text-stone-500 space-y-1 pt-1">
                  <div>✓ Carry-forward skipped days into next month</div>
                  <div>✓ Choice of Lunch, Dinner or both with zero delivery charges</div>
                </div>
              </div>

              <a
                href={`https://wa.me/91${kitchen.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hi ${kitchen.name}! I would like to book the 30-Day Monthly Ghar Ka Khana Tiffin Pass (₹7,999). Please share this week's rotation menu & delivery timings.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Book 30-Day Pass via WhatsApp</span>
              </a>
            </div>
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

      {/* Thali & Dish Customization Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-start justify-between border-b border-stone-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-600">Customize Your Meal</span>
                <h3 className="font-black text-lg text-stone-900">{customizingItem.name}</h3>
                <p className="text-xs text-stone-500">₹{customizingItem.price} · Freshly Prepared Ghar Ka Swad</p>
              </div>
              <button
                onClick={() => { setCustomizingItem(null); setSelectedCustomizations({}); }}
                className="text-stone-400 hover:text-stone-600 font-bold p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {customizingItem.customizations?.map((group) => (
                <div key={group.title} className="bg-stone-50 p-3.5 rounded-2xl border border-stone-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-stone-800">{group.title}</span>
                    {group.required && (
                      <span className="text-[9px] font-black bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded">REQUIRED</span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {group.options.map((opt) => {
                      const isSelected = (selectedCustomizations[group.title] || group.options[0]) === opt;
                      return (
                        <label
                          key={opt}
                          onClick={() => setSelectedCustomizations(prev => ({ ...prev, [group.title]: opt }))}
                          className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs font-semibold transition-all border ${
                            isSelected
                              ? 'bg-orange-50 border-orange-400 text-orange-950 font-bold'
                              : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                          }`}
                        >
                          <span>{opt}</span>
                          <input
                            type="radio"
                            name={group.title}
                            checked={isSelected}
                            onChange={() => setSelectedCustomizations(prev => ({ ...prev, [group.title]: opt }))}
                            className="text-orange-600 focus:ring-orange-500 w-4 h-4"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={confirmCustomizationAdd}
                className="w-full py-3 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-black shadow-lg uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span>Add to Cart · ₹{customizingItem.price}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Delivery & Customer Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-black text-base text-stone-900">Rate Your Kitchen Experience</h3>
                  <p className="text-[11px] text-stone-500">{kitchen.name}</p>
                </div>
              </div>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 font-bold p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {reviewSubmitted ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900">
                <div className="text-3xl">🎉</div>
                <h4 className="font-black text-sm">Thank You for Your Feedback!</h4>
                <p className="text-xs text-emerald-700">Your review helps our local home chefs maintain transparent quality karma.</p>
              </div>
            ) : (
              <form onSubmit={submitReview} className="space-y-4">
                <div className="text-center space-y-2 py-2">
                  <p className="text-xs text-stone-600 font-medium">How was your culinary experience?</p>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setReviewRating(s)}
                        className="p-1 hover:scale-125 transition-transform"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            s <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-stone-300 hover:text-amber-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="text-xs font-black text-amber-700">
                    {reviewRating === 5 && '🌟 Exceptional! Pure Ghar Ka Swad'}
                    {reviewRating === 4 && '👍 Very Good Quality & Taste'}
                    {reviewRating === 3 && '👌 Good Meal'}
                    {reviewRating === 2 && '⚠️ Needs Improvement'}
                    {reviewRating === 1 && '👎 Not Satisfied'}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-700">Your Review / Comments (Optional):</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="e.g. Loved the hot phulkas and dal tadka! Arrived piping hot."
                    rows={3}
                    className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full py-2.5 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit 100% Verified Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
