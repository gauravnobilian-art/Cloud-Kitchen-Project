'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  UtensilsCrossed,
  Truck,
  ChefHat,
  PackageCheck,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  Share2,
  Copy,
  Check
} from 'lucide-react';
import { Order, OrderStatus, Kitchen } from '@/types';
import GstInvoiceModal from '@/components/GstInvoiceModal';

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [gstModalOpen, setGstModalOpen] = useState(false);

  const fetchOrder = () => {
    fetch('/api/orders')
      .then(res => res.json())
      .then(async (data) => {
        if (data.success && data.data) {
          const matched = data.data.find((o: Order) => o.id === orderId);
          setOrder(matched || null);
          if (matched) {
            const kRes = await fetch(`/api/kitchens/${matched.kitchenId}`).then(r => r.json());
            if (kRes.success && kRes.data) setKitchen(kRes.data);
          }
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 8000);
    return () => clearInterval(interval);
  }, [orderId]);

  const advanceStatus = async () => {
    if (!order) return;
    const stages: OrderStatus[] = ['placed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
    const currentIdx = stages.indexOf(order.status);
    if (currentIdx < stages.length - 1) {
      const nextStatus = stages[currentIdx + 1];
      setUpdating(true);
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, status: nextStatus }),
      });
      fetchOrder();
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 text-sm">Fetching live order status...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Order #{orderId} Not Found</h2>
        <p className="text-slate-500 text-sm">
          Please check the link or return to the explore section.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const steps = [
    { key: 'placed', label: 'Order Placed', desc: 'Received & routed to kitchen', icon: PackageCheck },
    { key: 'preparing', label: 'Kitchen Preparing', desc: 'Chef is cooking fresh ingredients', icon: ChefHat },
    { key: 'ready', label: 'Order Ready', desc: 'Packed & awaiting delivery partner', icon: UtensilsCrossed },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Partner on the way to your door', icon: Truck },
    { key: 'delivered', label: 'Delivered', desc: 'Enjoy your hot meal!', icon: CheckCircle2 },
  ];

  const getStepStatus = (stepKey: string) => {
    const orderIndex = steps.findIndex(s => s.key === order.status);
    const stepIndex = steps.findIndex(s => s.key === stepKey);

    if (stepIndex < orderIndex) return 'completed';
    if (stepIndex === orderIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-700">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-400 bg-brand-500/20 px-3 py-1 rounded-full border border-brand-500/30">
            Live Order Status
          </span>
          <span className="text-xs text-slate-400 font-mono">#{order.id}</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black">
            {order.status === 'delivered' ? 'Food Delivered!' : 'Cooking in Progress'}
          </h1>
          <p className="text-slate-300 text-sm">
            From <span className="font-bold text-amber-300">{order.kitchenName}</span>
          </p>
        </div>

        <div className="pt-2 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/40 px-3 py-1.5 rounded-xl">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>
              {order.status === 'delivered' ? 'Completed' : `Estimated Arrival: ~${order.estimatedDeliveryMinutes} mins`}
            </span>
          </div>

          <button
            onClick={fetchOrder}
            className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Quick Customer Action Buttons */}
      <div className="flex items-center flex-wrap gap-2.5">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Hi! Tracking our food order #${order.id} from ${order.kitchenName}: https://thecloudkitchen.online/orders/${order.id}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition-all"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Status via WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined') {
              navigator.clipboard.writeText(window.location.href);
              setCopiedLink(true);
              setTimeout(() => setCopiedLink(false), 2000);
            }
          }}
          className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
        </button>
      </div>

      {/* Progress Timeline */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-slate-900">Delivery Progression</h2>
          {order.status !== 'delivered' && (
            <button
              onClick={advanceStatus}
              disabled={updating}
              className="text-xs text-brand-600 hover:text-brand-700 font-bold bg-brand-50 hover:bg-brand-100 px-3 py-1 rounded-lg border border-brand-200 transition-colors"
            >
              {updating ? 'Updating...' : '⚡ Test Next Step'}
            </button>
          )}
        </div>

        <div className="space-y-6 relative before:absolute before:inset-0 before:left-4 before:w-0.5 before:bg-slate-200">
          {steps.map((step, idx) => {
            const status = getStepStatus(step.key);
            const Icon = step.icon;

            return (
              <div key={idx} className="relative flex items-start gap-4">
                <div
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                    status === 'completed'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : status === 'current'
                      ? 'bg-brand-500 border-brand-500 text-white animate-pulse'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="space-y-0.5 pt-0.5">
                  <h3
                    className={`text-sm font-bold ${
                      status === 'current'
                        ? 'text-brand-600'
                        : status === 'completed'
                        ? 'text-slate-900'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </h3>
                  <p className="text-xs text-slate-500">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary & Delivery Address */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-extrabold text-base text-slate-900 border-b pb-3">Items Ordered</h2>

        <div className="divide-y divide-slate-100 space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="pt-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">{item.quantity}x</span>
                <span className="font-medium text-slate-900">{item.name}</span>
              </div>
              <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-3 flex items-center justify-between text-sm font-black text-slate-900">
          <span>Total Paid ({order.paymentMethod})</span>
          <span className="text-brand-600">₹{order.grandTotal}</span>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-600 space-y-2 mt-4">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <MapPin className="w-4 h-4 text-rose-500" />
            <span>Delivering To:</span>
          </div>
          <p className="pl-6 font-medium text-slate-700">{order.customerName} ({order.customerPhone})</p>
          <p className="pl-6 text-slate-500">{order.deliveryAddress}</p>
        </div>

        {/* Live Rider Radar & GST Tax Invoice Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <Link
            href={`/track/${order.id}`}
            className="py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all"
          >
            <Truck className="w-4 h-4" />
            <span>Live Rider GPS Radar</span>
          </Link>

          {kitchen && (
            <button
              type="button"
              onClick={() => setGstModalOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold border border-stone-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>📄 B2B GST Tax Invoice</span>
            </button>
          )}
        </div>
      </div>

      {/* Help & Telegram Notification Link */}
      <div className="text-center space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          <span>Order More From Other Kitchens</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <p className="text-[11px] text-slate-400">
          Order updates are sent directly to the cloud kitchen partner and platform admin.
        </p>
      </div>

      {kitchen && (
        <GstInvoiceModal
          isOpen={gstModalOpen}
          onClose={() => setGstModalOpen(false)}
          order={order}
          kitchen={kitchen}
        />
      )}
    </div>
  );
}
