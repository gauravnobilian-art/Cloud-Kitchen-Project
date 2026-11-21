'use client';

import React, { useState, useEffect } from 'react';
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
  Scale,
  MessageCircle
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const router = useRouter();
  const { cart, kitchenId, kitchenName, updateQuantity, removeFromCart, clearCart, subtotal } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash on Delivery'>('UPI');
  const [legalConsentAccepted, setLegalConsentAccepted] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [kitchenPhone, setKitchenPhone] = useState<string>('');

  // Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const applyCouponCode = (codeToApply?: string) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    if (!code) return;

    if (code === 'WELCOME50') {
      if (subtotal < 199) {
        setCouponMsg({ text: 'WELCOME50 requires minimum order of ₹199', isError: true });
        return;
      }
      setAppliedCoupon({ code: 'WELCOME50', discount: 50 });
      setCouponMsg({ text: '🎉 WELCOME50 applied! Flat ₹50 saved.', isError: false });
    } else if (code === 'DESI20') {
      if (subtotal < 250) {
        setCouponMsg({ text: 'DESI20 requires minimum order of ₹250', isError: true });
        return;
      }
      const disc = Math.round(subtotal * 0.20);
      setAppliedCoupon({ code: 'DESI20', discount: disc });
      setCouponMsg({ text: `🎉 DESI20 applied! 20% (₹${disc}) saved.`, isError: false });
    } else if (code === 'TASTE30') {
      if (subtotal < 150) {
        setCouponMsg({ text: 'TASTE30 requires minimum order of ₹150', isError: true });
        return;
      }
      setAppliedCoupon({ code: 'TASTE30', discount: 30 });
      setCouponMsg({ text: '🎉 TASTE30 applied! Flat ₹30 saved.', isError: false });
    } else {
      setCouponMsg({ text: 'Invalid coupon code. Try WELCOME50 or DESI20', isError: true });
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponMsg(null);
    setCouponInput('');
  };

  useEffect(() => {
    if (kitchenId) {
      fetch(`/api/kitchens/${kitchenId}`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data?.phone) {
            setKitchenPhone(data.data.phone);
          }
        })
        .catch(() => {});
    }
  }, [kitchenId]);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-20 h-20 bg-stone-100 text-stone-600 rounded-3xl mx-auto flex items-center justify-center">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-stone-900">Your Cart is Empty</h2>
        <p className="text-stone-500 text-xs">
          Select freshly cooked dishes from our independent cloud kitchens to proceed.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shadow-md transition-all"
        >
          <span>Explore Kitchens</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const deliveryFee = 0; // Free delivery platform feature
  const platformFee = 0; // 0% commission / zero platform fee
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee + platformFee);

  const handleOrderViaWhatsApp = async () => {
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setErrorMsg('Please enter your full Name, Contact Phone, and complete Delivery Address above.');
      return;
    }

    const itemsText = cart.map(i => {
      const opts = i.selectedOptions && i.selectedOptions.length > 0 ? `\n   ↳ Choices: ${i.selectedOptions.join(', ')}` : '';
      return `• ${i.quantity}x ${i.name} (₹${i.price * i.quantity})${opts}`;
    }).join('\n');

    const couponLine = appliedCoupon ? `\n• Coupon Discount (${appliedCoupon.code}): -₹${appliedCoupon.discount}` : '';

    const msg = `*NEW FOOD ORDER FOR ${kitchenName?.toUpperCase() || 'KITCHEN'}* 🍲\n━━━━━━━━━━━━━━━━━━━━\n*Customer Details:*\n• Name: ${customerName}\n• Phone: +91 ${customerPhone}\n• Address: ${deliveryAddress}\n━━━━━━━━━━━━━━━━━━━━\n*Dishes Ordered:*\n${itemsText}\n━━━━━━━━━━━━━━━━━━━━\n*Subtotal:* ₹${subtotal}${couponLine}\n*Grand Total:* ₹${grandTotal} (${paymentMethod})\n\n_Please confirm this order and share your UPI payment QR code._`;

    // Also register order in the platform DB so it appears on the kitchen's live KDS
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kitchenId,
          kitchenName: kitchenName || 'Cloud Kitchen',
          customerName,
          customerPhone,
          deliveryAddress,
          paymentMethod,
          items: cart.map(i => ({
            menuItemId: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            isVeg: i.isVeg,
            selectedOptions: i.selectedOptions,
          })),
          grandTotal,
        }),
      });
    } catch {
      // Continue
    }

    const targetPhone = (kitchenPhone || '9876543210').replace(/\D/g, '').slice(-10);
    window.open(`https://wa.me/91${targetPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    clearCart();
    router.push('/');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setErrorMsg('Please enter your full Name, Contact Phone, and complete Delivery Address.');
      return;
    }

    if (!legalConsentAccepted) {
      setErrorMsg('You must agree to the Terms of Service and Intermediary Disclaimer to place an order.');
      return;
    }

    if (!kitchenId) {
      setErrorMsg('Invalid kitchen reference. Please re-add dishes.');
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
        legalConsentAccepted: true,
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
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900">Review & Checkout</h1>
          <p className="text-xs text-stone-500">
            Ordering freshly cooked food from <span className="font-bold text-orange-700">{kitchenName}</span>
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
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Delivery Form & Payment */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
              <MapPin className="w-4 h-4 text-orange-600" />
              <h2 className="font-extrabold text-sm uppercase tracking-wider text-stone-900">
                Delivery Details
              </h2>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Your Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Phone Number (for delivery coordination) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Complete Delivery Address & Landmark *
                </label>
                <textarea
                  rows={2}
                  placeholder="Flat/Unit, Floor, Building Name, Street, Landmark"
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                  required
                  className="w-full p-3 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-stone-700 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setPaymentMethod('UPI')}
                    className={`cursor-pointer p-4 rounded-2xl border flex items-center justify-between transition-all ${
                      paymentMethod === 'UPI'
                        ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                        UPI
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900">Direct UPI Settlement</div>
                        <div className="text-[11px] text-stone-500">GPay, PhonePe, Paytm, BHIM</div>
                      </div>
                    </div>
                    {paymentMethod === 'UPI' && (
                      <CheckCircle2 className="w-5 h-5 text-orange-600 shrink-0" />
                    )}
                  </div>

                  <div
                    onClick={() => setPaymentMethod('Cash on Delivery')}
                    className={`cursor-pointer p-4 rounded-2xl border flex items-center justify-between transition-all ${
                      paymentMethod === 'Cash on Delivery'
                        ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center font-bold text-xs">
                        COD
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900">Pay on Handover</div>
                        <div className="text-[11px] text-stone-500">Cash / UPI upon delivery</div>
                      </div>
                    </div>
                    {paymentMethod === 'Cash on Delivery' && (
                      <CheckCircle2 className="w-5 h-5 text-orange-600 shrink-0" />
                    )}
                  </div>
                </div>
              </div>

              {/* Mandatory Statutory Safe Harbor & Consent Checkbox */}
              <div className="pt-2 bg-stone-50 p-4 rounded-2xl border border-stone-200/90 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={legalConsentAccepted}
                    onChange={e => setLegalConsentAccepted(e.target.checked)}
                    className="w-4 h-4 mt-0.5 text-orange-600 rounded cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] text-stone-600 leading-relaxed">
                    I agree to the{' '}
                    <Link href="/terms" target="_blank" className="font-bold text-orange-700 underline">
                      Terms of Service
                    </Link>
                    ,{' '}
                    <Link href="/privacy" target="_blank" className="font-bold text-orange-700 underline">
                      Privacy Policy
                    </Link>{' '}
                    and acknowledge that <strong>The Cloud Kitchen</strong> operates solely as a technology intermediary (under Section 79 of IT Act, 2000). The independent FSSAI-registered kitchen partner ({kitchenName}) holds exclusive legal liability for food preparation, hygiene, quality, packaging, and safety.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-extrabold text-sm shadow-xl transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                {submitting ? (
                  <span>Dispatching Order to Kitchen...</span>
                ) : (
                  <>
                    <span>Confirm & Place Order · ₹{grandTotal}</span>
                    <ArrowRight className="w-4 h-4 text-orange-400" />
                  </>
                )}
              </button>

              <div className="relative flex py-1 items-center">
                <div className="grow border-t border-stone-200"></div>
                <span className="shrink mx-3 text-[10px] font-extrabold text-stone-400 uppercase tracking-wider">
                  OR INSTANT DIRECT
                </span>
                <div className="grow border-t border-stone-200"></div>
              </div>

              <button
                type="button"
                onClick={handleOrderViaWhatsApp}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Order Directly on WhatsApp (0% Commission)</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Order Items & Pricing Breakdown */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
            <h2 className="font-extrabold text-sm uppercase tracking-wider text-stone-900 border-b border-stone-100 pb-3">
              Order Breakdown ({cart.length} dishes)
            </h2>

            {/* Items List */}
            <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto space-y-2 pr-1">
              {cart.map(item => (
                <div key={item.id} className="pt-2 flex items-center justify-between text-xs">
                  <div className="space-y-0.5 flex-1 pr-2">
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      <span className="font-bold text-stone-800 line-clamp-1">{item.name}</span>
                    </div>
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="text-[10px] text-amber-800 font-semibold bg-amber-50 rounded px-1.5 py-0.5 mt-0.5 border border-amber-200/60 inline-block">
                        {item.selectedOptions.join(' · ')}
                      </div>
                    )}
                    <div className="text-stone-400">₹{item.price} each</div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Stepper */}
                    <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50 px-1 py-0.5">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 hover:text-orange-600"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-1.5 font-bold text-stone-800">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 hover:text-orange-600"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="font-bold text-stone-900 w-12 text-right">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Promo Code Box */}
            <div className="border-t border-stone-100 pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-stone-700">
                <span>Apply Coupon Code</span>
                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-rose-600 hover:text-rose-700 text-[11px] font-bold"
                  >
                    Remove
                  </button>
                )}
              </div>

              {appliedCoupon ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-300">
                      {appliedCoupon.code}
                    </span>
                    <span className="text-emerald-700 font-bold">Applied: -₹{appliedCoupon.discount}</span>
                  </div>
                  <span className="text-emerald-600 font-bold text-xs">✓ Active</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="e.g. WELCOME50"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-1.5 text-xs font-mono uppercase border border-stone-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => applyCouponCode()}
                      className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl"
                    >
                      Apply
                    </button>
                  </div>

                  {couponMsg && (
                    <p className={`text-[11px] font-medium ${couponMsg.isError ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {couponMsg.text}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-[10px] text-stone-500 pt-0.5">
                    <span>Try:</span>
                    <button
                      type="button"
                      onClick={() => applyCouponCode('WELCOME50')}
                      className="text-orange-700 font-bold bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 hover:bg-orange-100"
                    >
                      WELCOME50 (₹50 OFF)
                    </button>
                    <button
                      type="button"
                      onClick={() => applyCouponCode('DESI20')}
                      className="text-orange-700 font-bold bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 hover:bg-orange-100"
                    >
                      DESI20 (20% OFF)
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bill Details */}
            <div className="border-t border-stone-100 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Food Item Total</span>
                <span className="font-bold text-stone-900">₹{subtotal}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span>-₹{appliedCoupon.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Direct Kitchen Delivery</span>
                <span className="uppercase">₹0 (Included)</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Platform Commission</span>
                <span>₹0 (0% Markups)</span>
              </div>
              <div className="border-t border-stone-100 pt-2 flex justify-between text-sm font-black text-stone-900">
                <span>Grand Total</span>
                <span className="text-orange-700 text-base">₹{grandTotal}</span>
              </div>
            </div>

            <div className="bg-stone-50 rounded-xl p-3 text-[11px] text-stone-500 space-y-1">
              <div className="flex items-center gap-1 font-bold text-stone-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Payout Directly to Kitchen</span>
              </div>
              <p>Your payment directly funds home chefs and local culinary entrepreneurs.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
