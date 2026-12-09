'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { ArrowLeft, QrCode, Printer, Plus, Trash2, Download } from 'lucide-react';
import AdSlot from '@/components/AdSlot';
import AmazonProductGrid from '@/components/AmazonProductGrid';
import { KITCHEN_GEAR_ITEMS } from '@/lib/monetization';

interface MenuRow {
  id: string;
  name: string;
  price: string;
  isVeg: boolean;
}

export default function QrMenuMakerPage() {
  const [kitchenName, setKitchenName] = useState('Maa Ki Rasoi');
  const [tagline, setTagline] = useState('Fresh Homestyle Thalis & Tiffins · 100% Pure Desi Ghee');
  const [city, setCity] = useState('Chhapra, Bihar');
  const [qrMode, setQrMode] = useState<'whatsapp' | 'upi' | 'url'>('whatsapp');
  const [whatsappNumber, setWhatsappNumber] = useState('9876543210');
  const [upiId, setUpiId] = useState('yourname@okaxis');
  const [customUrl, setCustomUrl] = useState('https://thecloudkitchen.online');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const [items, setItems] = useState<MenuRow[]>([
    { id: '1', name: 'Special Ghar Ki Veg Thali', price: '149', isVeg: true },
    { id: '2', name: '2 Stuffed Aloo Paratha + Curd', price: '99', isVeg: true },
    { id: '3', name: 'Slow-Cooked Handi Dum Biryani', price: '229', isVeg: false },
    { id: '4', name: 'Monthly Lunch Tiffin (26 Meals)', price: '2800', isVeg: true },
  ]);

  const targetPayload = useMemo(() => {
    if (qrMode === 'whatsapp') {
      const digits = whatsappNumber.replace(/\D/g, '').slice(-10);
      const msg = encodeURIComponent(`Hi ${kitchenName}, I would like to see today's menu and place an order.`);
      return `https://wa.me/91${digits || '9876543210'}?text=${msg}`;
    }
    if (qrMode === 'upi') {
      const pn = encodeURIComponent(kitchenName || 'Cloud Kitchen');
      return `upi://pay?pa=${encodeURIComponent(upiId.trim() || 'demo@upi')}&pn=${pn}&cu=INR`;
    }
    return customUrl.trim() || 'https://thecloudkitchen.online';
  }, [qrMode, whatsappNumber, upiId, customUrl, kitchenName]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetPayload, {
      width: 320,
      margin: 2,
      color: { dark: '#1c1917', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [targetPayload]);

  const addRow = () => {
    if (items.length >= 10) return;
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), name: 'New Homestyle Dish', price: '120', isVeg: true },
    ]);
  };

  const updateRow = (id: string, patch: Partial<MenuRow>) => {
    setItems((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const removeRow = (id: string) => {
    setItems((prev) => prev.filter((row) => row.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Hub</span>
        </Link>
        <div className="inline-flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
          <QrCode className="w-3.5 h-3.5" />
          <span>100% Free Client-Side Generator</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          Free Printable QR Menu &amp; Kitchen Standee Maker
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Create a clean menu poster with a scannable WhatsApp order QR or UPI payment QR to slip inside food boxes or display at your pickup counter. Runs 100% in your browser—no login required.
        </p>
      </div>

      <div className="print:hidden">
        <AdSlot variant="banner" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Controls */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200 p-6 space-y-5 shadow-sm print:hidden">
          <h2 className="text-lg font-extrabold text-stone-900">Customize Your Poster</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs font-bold text-stone-700">
              <span>Kitchen / Brand Name</span>
              <input
                type="text"
                value={kitchenName}
                onChange={(e) => setKitchenName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-stone-700">
              <span>City / Locality</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-bold text-stone-700">
            <span>Short Tagline</span>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </label>

          <div className="space-y-2">
            <div className="text-xs font-bold text-stone-700">What Should the QR Code Open?</div>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              {[
                { id: 'whatsapp', label: 'WhatsApp Order' },
                { id: 'upi', label: 'Direct UPI Pay' },
                { id: 'url', label: 'Website / Menu' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setQrMode(m.id as typeof qrMode)}
                  className={`py-2 px-3 rounded-xl border ${
                    qrMode === m.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {qrMode === 'whatsapp' && (
              <input
                type="tel"
                placeholder="10-digit WhatsApp number"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            )}
            {qrMode === 'upi' && (
              <input
                type="text"
                placeholder="UPI ID (e.g. name@okaxis)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            )}
            {qrMode === 'url' && (
              <input
                type="url"
                placeholder="https://..."
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-700">Highlight Menu Items (up to 10)</span>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 hover:text-orange-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Dish
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateRow(item.id, { isVeg: !item.isVeg })}
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 text-[10px] font-black ${
                      item.isVeg
                        ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                        : 'border-rose-600 text-rose-700 bg-rose-50'
                    }`}
                    title="Toggle Veg / Non-Veg"
                  >
                    {item.isVeg ? 'VEG' : 'NV'}
                  </button>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateRow(item.id, { name: e.target.value })}
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={item.price}
                    onChange={(e) => updateRow(item.id, { price: e.target.value })}
                    className="w-20 rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(item.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Printable Standee Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl border-2 border-stone-900 p-7 sm:p-8 shadow-lg space-y-6">
            <div className="text-center border-b border-stone-200 pb-5 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-orange-600">
                {city || 'Local Kitchen'}
              </div>
              <h2 className="text-3xl font-black text-stone-900 tracking-tight">
                {kitchenName || 'Your Kitchen Name'}
              </h2>
              <p className="text-xs text-stone-600 font-medium">{tagline}</p>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm border-b border-dashed border-stone-200 pb-2"
                >
                  <div className="flex items-center gap-2.5 font-semibold text-stone-800">
                    <span
                      className={`w-3 h-3 rounded-xs border flex items-center justify-center ${
                        item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                    </span>
                    <span>{item.name}</span>
                  </div>
                  <span className="font-black text-stone-900">₹{item.price}</span>
                </div>
              ))}
            </div>

            <div className="bg-stone-50 rounded-2xl border border-stone-200 p-5 flex flex-col sm:flex-row items-center gap-5">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Scannable Kitchen QR Code"
                  className="w-32 h-32 rounded-xl border border-stone-200 bg-white p-1.5"
                />
              ) : (
                <div className="w-32 h-32 rounded-xl bg-stone-200 animate-pulse" />
              )}
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="text-xs font-extrabold uppercase tracking-wider text-orange-700">
                  {qrMode === 'whatsapp'
                    ? 'Scan to Order Direct on WhatsApp'
                    : qrMode === 'upi'
                    ? 'Scan to Pay via Any UPI App'
                    : 'Scan to View Our Menu'}
                </div>
                <p className="text-xs text-stone-600">
                  Save our kitchen contact for daily fresh homestyle tiffins and zero aggregator markups.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 py-3 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save Standee PDF</span>
            </button>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`${(kitchenName || 'kitchen').toLowerCase().replace(/\s+/g, '-')}-qr.png`}
                className="py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download QR PNG</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="print:hidden space-y-8">
        <AmazonProductGrid
          title="Display &amp; Packaging Supplies for Your QR Menu"
          subtitle="Acrylic countertop QR stands, thermal printers, and tamper-evident delivery seals on Amazon.in."
          items={KITCHEN_GEAR_ITEMS.filter((i) =>
            ['acrylic-qr-standee', 'thermal-kot-printer', 'tamper-evident-seals'].includes(i.id)
          )}
          columns={3}
          compact
        />
        <AdSlot variant="inline" />
      </div>
    </div>
  );
}
