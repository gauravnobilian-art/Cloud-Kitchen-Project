'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  QrCode,
  ArrowRight,
  CheckCircle2,
  UtensilsCrossed,
  Sparkles
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const router = useRouter();
  const { cart, kitchenId, kitchenName, updateQuantity, removeFromCart, clearCart, subtotal } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash on Delivery'>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-20 h-20 bg-orange-100 text-brand-600 rounded-3xl mx-auto flex items-center justify-center">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Your Cart is Empty</h2>
        <p className="text-slate-500 text-sm">
          Looks like you haven&apos;t added any delicious dishes from our cloud kitchens yet.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold shadow-md transition-all"
        >
          <span>Explore Kitchens</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const deliveryFee = 0; // 100% Free delivery
  const platformFee = 0; // Zero commission / zero fees
  const grandTotal = subtotal + deliveryFee + platformFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setErrorMsg('Please enter your Name, Phone Number, and Delivery Address.');
      return;
    }

    if (!kitchenId) {
      setErrorMsg('Invalid kitchen reference. Please re-add items.');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        kitchenId,
        paymentMethod,
        items: cart.map(i => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          isVeg: i.isVeg,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (data.success && data.data) {
        clearCart();
        router.push(`/orders/${data.data.id}`);
      } else {
        setErrorMsg(data.error || 'Failed to place order. Please try again.');
        setSubmitting(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setErrorMsg(msg);
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Review & Checkout</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Ordering from <span className="font-bold text-brand-600">{kitchenName}</span>
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Cart
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Delivery Form & Payment */}
        <div className="md:col-span-2 space-y-6">
          {/* Customer Address Form */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b pb-3">
              <MapPin className="w-5 h-5 text-brand-600" />
              <h2 className="font-extrabold text-base text-slate-900">Delivery Address & Details</h2>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number (for order updates) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Complete Address & Landmark *
                </label>
                <textarea
                  rows={3}
                  placeholder="Flat/House No, Building Name, Street, Landmark, Pincode"
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                  required
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Select Payment Option
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setPaymentMethod('UPI')}
                    className={`cursor-pointer p-4 rounded-xl border flex items-center justify-between transition-all ${
                      paymentMethod === 'UPI'
                        ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                        UPI
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Instant UPI Payment</div>
                        <div className="text-[11px] text-slate-500">GPay, PhonePe, Paytm, BHIM</div>
                      </div>
                    </div>
                    {paymentMethod === 'UPI' && (
                      <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />
                    )}
                  </div>

                  <div
                    onClick={() => setPaymentMethod('Cash on Delivery')}
                    className={`cursor-pointer p-4 rounded-xl border flex items-center justify-between transition-all ${
                      paymentMethod === 'Cash on Delivery'
                        ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                        COD
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Pay on Delivery</div>
                        <div className="text-[11px] text-slate-500">Cash / UPI upon delivery</div>
                      </div>
                    </div>
                    {paymentMethod === 'Cash on Delivery' && (
                      <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />
                    )}
                  </div>
                </div>
              </div>

              {/* UPI Simulator notice */}
              {paymentMethod === 'UPI' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800">
                  <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Zero payment gateway markups! Direct payout connected to kitchen UPI ID.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-500 via-brand-600 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-extrabold text-base shadow-xl shadow-brand-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                {submitting ? (
                  <span>Processing Order...</span>
                ) : (
                  <>
                    <span>Place Order · ₹{grandTotal}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Order Items & Pricing Breakdown */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-extrabold text-base text-slate-900 border-b pb-3">
              Order Summary ({cart.length} items)
            </h2>

            {/* Items List */}
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto space-y-2 pr-1">
              {cart.map(item => (
                <div key={item.id} className="pt-2 flex items-center justify-between text-xs">
                  <div className="space-y-0.5 flex-1 pr-2">
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      <span className="font-bold text-slate-800 line-clamp-1">{item.name}</span>
                    </div>
                    <div className="text-slate-400">₹{item.price} each</div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Stepper */}
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 px-1 py-0.5">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 hover:text-brand-600"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-1.5 font-bold text-slate-800">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 hover:text-brand-600"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="font-bold text-slate-900 w-12 text-right">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bill Details */}
            <div className="border-t pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Item Total</span>
                <span className="font-semibold text-slate-900">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Delivery Partner Fee</span>
                <span className="font-bold uppercase tracking-wide">Free (Direct)</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Platform Commission</span>
                <span className="font-bold">₹0 (Zero Cuts)</span>
              </div>
              <div className="border-t pt-2 flex justify-between text-sm font-extrabold text-slate-900">
                <span>To Pay</span>
                <span className="text-brand-600 text-base">₹{grandTotal}</span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-[11px] text-slate-500 space-y-1">
              <div className="flex items-center gap-1 font-bold text-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Direct Payout Guarantee</span>
              </div>
              <p>Your payment goes straight to the cloud kitchen chef, supporting local food creators.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
