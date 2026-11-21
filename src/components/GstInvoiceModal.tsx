'use client';

import React from 'react';
import { Printer, Download, X, ShieldCheck } from 'lucide-react';
import { Order, Kitchen } from '@/types';

interface GstInvoiceModalProps {
  isOpen?: boolean;
  onClose: () => void;
  order: Order;
  kitchen?: Kitchen;
}

export default function GstInvoiceModal({ isOpen = true, onClose, order, kitchen }: GstInvoiceModalProps) {
  if (!isOpen) return null;

  const kitchenName = kitchen?.name || 'The Cloud Kitchen Partner';
  const legalName = kitchen?.fssaiGovtRecord?.legalEntityName || kitchenName;
  const address = kitchen ? `${kitchen.address}, ${kitchen.city} - ${kitchen.pincode}` : 'Registered Cloud Kitchen Partner';
  const fssaiLic = kitchen?.fssaiNumber || '10423001007823';
  const phone = kitchen?.phone || '9811234567';

  const invoiceNumber = `INV-${new Date(order.createdAt).getFullYear()}-${order.id.replace(/\D/g, '').slice(-5) || '10081'}`;
  const invoiceDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  // Calculate 5% GST breakdown (2.5% CGST + 2.5% SGST)
  // Base taxable amount = Item Total / 1.05
  const taxableValue = Math.round((order.itemTotal / 1.05) * 100) / 100;
  const totalGst = Math.round((order.itemTotal - taxableValue) * 100) / 100;
  const cgst = Math.round((totalGst / 2) * 100) / 100;
  const sgst = Math.round((totalGst / 2) * 100) / 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-stone-200 text-stone-900 space-y-6">
        {/* Header Controls (Hidden on print) */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xl">📄</span>
            <div>
              <h3 className="font-black text-sm text-stone-900">Government of India Tax Invoice</h3>
              <p className="text-[11px] text-stone-500">GST Rule 46 Compliant · SAC 996331</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-md transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-stone-400 hover:text-stone-700 font-bold p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE INVOICE PAPER */}
        <div className="border border-stone-300 rounded-2xl p-6 sm:p-8 bg-white space-y-6 text-xs font-sans">
          {/* Top Title Bar */}
          <div className="flex items-start justify-between border-b-2 border-stone-900 pb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                TAX INVOICE / B2B CASH MEMO
              </span>
              <h1 className="text-xl font-black text-stone-900 mt-1">
                {legalName}
              </h1>
              <p className="text-stone-600 text-[11px] max-w-sm mt-0.5">
                {address}
              </p>
              <div className="mt-1 font-mono text-[11px] text-stone-700">
                FSSAI License: <strong>{fssaiLic}</strong> · Phone: +91 {phone}
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="font-mono text-sm font-black text-stone-900">{invoiceNumber}</div>
              <div className="text-stone-500 text-[11px]">Invoice Date: <strong>{invoiceDate}</strong></div>
              <div className="text-stone-500 text-[11px]">SAC Code: <strong>996331</strong> (Restaurant Services)</div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>GST Registered FBO</span>
              </div>
            </div>
          </div>

          {/* Bill To / Consignee */}
          <div className="grid grid-cols-2 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-200 text-stone-700">
            <div>
              <span className="font-bold text-stone-500 text-[10px] uppercase block">Billed To (Customer):</span>
              <div className="font-bold text-stone-900 text-xs mt-0.5">{order.customerName}</div>
              <div className="font-mono text-[11px] text-stone-600">+91 {order.customerPhone}</div>
              <div className="text-[11px] text-stone-600 line-clamp-2 mt-0.5">{order.deliveryAddress}</div>
            </div>

            <div className="text-right">
              <span className="font-bold text-stone-500 text-[10px] uppercase block">Order &amp; Payment Details:</span>
              <div className="font-mono font-bold text-stone-900 text-xs mt-0.5">Order Ref: #{order.id}</div>
              <div className="text-[11px] text-stone-600">Payment Mode: <strong>{order.paymentMethod}</strong></div>
              <div className="text-[11px] text-emerald-700 font-bold">Status: Payment Received ({order.paymentStatus.toUpperCase()})</div>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-stone-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600 border-b border-stone-200">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Description of Food Goods</th>
                  <th className="p-3">SAC</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Rate</th>
                  <th className="p-3 text-right">Taxable Amt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-3 font-mono text-stone-400">{idx + 1}</td>
                    <td className="p-3 font-bold text-stone-900">
                      {item.name}
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <div className="text-[10px] text-stone-500 font-normal">
                          Choice: {item.selectedOptions.join(' · ')}
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-mono text-stone-500">996331</td>
                    <td className="p-3 text-center font-bold">{item.quantity}</td>
                    <td className="p-3 text-right">₹{item.price}</td>
                    <td className="p-3 text-right font-bold">₹{item.price * item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax Calculation & Grand Total Breakdown */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 pt-2">
            <div className="text-[11px] text-stone-500 space-y-1 max-w-xs">
              <div className="font-bold text-stone-700">Statutory Tax Notes:</div>
              <p>
                Composition tax / standard 5% GST without ITC applicable on restaurant &amp; cloud kitchen home food delivery services as per CGST Notification 11/2017.
              </p>
            </div>

            <div className="w-full sm:w-64 space-y-1.5 text-stone-700 bg-stone-50 p-3.5 rounded-xl border border-stone-200">
              <div className="flex justify-between">
                <span>Taxable Food Value:</span>
                <span className="font-mono">₹{taxableValue}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST (2.5%):</span>
                <span className="font-mono">₹{cgst}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (2.5%):</span>
                <span className="font-mono">₹{sgst}</span>
              </div>
              <div className="flex justify-between">
                <span>Packaging &amp; Delivery:</span>
                <span className="font-mono">₹{order.deliveryFee || 0}</span>
              </div>
              <div className="border-t border-stone-300 pt-1.5 flex justify-between font-black text-sm text-stone-900">
                <span>Total Invoice Value:</span>
                <span className="font-mono text-orange-700">₹{order.grandTotal}</span>
              </div>
            </div>
          </div>

          {/* Footer Seal */}
          <div className="border-t border-stone-200 pt-4 flex items-center justify-between text-[11px] text-stone-500">
            <div>
              <span>100% Commission-Free Direct Food Network</span>
              <div className="text-[10px] text-stone-400">Computer Generated Document · No Signature Required</div>
            </div>
            <div className="text-right font-mono font-bold text-stone-800">
              Authorized for {kitchenName}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
