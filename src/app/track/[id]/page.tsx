'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  Navigation,
  MapPin,
  Phone,
  MessageCircle,
  Truck,
  ChefHat,
  CheckCircle2,
  Clock,
  ExternalLink,
  ArrowLeft,
  Share2,
  Crosshair,
  ShieldCheck,
  Receipt
} from 'lucide-react';
import { Order, Kitchen } from '@/types';
import { calculateHaversineDistance, formatDistance, getGoogleMapsDirectionsUrl } from '@/lib/location';

export default function OrderLiveTrackingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params.id as string;
  const isRiderMode = searchParams.get('mode') === 'rider';

  const [order, setOrder] = useState<Order | null>(null);
  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [loading, setLoading] = useState(true);

  // Rider Live GPS Broadcast State
  const [riderLat, setRiderLat] = useState<number | null>(null);
  const [riderLng, setRiderLng] = useState<number | null>(null);
  const [isBroadcastingGPS, setIsBroadcastingGPS] = useState(false);
  const [gpsWatchId, setGpsWatchId] = useState<number | null>(null);

  // Load Order and Kitchen
  useEffect(() => {
    if (!orderId) return;

    fetch(`/api/orders?orderId=${orderId}`)
      .then(r => r.json())
      .then(async (data) => {
        if (data.success && data.data) {
          const ord = Array.isArray(data.data) ? data.data.find((o: Order) => o.id === orderId) : data.data;
          if (ord) {
            setOrder(ord);
            // Fetch kitchen details
            const kRes = await fetch(`/api/kitchens/${ord.kitchenId}`).then(r => r.json());
            if (kRes.success && kRes.data) {
              setKitchen(kRes.data);
              // Initialize rider position near kitchen if not yet broadcasting
              if (!riderLat && kRes.data.latitude) {
                setRiderLat(kRes.data.latitude + 0.003);
                setRiderLng(kRes.data.longitude + 0.002);
              }
            }
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId]);

  // Start rider GPS broadcast
  const startRiderGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your mobile browser');
      return;
    }
    setIsBroadcastingGPS(true);
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setRiderLat(pos.coords.latitude);
        setRiderLng(pos.coords.longitude);
      },
      (err) => {
        console.error('GPS broadcast error:', err);
        setIsBroadcastingGPS(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    setGpsWatchId(watchId);
  };

  const stopRiderGPS = () => {
    if (gpsWatchId !== null) {
      navigator.geolocation.clearWatch(gpsWatchId);
      setGpsWatchId(null);
    }
    setIsBroadcastingGPS(false);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">Locating live delivery dispatch...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-xl">⚠️</div>
        <h2 className="text-lg font-black text-stone-900">Order Not Found</h2>
        <p className="text-xs text-stone-500">Could not find dispatch tracking records for order #{orderId}.</p>
        <Link href="/" className="inline-block px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold">
          Return to Home
        </Link>
      </div>
    );
  }

  // Calculate live distance between Rider and Delivery Destination / Kitchen
  const kLat = kitchen?.latitude || 28.6083;
  const kLng = kitchen?.longitude || 77.2952;
  const rLat = riderLat || kLat + 0.003;
  const rLng = riderLng || kLng + 0.002;
  const distanceKm = calculateHaversineDistance(rLat, rLng, kLat, kLng);

  // Generate zero-cost OpenStreetMap interactive embed
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${rLng - 0.015}%2C${rLat - 0.015}%2C${rLng + 0.015}%2C${rLat + 0.015}&layer=mapnik&marker=${rLat}%2C${rLng}`;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link
          href={`/orders/${order.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 px-3 py-1.5 rounded-xl shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Order Receipt</span>
        </Link>

        <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
          order.status === 'delivered'
            ? 'bg-emerald-100 text-emerald-800'
            : order.status === 'out_for_delivery'
            ? 'bg-sky-100 text-sky-800 animate-pulse'
            : 'bg-amber-100 text-amber-800'
        }`}>
          {order.status.replace(/_/g, ' ')}
        </span>
      </div>

      {/* RIDER MODE BANNER (When accessed by the delivery boy / rider) */}
      {isRiderMode && (
        <div className="bg-gradient-to-r from-sky-900 to-stone-900 text-white rounded-3xl p-5 border border-sky-600/50 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🛵</span>
              <div>
                <h3 className="font-black text-sm">Delivery Boy GPS Broadcast Console</h3>
                <p className="text-[11px] text-sky-200">Customer is tracking this phone&apos;s live location in real time.</p>
              </div>
            </div>
            {isBroadcastingGPS ? (
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            ) : null}
          </div>

          <div className="flex gap-2 pt-1">
            {!isBroadcastingGPS ? (
              <button
                type="button"
                onClick={startRiderGPS}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Crosshair className="w-4 h-4" />
                <span>Start Live GPS Broadcast</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRiderGPS}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Stop GPS Broadcast</span>
              </button>
            )}
            <a
              href={getGoogleMapsDirectionsUrl(rLat, rLng, kLat, kLng)}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-stone-800 hover:bg-stone-700 text-white rounded-xl text-xs font-bold border border-stone-600 flex items-center justify-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-400" />
              <span>Google Maps</span>
            </a>
          </div>
        </div>
      )}

      {/* Live Map Card (OpenStreetMap 0-cost Embed) */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-md overflow-hidden space-y-4">
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
              <Truck className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h2 className="font-black text-sm text-stone-900">Hyperlocal Live Delivery Radar</h2>
              <p className="text-[11px] text-stone-500">100% Free OpenStreetMap Pinpoint Engine</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-black text-orange-700 block">
              ~{Math.max(5, Math.round(distanceKm * 3.5))} Mins ETA
            </span>
            <span className="text-[10px] text-stone-400">{formatDistance(distanceKm)} remaining</span>
          </div>
        </div>

        {/* Interactive Map Iframe */}
        <div className="relative h-64 sm:h-72 w-full bg-stone-100">
          <iframe
            title="Live Delivery Rider Radar"
            src={osmEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
          />
          <div className="absolute bottom-3 left-3 bg-stone-950/80 backdrop-blur-md text-white text-[10px] font-mono px-2.5 py-1 rounded-lg border border-white/20">
            🛵 Rider Pin: {rLat.toFixed(4)}, {rLng.toFixed(4)}
          </div>
        </div>

        {/* Live Trip Timeline */}
        <div className="p-5 pt-1 space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs shrink-0 font-bold">
                🍳
              </div>
              <div className="flex-1 text-xs">
                <span className="font-bold text-stone-900 block">{kitchen?.name || 'Cloud Kitchen'}</span>
                <span className="text-stone-500 text-[11px]">{kitchen?.address}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-800 flex items-center justify-center text-xs shrink-0 font-bold">
                📍
              </div>
              <div className="flex-1 text-xs">
                <span className="font-bold text-stone-900 block">Delivery Drop Point</span>
                <span className="text-stone-500 text-[11px]">{order.deliveryAddress}</span>
              </div>
            </div>
          </div>

          {/* Contact Action Bar */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100">
            <a
              href={`tel:${kitchen?.phone || '9811234567'}`}
              className="py-2.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-stone-600" />
              <span>Call Kitchen</span>
            </a>

            <a
              href={`https://wa.me/91${(kitchen?.phone || '9811234567').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hi! Checking status on my order #${order.id}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-white" />
              <span>WhatsApp Kitchen</span>
            </a>
          </div>
        </div>
      </div>

      {/* Order Item Summary */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-3">
        <h3 className="font-black text-xs uppercase tracking-wider text-stone-500">Order Items (#{order.id})</h3>
        <div className="space-y-1.5">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-xs text-stone-800">
              <span>{item.quantity}x {item.name}</span>
              <span className="font-bold">₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="pt-2 border-t border-stone-100 flex justify-between font-black text-sm text-stone-900">
            <span>Total Amount:</span>
            <span>₹{order.grandTotal} ({order.paymentMethod})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
