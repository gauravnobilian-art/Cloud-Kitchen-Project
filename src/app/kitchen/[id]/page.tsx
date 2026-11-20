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
  AlertTriangle
} from 'lucide-react';
import { Kitchen, MenuItem } from '@/types';
import { useCart } from '@/context/CartContext';

export default function KitchenStorefrontPage() {
  const params = useParams();
  const kitchenId = params.id as string;

  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [fssaiModalOpen, setFssaiModalOpen] = useState(false);

  const { cart, addToCart, updateQuantity, totalCount, subtotal } = useCart();

  useEffect(() => {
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
        <div className="h-64 bg-slate-200 rounded-3xl animate-pulse" />
        <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 4].map(n => (
            <div key={n} className="h-36 bg-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-800">Kitchen Not Found</h2>
        <p className="text-slate-500 text-sm">
          The requested cloud kitchen may be closed or unlisted.
        </p>
        <Link
          href="/"
          className="inline-block px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold"
        >
          Explore Other Kitchens
        </Link>
      </div>
    );
  }

  // Categories present in this kitchen's menu
  const availableCategories = ['All', ...Array.from(new Set(menuItems.map(m => m.category)))];

  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter(m => m.category === selectedCategory);

  const getItemQuantity = (itemId: string) => {
    const item = cart.find(i => i.id === itemId);
    return item ? item.quantity : 0;
  };

  return (
    <div className="pb-28">
      {/* Kitchen Hero Banner */}
      <div className="relative h-64 sm:h-80 w-full bg-slate-900 overflow-hidden">
        <img
          src={kitchen.bannerImage}
          alt={kitchen.name}
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        <div className="absolute bottom-6 left-0 right-0 max-w-5xl mx-auto px-4 sm:px-6 text-white space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFssaiModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/90 hover:bg-emerald-600 text-white text-xs font-bold backdrop-blur-md shadow-md transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>FSSAI Lic: {kitchen.fssaiNumber}</span>
              <Info className="w-3 h-3 text-emerald-200" />
            </button>

            {kitchen.vegOnly && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider">
                100% Pure Veg
              </span>
            )}

            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>{kitchen.preparationTimeMinutes} Mins Prep Time</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{kitchen.name}</h1>
          <p className="text-orange-200 text-sm sm:text-base font-medium">{kitchen.tagline}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
            <div className="flex items-center gap-1 text-white font-bold bg-emerald-700/80 px-2 py-0.5 rounded-md">
              <Star className="w-3.5 h-3.5 fill-white" />
              <span>{kitchen.rating}</span>
              <span className="text-slate-300 font-normal">({kitchen.ratingCount} reviews)</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span>{kitchen.address}, {kitchen.city} - {kitchen.pincode}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-sky-400" />
              <span>{kitchen.phone}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Category Pills Bar */}
        <div className="sticky top-16 z-30 bg-slate-50/95 backdrop-blur-md py-3 -mx-4 px-4 border-b border-slate-200">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {availableCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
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
            <h2 className="text-lg font-bold text-slate-900">
              {selectedCategory === 'All' ? 'Full Kitchen Menu' : selectedCategory} ({filteredItems.length})
            </h2>
            <span className="text-xs text-slate-500">Freshly cooked to order</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map(item => {
              const qty = getItemQuantity(item.id);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-slate-300 shadow-sm transition-all flex justify-between gap-4"
                >
                  {/* Left: Dish Information */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      {/* Veg / Non-Veg Indicator */}
                      <div
                        className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center p-0.5 ${
                          item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                        }`}
                        title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                          }`}
                        />
                      </div>
                      <span className="text-xs text-slate-500 font-medium">{item.category}</span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug">{item.name}</h3>
                    <div className="text-base font-extrabold text-slate-900">₹{item.price}</div>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
                  </div>

                  {/* Right: Dish Image & Add Button */}
                  <div className="relative w-32 h-32 shrink-0 flex flex-col items-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-24 object-cover rounded-xl border border-slate-100"
                    />

                    {/* Add / Stepper Button */}
                    <div className="absolute -bottom-2 w-24">
                      {qty === 0 ? (
                        <button
                          onClick={() => addToCart(item, kitchen.name)}
                          disabled={!item.isAvailable}
                          className={`w-full py-1.5 rounded-lg text-xs font-black shadow-md border uppercase transition-all ${
                            item.isAvailable
                              ? 'bg-white hover:bg-brand-50 text-emerald-700 border-emerald-300 hover:border-emerald-500'
                              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          }`}
                        >
                          {item.isAvailable ? 'ADD +' : 'Sold Out'}
                        </button>
                      ) : (
                        <div className="w-full py-1 bg-slate-900 text-white rounded-lg text-xs font-bold shadow-md flex items-center justify-between px-2">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:text-brand-400"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span>{qty}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:text-brand-400"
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

      {/* Floating Checkout Bar if cart has items */}
      {totalCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-xl mx-auto">
          <Link
            href="/cart"
            className="w-full bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-slate-700 hover:scale-[1.02] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center font-bold text-white shadow-md">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold flex items-center gap-2">
                  <span>{totalCount} {totalCount === 1 ? 'item' : 'items'} in Cart</span>
                  <span className="text-brand-300">· ₹{subtotal}</span>
                </div>
                <p className="text-xs text-slate-400">From {kitchen.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-white/10 px-3 py-1.5 rounded-xl">
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      )}

      {/* FSSAI Verification Details Modal */}
      {fssaiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
                <h3 className="font-extrabold text-lg text-slate-900">FSSAI Compliance Profile</h3>
              </div>
              <button
                onClick={() => setFssaiModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-800 font-semibold">Verification Status:</span>
                <span className="text-xs font-extrabold bg-emerald-600 text-white px-2 py-0.5 rounded-full uppercase">
                  {kitchen.fssaiStatus}
                </span>
              </div>
              <div className="text-sm font-mono font-bold text-slate-800">
                Lic. No: {kitchen.fssaiNumber}
              </div>
              <p className="text-xs text-emerald-700 leading-relaxed">
                {kitchen.fssaiVerificationNotes || 'Audited and verified compliant under Food Safety and Standards Authority of India (FSSAI) guidelines.'}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Kitchen Legal Entity:</span>
                <span className="font-semibold text-slate-800">{kitchen.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Head Chef / Owner:</span>
                <span className="font-semibold text-slate-800">{kitchen.ownerName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Registered City:</span>
                <span className="font-semibold text-slate-800">{kitchen.city} ({kitchen.pincode})</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Direct UPI Payouts:</span>
                <span className="font-semibold text-emerald-600">Active ({kitchen.upiId})</span>
              </div>
            </div>

            <button
              onClick={() => setFssaiModalOpen(false)}
              className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
