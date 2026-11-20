'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Store,
  UtensilsCrossed,
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Power,
  CreditCard,
  QrCode,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  Bell,
  ArrowRight,
  LogOut
} from 'lucide-react';
import { Kitchen, MenuItem, Order } from '@/types';

export default function KitchenDashboardPage() {
  const router = useRouter();
  const [kitchens, setKitchens] = useState<Kitchen[]>([]);
  const [activeKitchenId, setActiveKitchenId] = useState<string>('');
  const [activeKitchen, setActiveKitchen] = useState<Kitchen | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'subscription' | 'profile'>('orders');

  // Add Item Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('180');
  const [newItemCategory, setNewItemCategory] = useState<MenuItem['category']>('Main Course');
  const [newItemIsVeg, setNewItemIsVeg] = useState(true);
  const [newItemImage, setNewItemImage] = useState('');
  const [newItemPrepTime, setNewItemPrepTime] = useState('20');

  // Subscription renew state
  const [renewing, setRenewing] = useState(false);
  const [renewSuccess, setRenewSuccess] = useState(false);

  // Load kitchens
  const loadKitchens = async () => {
    try {
      const res = await fetch('/api/kitchens');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setKitchens(data.data);
        const savedKitchenId = localStorage.getItem('partner_kitchen_id');
        if (savedKitchenId && data.data.some((k: Kitchen) => k.id === savedKitchenId)) {
          setActiveKitchenId(savedKitchenId);
        } else if (!activeKitchenId) {
          setActiveKitchenId(data.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePartnerLogout = async () => {
    localStorage.removeItem('partner_token');
    localStorage.removeItem('partner_kitchen_id');
    await fetch('/api/auth/partner', { method: 'DELETE' });
    router.push('/partner/login');
  };

  useEffect(() => {
    loadKitchens();
  }, []);

  // Sync active kitchen
  useEffect(() => {
    if (activeKitchenId) {
      const match = kitchens.find(k => k.id === activeKitchenId) || kitchens[0];
      setActiveKitchen(match || null);
    }
  }, [activeKitchenId, kitchens]);

  // Load orders & menu for active kitchen
  const loadKitchenData = async () => {
    if (!activeKitchenId) return;
    try {
      const [ordersRes, menuRes] = await Promise.all([
        fetch(`/api/orders?kitchenId=${activeKitchenId}`).then(r => r.json()),
        fetch(`/api/menu?kitchenId=${activeKitchenId}`).then(r => r.json()),
      ]);

      if (ordersRes.success) setOrders(ordersRes.data);
      if (menuRes.success) setMenuItems(menuRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadKitchenData();
    const interval = setInterval(loadKitchenData, 10000);
    return () => clearInterval(interval);
  }, [activeKitchenId]);

  // Toggle open/close status
  const toggleStoreStatus = async () => {
    if (!activeKitchen) return;
    const newStatus = !activeKitchen.isOpen;
    await fetch(`/api/kitchens/${activeKitchen.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isOpen: newStatus }),
    });
    setActiveKitchen({ ...activeKitchen, isOpen: newStatus });
    loadKitchens();
  };

  // Update order status
  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status }),
    });
    loadKitchenData();
  };

  // Toggle item availability
  const toggleItemAvailability = async (item: MenuItem) => {
    await fetch('/api/menu', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, isAvailable: !item.isAvailable }),
    });
    loadKitchenData();
  };

  // Delete item
  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to remove this dish from the menu?')) return;
    await fetch(`/api/menu?id=${itemId}`, { method: 'DELETE' });
    loadKitchenData();
  };

  // Add Item
  const handleCreateMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) return;

    await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kitchenId: activeKitchenId,
        name: newItemName.trim(),
        description: newItemDesc.trim(),
        price: Number(newItemPrice),
        category: newItemCategory,
        isVeg: newItemIsVeg,
        image: newItemImage.trim() || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80',
        prepTime: Number(newItemPrepTime) || 15,
      }),
    });

    setIsAddModalOpen(false);
    setNewItemName('');
    setNewItemDesc('');
    setNewItemImage('');
    loadKitchenData();
  };

  // Renew Subscription
  const handleRenewSubscription = async () => {
    if (!activeKitchen) return;
    setRenewing(true);
    try {
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kitchenId: activeKitchen.id,
          paymentRef: 'UPI-SIM-' + Date.now(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRenewSuccess(true);
        loadKitchens();
        setTimeout(() => setRenewSuccess(false), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRenewing(false);
    }
  };

  if (!activeKitchen) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <Store className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-800">No Kitchens Configured</h2>
        <p className="text-slate-500 text-sm">
          Please onboard your cloud kitchen first to access the Kitchen Portal.
        </p>
        <Link
          href="/partner/onboard"
          className="inline-block px-5 py-2.5 bg-brand-500 text-white rounded-xl text-sm font-bold shadow"
        >
          Start Cloud Kitchen (14 Days Free)
        </Link>
      </div>
    );
  }

  // Kitchen Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
  const activeOrdersCount = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;
  // Estimated money saved vs 28% aggregator commission
  const commissionSaved = Math.round(totalRevenue * 0.28);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar with Kitchen Selector & Live Status Toggle */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-200 flex items-center justify-center shrink-0">
            <ChefHat className="w-8 h-8 text-brand-600" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              {/* Kitchen Selector Dropdown */}
              <select
                value={activeKitchenId}
                onChange={e => setActiveKitchenId(e.target.value)}
                className="font-black text-xl text-slate-900 bg-transparent border-b-2 border-brand-500 focus:outline-none cursor-pointer pr-4"
              >
                {kitchens.map(k => (
                  <option key={k.id} value={k.id}>
                    {k.name} ({k.city})
                  </option>
                ))}
              </select>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  activeKitchen.fssaiStatus === 'verified'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                FSSAI {activeKitchen.fssaiStatus}
              </span>
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Owner: {activeKitchen.ownerName} · Direct UPI: <span className="font-mono text-emerald-700 font-semibold">{activeKitchen.upiId}</span>
            </p>
          </div>
        </div>

        {/* Live Open/Closed Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleStoreStatus}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm ${
              activeKitchen.isOpen
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
                : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{activeKitchen.isOpen ? 'Kitchen Online (Taking Orders)' : 'Kitchen Offline (Closed)'}</span>
          </button>

          <Link
            href={`/kitchen/${activeKitchen.id}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <span>Customer View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handlePartnerLogout}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors"
            title="Sign out of Partner Dashboard"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Active Orders</span>
            <Bell className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{activeOrdersCount}</div>
          <p className="text-[11px] text-slate-400">In preparation or transit</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">₹{totalRevenue}</div>
          <p className="text-[11px] text-emerald-600 font-medium">100% Direct UPI settled</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Commissions Saved</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">₹{commissionSaved}</div>
          <p className="text-[11px] text-slate-400">vs 28% aggregator cuts</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Subscription</span>
            <CreditCard className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-base font-black text-slate-900 uppercase">
            {activeKitchen.subscriptionStatus}
          </div>
          <p className="text-[11px] text-slate-400">
            Pass: ₹599/mo (Valid till {activeKitchen.subscriptionExpiresAt.split('T')[0]})
          </p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'orders'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>Live Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'menu'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Menu & Stock ({menuItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('subscription')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'subscription'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>₹599 Subscription Pass</span>
        </button>
      </div>

      {/* TAB 1: Live Orders (KDS) */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-lg text-slate-900">Kitchen Display Stream</h2>
              <p className="text-xs text-slate-500">Live incoming customer orders for {activeKitchen.name}</p>
            </div>
            <button
              onClick={loadKitchenData}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
              <UtensilsCrossed className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-700">No Orders in Stream</h3>
              <p className="text-xs text-slate-400">
                Incoming orders from the customer storefront will appear here with live action triggers.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map(order => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-slate-900">
                          #{order.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            order.status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.status === 'preparing'
                              ? 'bg-brand-100 text-brand-800 animate-pulse'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Customer info */}
                    <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl space-y-0.5">
                      <div className="font-bold text-slate-800">{order.customerName} ({order.customerPhone})</div>
                      <div className="text-slate-500 line-clamp-1">{order.deliveryAddress}</div>
                    </div>

                    {/* Items */}
                    <div className="space-y-1.5 pt-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="text-slate-600 font-medium">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions & Status Advancement */}
                  <div className="border-t pt-3 flex items-center justify-between">
                    <div className="text-xs">
                      <span className="text-slate-400">Total: </span>
                      <span className="font-black text-slate-900 text-sm">₹{order.grandTotal}</span>
                      <span className="text-[10px] text-emerald-700 ml-1 font-bold">({order.paymentMethod})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {order.status === 'placed' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'preparing')}
                          className="px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-xs font-bold shadow"
                        >
                          Accept & Start Cooking
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'ready')}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow"
                        >
                          Mark Ready for Pickup
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'out_for_delivery')}
                          className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold shadow"
                        >
                          Hand Over (Out for Delivery)
                        </button>
                      )}
                      {order.status === 'out_for_delivery' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'delivered')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {order.status === 'delivered' && (
                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Order Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Menu & Stock Manager */}
      {activeTab === 'menu' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-lg text-slate-900">Dishes & Menu Inventory</h2>
              <p className="text-xs text-slate-500">
                Manage your dishes, prices, and instant out-of-stock toggles
              </p>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Dish</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-32 w-full rounded-xl overflow-hidden bg-slate-100 mb-3">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold text-slate-800">
                      {item.category}
                    </div>
                    <div
                      className={`absolute top-2 right-2 w-3.5 h-3.5 rounded-full border-2 border-white ${
                        item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">{item.name}</h3>
                    <span className="font-black text-slate-900 text-sm">₹{item.price}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.description}</p>
                </div>

                <div className="border-t pt-3 flex items-center justify-between">
                  {/* Stock Toggle Switch */}
                  <button
                    onClick={() => toggleItemAvailability(item)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      item.isAvailable
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    <span>{item.isAvailable ? 'In Stock' : 'Marked Sold Out'}</span>
                  </button>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Subscription & Plan */}
      {activeTab === 'subscription' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 max-w-2xl mx-auto">
          <div className="border-b pb-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Monthly ₹599 Cloud Kitchen Subscription Pass
            </h2>
            <p className="text-xs text-slate-500">
              Zero commissions forever. Predictable flat fee supporting 1-person software operations.
            </p>
          </div>

          {renewSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Payment received! Your ₹599 pass has been renewed for +30 days. Telegram alert sent.
              </span>
            </div>
          )}

          <div className="bg-gradient-to-br from-amber-500/10 via-brand-50 to-orange-100/40 border border-brand-300 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                  Current Status
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {activeKitchen.subscriptionStatus.toUpperCase()} PASS
                </h3>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black text-brand-600">₹599</span>
                <span className="text-xs text-slate-500">/mo</span>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <div>Valid Until: <span className="font-bold text-slate-900">{activeKitchen.subscriptionExpiresAt.split('T')[0]}</span></div>
              <div>Billing Frequency: Monthly Auto-renewal</div>
              <div>Platform Fees: 0% deduction on all customer orders</div>
            </div>

            <button
              onClick={handleRenewSubscription}
              disabled={renewing}
              className="w-full py-3.5 bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>{renewing ? 'Simulating UPI Payment...' : 'Renew Now (Pay ₹599 via UPI)'}</span>
            </button>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <h4 className="font-bold text-slate-800">What does ₹599/month include?</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Customer Ordering Storefront</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Real-time Kitchen Display Portal</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Direct 0% UPI Bank Settlements</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Autonomous AI Agent Backups</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Dish Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">Add New Dish to Menu</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMenuItem} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Dish Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Paneer Butter Masala"
                  value={newItemName}
                  onChange={e => setNewItemName(e.target.value)}
                  required
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    placeholder="220"
                    value={newItemPrice}
                    onChange={e => setNewItemPrice(e.target.value)}
                    required
                    className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={newItemCategory}
                    onChange={e => setNewItemCategory(e.target.value as MenuItem['category'])}
                    className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  >
                    <option value="Starters">Starters</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Rice & Biryani">Rice & Biryani</option>
                    <option value="Breads">Breads</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Ingredients, preparation style, portion size..."
                  value={newItemDesc}
                  onChange={e => setNewItemDesc(e.target.value)}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prep Time (Mins)</label>
                  <input
                    type="number"
                    placeholder="20"
                    value={newItemPrepTime}
                    onChange={e => setNewItemPrepTime(e.target.value)}
                    className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="modalVeg"
                    checked={newItemIsVeg}
                    onChange={e => setNewItemIsVeg(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <label htmlFor="modalVeg" className="font-bold text-slate-800 cursor-pointer">
                    Vegetarian Dish
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Photo Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newItemImage}
                  onChange={e => setNewItemImage(e.target.value)}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold shadow"
                >
                  Save & Publish Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
