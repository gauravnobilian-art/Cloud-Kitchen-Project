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
  LogOut,
  Award,
  AlertTriangle,
  Info,
  Calendar,
  Lock,
  MapPin,
  Navigation,
  Crosshair,
  Building2,
  ExternalLink,
  Printer,
  Receipt,
  Users,
  Share2,
  Download,
  MessageCircle,
  Copy,
  Check,
  Sparkles,
  Volume2,
  VolumeX,
  BellRing,
  Smartphone,
  FileSpreadsheet,
  Send,
  Truck,
  Star,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Kitchen, MenuItem, Order, OrderStatus, RawMaterialItem, TiffinSubscription } from '@/types';
import { INITIAL_INVENTORY, INITIAL_TIFFIN_SUBSCRIPTIONS } from '@/lib/seed';
import GstInvoiceModal from '@/components/GstInvoiceModal';
import { getGoogleMapsPinUrl, getFreeOpenStreetMapEmbedUrl } from '@/lib/location';
import { getCustomerUrl, CUSTOMER_DOMAIN } from '@/lib/domains';

export default function KitchenDashboardPage() {
  const router = useRouter();
  const [activeKitchenId, setActiveKitchenId] = useState<string>('');
  const [activeKitchen, setActiveKitchen] = useState<Kitchen | null>(null);
  const [loading, setLoading] = useState(true);

  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'marketing' | 'customers' | 'reports' | 'ranking' | 'subscription' | 'delivery'>('orders');

  // Tablet KDS & Fullscreen State
  const [kdsMode, setKdsMode] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [copiedCouponCode, setCopiedCouponCode] = useState<string | null>(null);

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString());
    const clock = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  // Sound Alerts & Kitchen Bell State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [riderOrder, setRiderOrder] = useState<Order | null>(null);
  const [copiedRiderInfo, setCopiedRiderInfo] = useState(false);
  const [customUpiId, setCustomUpiId] = useState('');
  const [savingUpi, setSavingUpi] = useState(false);
  const [upiSaveSuccess, setUpiSaveSuccess] = useState(false);
  const [statusAlertInfo, setStatusAlertInfo] = useState<{
    order: Order;
    newStatus: OrderStatus;
    message: string;
    waUrl: string;
  } | null>(null);

  // KOT & Printing State
  const [selectedKotOrder, setSelectedKotOrder] = useState<Order | null>(null);

  // Marketing & QR Standee State
  const [copiedMenuLink, setCopiedMenuLink] = useState(false);
  const [standeeSize, setStandeeSize] = useState<'standee' | 'sticker'>('standee');

  // Customer CRM & WhatsApp Broadcast State
  const [broadcastSpecial, setBroadcastSpecial] = useState('🔥 Today\'s Fresh Special: Authentic Homestyle Thali at ₹199! Freshly cooked, delivered hot to your doorstep. Reply to order!');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // AI Voice Announcements (Hindi / Hinglish Web Speech API)
  const [voiceAlertsEnabled, setVoiceAlertsEnabled] = useState(true);
  const [voiceLanguage, setVoiceLanguage] = useState<'hi-IN' | 'en-IN'>('hi-IN');
  const announcedOrderIdsRef = React.useRef<Set<string>>(new Set());

  // B2B GST Tax Invoice State
  const [gstInvoiceOrder, setGstInvoiceOrder] = useState<Order | null>(null);

  // Raw Material Inventory State
  const [inventory, setInventory] = useState<RawMaterialItem[]>(INITIAL_INVENTORY);

  // Tiffin Subscriptions State
  const [tiffinSubscribers, setTiffinSubscribers] = useState<TiffinSubscription[]>(INITIAL_TIFFIN_SUBSCRIPTIONS);

  const speakVoiceAnnouncement = (text: string, lang: string = 'hi-IN') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.92;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('SpeechSynthesis error:', err);
    }
  };

  const announceOrderVoice = (ord: Order) => {
    if (!voiceAlertsEnabled) return;
    const itemsSummary = ord.items.map(i => `${i.quantity} ${i.name}`).join(', ');
    if (voiceLanguage === 'hi-IN') {
      speakVoiceAnnouncement(`नया आर्डर आया है! आर्डर नंबर ${ord.id.slice(-4)}, ${itemsSummary}. कुल बिल ${ord.grandTotal} रुपये.`, 'hi-IN');
    } else {
      speakVoiceAnnouncement(`New kitchen order received! Order number ${ord.id.slice(-4)}, ${itemsSummary}. Total amount ${ord.grandTotal} rupees.`, 'en-IN');
    }
  };

  const handleUpdateStock = (id: string, delta: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        const updated = Math.max(0, Math.round((item.currentStock + delta) * 10) / 10);
        return { ...item, currentStock: updated };
      }
      return item;
    }));
  };

  const handleToggleTiffinStatus = (subId: string) => {
    setTiffinSubscribers(prev => prev.map(s => {
      if (s.id === subId) {
        const nextStatus = s.status === 'active' ? 'paused' : 'active';
        return { ...s, status: nextStatus };
      }
      return s;
    }));
  };

  const handleDispatchTiffinMeal = (subId: string) => {
    setTiffinSubscribers(prev => prev.map(s => {
      const current = s.remainingMeals ?? s.daysRemaining ?? 0;
      if (s.id === subId && current > 0) {
        const remaining = current - 1;
        return {
          ...s,
          daysRemaining: remaining,
          remainingMeals: remaining,
          status: remaining === 0 ? 'completed' : s.status,
        };
      }
      return s;
    }));
  };

  const generateMandiReorderWhatsApp = () => {
    const lowItems = inventory.filter(i => i.currentStock <= (i.minStockThreshold ?? i.minThreshold));
    const itemsToList = lowItems.length > 0 ? lowItems : inventory;
    const lines = itemsToList.map(i => {
      const minVal = i.minStockThreshold ?? i.minThreshold;
      return `• ${i.name}: Current ${i.currentStock} ${i.unit} (Need +${minVal * 2} ${i.unit})`;
    });
    const msg = `🛒 *KITCHEN MANDI / RATION WHOLESALE REORDER*\n*Kitchen:* ${activeKitchen?.name || 'The Cloud Kitchen'}\n*Date:* ${new Date().toLocaleDateString('en-IN')}\n\nPlease deliver the following fresh raw ingredients at wholesale price:\n\n${lines.join('\n')}\n\nDeliver to: ${activeKitchen?.address || 'Kitchen premises'}\nThank you!`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  // Derive unique customer CRM profiles
  const customerProfiles = React.useMemo(() => {
    interface CustomerCRM {
      phone: string;
      name: string;
      address: string;
      orderCount: number;
      totalSpent: number;
      lastOrderDate: string;
    }
    const map = new Map<string, CustomerCRM>();
    orders.forEach(order => {
      const cleanPhone = order.customerPhone.replace(/\D/g, '').slice(-10);
      if (!cleanPhone) return;
      const existing = map.get(cleanPhone);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpent += order.grandTotal;
        if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = order.createdAt;
          existing.address = order.deliveryAddress;
          existing.name = order.customerName || existing.name;
        }
      } else {
        map.set(cleanPhone, {
          phone: cleanPhone,
          name: order.customerName || 'Loyal Customer',
          address: order.deliveryAddress,
          orderCount: 1,
          totalSpent: order.grandTotal,
          lastOrderDate: order.createdAt,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  // Self-Delivery & Pinpoint Location State
  const [kitchenLat, setKitchenLat] = useState<number>(28.6083);
  const [kitchenLng, setKitchenLng] = useState<number>(77.2952);
  const [deliveryRadius, setDeliveryRadius] = useState<number>(5.0);
  const [savingDelivery, setSavingDelivery] = useState(false);
  const [deliverySaveSuccess, setDeliverySaveSuccess] = useState(false);

  // Background Govt FoSCoS Verification
  const [verifyingGovtFssai, setVerifyingGovtFssai] = useState(false);
  const [govtFssaiMsg, setGovtFssaiMsg] = useState<{ ok: boolean; msg: string } | null>(null);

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

  // Authenticate & Load strictly the partner's unique kitchen
  const loadSingleKitchen = async () => {
    const token = localStorage.getItem('partner_token');
    const savedKitchenId = localStorage.getItem('partner_kitchen_id');

    if (!token && !savedKitchenId) {
      router.push('/partner/login');
      return;
    }

    try {
      // 1. Verify partner session token
      const authRes = await fetch('/api/auth/partner', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const authData = await authRes.json();

      let targetId = '';
      if (authData.authenticated && authData.kitchen) {
        targetId = authData.kitchen.id;
      } else if (savedKitchenId) {
        targetId = savedKitchenId;
      } else {
        router.push('/partner/login');
        return;
      }

      setActiveKitchenId(targetId);

      // 2. Fetch isolated kitchen details
      const kRes = await fetch(`/api/kitchens/${targetId}`);
      const kData = await kRes.json();

      if (kData.success && kData.data) {
        setActiveKitchen(kData.data);
        if (kData.data.latitude) setKitchenLat(kData.data.latitude);
        if (kData.data.longitude) setKitchenLng(kData.data.longitude);
        if (kData.data.deliveryRadiusKm) setDeliveryRadius(kData.data.deliveryRadiusKm);
      } else {
        router.push('/partner/login');
      }
    } catch (err) {
      console.error('Failed to load kitchen profile:', err);
      router.push('/partner/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSingleKitchen();
  }, []);

  // Load orders & menu strictly for this unique kitchen
  const loadKitchenData = async () => {
    if (!activeKitchenId) return;
    try {
      const [ordersRes, menuRes] = await Promise.all([
        fetch(`/api/orders?kitchenId=${activeKitchenId}`).then(r => r.json()),
        fetch(`/api/menu?kitchenId=${activeKitchenId}`).then(r => r.json()),
      ]);

      if (ordersRes.success && Array.isArray(ordersRes.data)) {
        const fetchedOrders: Order[] = ordersRes.data;
        if (announcedOrderIdsRef.current.size > 0) {
          const unannounced = fetchedOrders.filter(o => o.status === 'placed' && !announcedOrderIdsRef.current.has(o.id));
          if (unannounced.length > 0 && voiceAlertsEnabled) {
            unannounced.forEach(o => {
              announcedOrderIdsRef.current.add(o.id);
              announceOrderVoice(o);
            });
          }
        } else {
          fetchedOrders.forEach(o => announcedOrderIdsRef.current.add(o.id));
        }
        setOrders(fetchedOrders);
      }
      if (menuRes.success) setMenuItems(menuRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeKitchenId) {
      loadKitchenData();
      const interval = setInterval(loadKitchenData, 10000);
      return () => clearInterval(interval);
    }
  }, [activeKitchenId]);

  // Save Self-Delivery Radius & Pinpoint Coordinates
  const handleSaveDeliverySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeKitchen) return;
    setSavingDelivery(true);
    setDeliverySaveSuccess(false);

    try {
      const res = await fetch(`/api/kitchens/${activeKitchen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude: Number(kitchenLat),
          longitude: Number(kitchenLng),
          deliveryRadiusKm: Number(deliveryRadius),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActiveKitchen(data.data);
        setDeliverySaveSuccess(true);
        setTimeout(() => setDeliverySaveSuccess(false), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingDelivery(false);
    }
  };

  // Instant Rush Hour Prep Time Throttle (+15m)
  const toggleRushMode = async () => {
    if (!activeKitchen) return;
    const newMinutes = (activeKitchen.extraPrepMinutes && activeKitchen.extraPrepMinutes > 0) ? 0 : 15;
    try {
      const res = await fetch(`/api/kitchens/${activeKitchen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extraPrepMinutes: newMinutes }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveKitchen(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Instant Kitchen Pause / Rush Relief Toggle
  const toggleKitchenPause = async () => {
    if (!activeKitchen) return;
    const newPause = !activeKitchen.isPaused;
    try {
      const res = await fetch(`/api/kitchens/${activeKitchen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPaused: newPause }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveKitchen(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Capture Live GPS Coordinates of the Kitchen
  const handleCaptureKitchenGPS = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => {
        setKitchenLat(pos.coords.latitude);
        setKitchenLng(pos.coords.longitude);
      },
      err => console.warn(err),
      { enableHighAccuracy: true }
    );
  };

  // Verify FSSAI with Government FoSCoS Registry
  const handleVerifyGovtFSSAI = async () => {
    if (!activeKitchen) return;
    setVerifyingGovtFssai(true);
    setGovtFssaiMsg(null);

    try {
      const res = await fetch('/api/fssai/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licenseNumber: activeKitchen.fssaiNumber,
          kitchenId: activeKitchen.id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setGovtFssaiMsg({ ok: true, msg: data.message });
        loadSingleKitchen();
      } else {
        setGovtFssaiMsg({ ok: false, msg: data.error || 'Verification failed' });
      }
    } catch (err: unknown) {
      setGovtFssaiMsg({ ok: false, msg: err instanceof Error ? err.message : 'Error' });
    } finally {
      setVerifyingGovtFssai(false);
    }
  };

  const handlePartnerLogout = async () => {
    localStorage.removeItem('partner_token');
    localStorage.removeItem('partner_kitchen_id');
    await fetch('/api/auth/partner', { method: 'DELETE' });
    router.push('/partner/login');
  };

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
  };

  // --- SOUND CHIME & KITCHEN BELL SYNTHESIZER ---
  const playOrderChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // 3-tone Swiggy/Zomato style pleasant bell: D5 (587Hz) -> A5 (880Hz) -> D6 (1174Hz)
      const notes = [
        { freq: 587.33, start: 0, duration: 0.18 },
        { freq: 880.00, start: 0.18, duration: 0.20 },
        { freq: 1174.66, start: 0.38, duration: 0.40 },
      ];

      notes.forEach(({ freq, start, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      });
      setAudioUnlocked(true);
    } catch (err) {
      console.warn('Kitchen chime playback note:', err);
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'placed');
  const pendingOrdersCount = pendingOrders.length;

  // Initialize sound preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('ck_sound_alerts');
    if (saved === 'false') setSoundEnabled(false);
  }, []);

  const toggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    localStorage.setItem('ck_sound_alerts', nextVal ? 'true' : 'false');
    if (nextVal) {
      playOrderChime();
    }
  };

  // Repeating chime when pending unaccepted orders exist
  useEffect(() => {
    if (!soundEnabled || pendingOrdersCount === 0 || !audioUnlocked) return;

    // Play chime immediately once
    playOrderChime();

    // Repeat every 6 seconds until accepted or muted
    const interval = setInterval(() => {
      playOrderChime();
    }, 6000);

    return () => clearInterval(interval);
  }, [soundEnabled, pendingOrdersCount, audioUnlocked]);

  // Unlock audio on first user click anywhere in the window
  useEffect(() => {
    const unlock = () => {
      if (!audioUnlocked) setAudioUnlocked(true);
    };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, [audioUnlocked]);

  // --- AUTOMATED WHATSAPP STATUS DISPATCH ---
  const generateStatusWhatsApp = (order: Order, newStatus: OrderStatus) => {
    const cleanPhone = order.customerPhone.replace(/\D/g, '').slice(-10);
    const trackingUrl = `${getCustomerUrl()}/orders/${order.id}`;
    const kitchenName = activeKitchen?.name || 'The Cloud Kitchen';
    let msg = '';

    if (newStatus === 'preparing') {
      msg = `🍳 *Order Accepted & Cooking!*\n\nHi ${order.customerName}! Great news: *${kitchenName}* has accepted your order #${order.id}.\nOur chef is preparing your meal fresh with authentic, hygienic ingredients.\n\n⏱️ *Est. Prep Time:* ~20 mins\n📍 *Track Live Status:* ${trackingUrl}\n\nThank you for supporting your local home kitchen! ❤️`;
    } else if (newStatus === 'ready') {
      msg = `📦 *Order Packed & Ready!*\n\nHi ${order.customerName}! Your fresh meal #${order.id} is cooked, hygienically packed, and ready for pickup/delivery from *${kitchenName}*.\n\n📍 *Track Live Status:* ${trackingUrl}`;
    } else if (newStatus === 'out_for_delivery') {
      msg = `🛵 *Out for Delivery!*\n\nHi ${order.customerName}! Your hot & fresh meal #${order.id} from *${kitchenName}* is on its way!\n\n📍 *Delivering To:* ${order.deliveryAddress}\n💰 *Amount to Pay (${order.paymentMethod}):* ₹${order.grandTotal}\n📍 *Track Live Status:* ${trackingUrl}\n\nPlease keep cash or UPI ready. Enjoy your meal!`;
    } else if (newStatus === 'delivered') {
      msg = `🎉 *Order Delivered!*\n\nHi ${order.customerName}! Your order #${order.id} from *${kitchenName}* has been delivered.\n\nWe hope you enjoyed the authentic homestyle taste! ❤️\n⭐ Rate your experience & re-order anytime: ${getCustomerUrl()}/kitchen/${activeKitchen?.id || ''}`;
    }

    return {
      order,
      newStatus,
      message: msg,
      waUrl: `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`,
    };
  };

  // Update order status with automatic WhatsApp dispatch modal
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const targetOrder = orders.find(o => o.id === orderId);

    // Auto-deplete raw materials when kitchen begins preparing
    if (status === 'preparing' && targetOrder) {
      setInventory(prev => prev.map(raw => {
        let deduction = 0;
        targetOrder.items.forEach(item => {
          const lowerName = item.name.toLowerCase();
          if (raw.id === 'raw-1' && (lowerName.includes('roti') || lowerName.includes('paratha') || lowerName.includes('naan') || lowerName.includes('thali') || lowerName.includes('kulcha'))) {
            deduction += (0.15 * item.quantity); // 150g atta per bread/thali portion
          } else if (raw.id === 'raw-2' && (lowerName.includes('paneer') || lowerName.includes('dal') || lowerName.includes('thali') || lowerName.includes('halwa'))) {
            deduction += (0.02 * item.quantity); // 20g pure desi ghee
          } else if (raw.id === 'raw-3' && lowerName.includes('paneer')) {
            deduction += (0.2 * item.quantity); // 200g malai paneer
          } else if (raw.id === 'raw-4') {
            deduction += (1 * item.quantity); // 1 meal box per combo/thali
          } else if (raw.id === 'raw-5' && (lowerName.includes('biryani') || lowerName.includes('rice') || lowerName.includes('pulao') || lowerName.includes('thali'))) {
            deduction += (0.15 * item.quantity); // 150g basmati rice
          }
        });
        if (deduction > 0) {
          return {
            ...raw,
            currentStock: Math.max(0, Math.round((raw.currentStock - deduction) * 10) / 10),
            lastUpdated: new Date().toISOString()
          };
        }
        return raw;
      }));
    }

    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status }),
    });
    loadKitchenData();

    if (targetOrder) {
      const alertInfo = generateStatusWhatsApp(targetOrder, status);
      setStatusAlertInfo(alertInfo);
    }
  };

  // --- RIDER DISPATCH GENERATOR ---
  const generateRiderDispatchText = (order: Order) => {
    if (!activeKitchen) return '';
    const cleanCustomerPhone = order.customerPhone.replace(/\D/g, '').slice(-10);
    const navUrl = `https://www.google.com/maps/dir/?api=1&origin=${activeKitchen.latitude || ''},${activeKitchen.longitude || ''}&destination=${encodeURIComponent(order.deliveryAddress)}`;
    const riderRadarUrl = `${getCustomerUrl()}/track/${order.id}?mode=rider`;

    return `🛵 *DELIVERY PICKUP & DROP TASK - Order #${order.id}*\n\n🏪 *PICKUP FROM (Kitchen):*\n*${activeKitchen.name}*\n📍 Address: ${activeKitchen.address}\n📞 Kitchen Phone: +91 ${activeKitchen.phone}\n\n👤 *DELIVER TO (Customer):*\n*${order.customerName}*\n📍 Drop Address: ${order.deliveryAddress}\n📞 Customer Phone: +91 ${cleanCustomerPhone}\n\n💰 *COLLECT BILL AMOUNT:*\n₹${order.grandTotal} (${order.paymentMethod})\n\n🗺️ *Turn-by-Turn GPS Navigation:*\n${navUrl}\n\n📡 *Rider Live GPS Broadcast Console:*\n${riderRadarUrl}\n\nPlease tap the Live GPS link on your phone while driving so the customer and kitchen can see your live radar on the map!`;
  };

  // --- DAILY Z-REPORT & SHIFT CLOSING METRICS ---
  const dailyReport = React.useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todaysOrders = orders.filter(o => o.createdAt && o.createdAt.startsWith(todayStr));
    const targetOrders = todaysOrders.length > 0 ? todaysOrders : orders;

    const grossSales = targetOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const upiSales = targetOrders.filter(o => o.paymentMethod === 'UPI').reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const cashSales = targetOrders.filter(o => o.paymentMethod === 'Cash on Delivery').reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const fulfilled = targetOrders.filter(o => o.status === 'delivered').length;
    const pending = targetOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;

    const itemSales: { [name: string]: { qty: number; revenue: number } } = {};
    targetOrders.forEach(o => {
      o.items?.forEach(i => {
        if (!itemSales[i.name]) itemSales[i.name] = { qty: 0, revenue: 0 };
        itemSales[i.name].qty += i.quantity;
        itemSales[i.name].revenue += (i.price * i.quantity);
      });
    });

    const topItems = Object.entries(itemSales)
      .map(([name, stat]) => ({ name, ...stat }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      orderCount: targetOrders.length,
      grossSales,
      upiSales,
      cashSales,
      fulfilled,
      pending,
      topItems,
      dateFormatted: new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    };
  }, [orders]);

  const sendZReportToWhatsApp = () => {
    if (!activeKitchen) return;
    const cleanPhone = activeKitchen.phone.replace(/\D/g, '').slice(-10);
    const text = `📊 *DAILY Z-REPORT & SHIFT CLOSING*\n*${activeKitchen.name}*\n📅 Date: ${dailyReport.dateFormatted}\n\n` +
      `📦 *Total Orders Today:* ${dailyReport.orderCount}\n` +
      `✅ *Delivered / Fulfilled:* ${dailyReport.fulfilled}\n` +
      `⏳ *Pending / Cooking:* ${dailyReport.pending}\n\n` +
      `💰 *GROSS REVENUE:* ₹${dailyReport.grossSales}\n` +
      `📱 *UPI Payments:* ₹${dailyReport.upiSales}\n` +
      `💵 *Cash on Delivery:* ₹${dailyReport.cashSales}\n\n` +
      `🏆 *Top Selling Dishes:*\n` +
      (dailyReport.topItems.length > 0
        ? dailyReport.topItems.map((item, idx) => `${idx + 1}. ${item.name}: ${item.qty} portions (₹${item.revenue})`).join('\n')
        : 'No dishes sold today yet.') +
      `\n\nGenerated automatically via The Cloud Kitchen Platform.`;

    window.open(`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const exportZReportCSV = () => {
    if (!activeKitchen) return;
    const rows = [
      ['Metric', 'Value'],
      ['Kitchen Name', activeKitchen.name],
      ['Report Date', dailyReport.dateFormatted],
      ['Total Orders', dailyReport.orderCount.toString()],
      ['Delivered Orders', dailyReport.fulfilled.toString()],
      ['Pending Orders', dailyReport.pending.toString()],
      ['Gross Revenue (INR)', dailyReport.grossSales.toString()],
      ['UPI Collected (INR)', dailyReport.upiSales.toString()],
      ['Cash Collected (INR)', dailyReport.cashSales.toString()],
      ['', ''],
      ['Top Selling Dish', 'Portions Sold', 'Revenue (INR)'],
      ...dailyReport.topItems.map(item => [item.name, item.qty.toString(), item.revenue.toString()]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Z_Report_${activeKitchen.name.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Save customized UPI ID
  const handleSaveCustomUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeKitchen || !customUpiId.trim()) return;
    setSavingUpi(true);
    setUpiSaveSuccess(false);

    try {
      await fetch(`/api/kitchens/${activeKitchen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upiId: customUpiId.trim() }),
      });
      setActiveKitchen({ ...activeKitchen, upiId: customUpiId.trim() });
      setUpiSaveSuccess(true);
      setTimeout(() => setUpiSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingUpi(false);
    }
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

  // Renew Monthly ₹201 Subscription
  const handleRenewSubscription = async () => {
    if (!activeKitchen) return;
    setRenewing(true);
    try {
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kitchenId: activeKitchen.id,
          paymentRef: 'UPI-AUTO-' + Date.now(),
          type: 'monthly_201',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRenewSuccess(true);
        loadSingleKitchen();
        setTimeout(() => setRenewSuccess(false), 5000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRenewing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-stone-500 font-bold">Connecting to your live Kitchen Display System...</p>
        </div>
      </div>
    );
  }

  if (!activeKitchen) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <Store className="w-12 h-12 text-stone-400 mx-auto" />
        <h2 className="text-2xl font-bold text-stone-800">No Kitchen Session Found</h2>
        <p className="text-stone-500 text-xs">
          Please log in with your registered mobile number and OTP to view your kitchen orders.
        </p>
        <Link
          href="/partner/login"
          className="inline-block px-5 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold shadow"
        >
          Partner Login via OTP
        </Link>
      </div>
    );
  }

  // Calculate live renewal dates
  const expiresAtDate = activeKitchen?.subscriptionExpiresAt ? new Date(activeKitchen.subscriptionExpiresAt) : new Date();
  const now = new Date();
  const diffTime = expiresAtDate.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const formattedDueDate = expiresAtDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Kitchen Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
  const activeOrdersCount = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;
  const commissionSaved = Math.round(totalRevenue * 0.28);
  const ranking = activeKitchen.ranking;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Overdue Warning Banner if payment is past due date */}
      {ranking?.isPaymentOverdue && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-5 text-rose-900 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-rose-600 shrink-0" />
            <div className="space-y-0.5 text-xs">
              <h4 className="font-black text-sm">
                Subscription Overdue ({ranking.daysOverdue} Days Past Due Date)
              </h4>
              <p className="text-rose-700">
                Your monthly ₹201 listing fee is past due. Your search visibility has been decreased (-{ranking.daysOverdue > 3 ? '75' : '35'} rank points). Pay ₹201 to immediately restore top rank!
              </p>
            </div>
          </div>
          <button
            onClick={handleRenewSubscription}
            disabled={renewing}
            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow whitespace-nowrap"
          >
            {renewing ? 'Processing...' : 'Pay ₹201 via UPI Now'}
          </button>
        </div>
      )}

      {/* Requirement 4: Live Subscription Balance & Auto-Debit Reminder Notice */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-6 border border-stone-700 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Auto-Debit Active</span>
              </span>
              <span className="text-[11px] text-amber-300 font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                ₹201 / Month Listing Pass
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-black tracking-tight">
              Monthly Active Listing Auto-Debit Notification
            </h3>
            <p className="text-xs text-stone-300 max-w-2xl leading-relaxed">
              Your next monthly listing pass renewal of <strong>₹201</strong> is scheduled for auto-deduction on <strong>{formattedDueDate}</strong> ({daysRemaining} days remaining) via your linked UPI VPA (<span className="font-mono text-emerald-400">{activeKitchen.upiId}</span>).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={handleRenewSubscription}
              disabled={renewing}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-lg shadow-orange-500/25 transition-all hover:scale-105"
            >
              <CreditCard className="w-4 h-4" />
              <span>{renewing ? 'Verifying UPI...' : 'Maintain Balance / Pay ₹201 Advance'}</span>
            </button>
          </div>
        </div>

        {/* Live Balance Maintenance Advisory */}
        <div className="bg-white/10 rounded-2xl p-4 border border-white/10 flex items-start gap-3 text-xs leading-relaxed">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-extrabold text-amber-300">
              ⚡ Action Required: Maintain ₹201 Minimum Balance
            </div>
            <p className="text-stone-300">
              Please maintain a minimum balance of <strong>₹201</strong> in your linked bank/UPI account prior to <strong>{formattedDueDate}</strong>. If auto-debit fails on the renewal date, the autonomous ranking engine automatically imposes a <strong>-35 Karma visibility penalty</strong>, demoting your kitchen below other active kitchens.
            </p>
          </div>
        </div>

        {renewSuccess && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Success! ₹201 subscription pass extended for an additional 30 days. Auto-debit rescheduled.</span>
          </div>
        )}
      </div>

      {/* Top Bar with Isolated Unique Kitchen ID & Status */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 border border-orange-200">
            <ChefHat className="w-8 h-8" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-black text-xl text-stone-900 tracking-tight">
                {activeKitchen.name}
              </h2>

              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-stone-100 text-stone-700 border border-stone-200">
                Kitchen ID: {activeKitchen.id}
              </span>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  activeKitchen.fssaiStatus === 'verified'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                FSSAI {activeKitchen.fssaiStatus}
              </span>

              {ranking && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                  Karma: {ranking.visibilityScore}/100 ({ranking.rankTier})
                </span>
              )}
            </div>

            <p className="text-xs text-stone-500 mt-1">
              Chef & Owner: <strong>{activeKitchen.ownerName}</strong> · Phone: <strong>{activeKitchen.phone}</strong> · Direct UPI: <span className="font-mono text-emerald-700 font-bold">{activeKitchen.upiId}</span>
            </p>
          </div>
        </div>

        {/* Live Open/Closed Toggle, Sound Controls & Actions */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Kitchen Sound Alert Chime Toggle */}
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200">
            <button
              type="button"
              onClick={toggleSound}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                soundEnabled
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
              }`}
              title={soundEnabled ? 'Kitchen Order Bell is ACTIVE' : 'Kitchen Order Bell is MUTED'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Bell ON' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={playOrderChime}
              className="px-2 py-1.5 rounded-xl text-[11px] font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
              title="Test Kitchen Sound Chime"
            >
              🔊 Test
            </button>
          </div>

          {/* AI Voice Announcements (Hindi / Hinglish Native Web Speech) */}
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200">
            <button
              type="button"
              onClick={() => setVoiceAlertsEnabled(!voiceAlertsEnabled)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                voiceAlertsEnabled
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
              }`}
              title={voiceAlertsEnabled ? 'AI Voice Alerts ACTIVE' : 'AI Voice Alerts MUTED'}
            >
              <span>🗣️ {voiceAlertsEnabled ? (voiceLanguage === 'hi-IN' ? 'Voice हिंदी' : 'Voice EN') : 'Voice Off'}</span>
            </button>
            <button
              type="button"
              onClick={() => setVoiceLanguage(prev => prev === 'hi-IN' ? 'en-IN' : 'hi-IN')}
              className="px-2 py-1.5 rounded-xl text-[11px] font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
              title="Switch Voice Language (Hindi / English)"
            >
              {voiceLanguage === 'hi-IN' ? 'HI' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (voiceLanguage === 'hi-IN') {
                  speakVoiceAnnouncement('नया आर्डर आया है! आर्डर नंबर 1042, 2 पनीर बटर मसाला, 4 तंदूरी रोटी. कुल बिल 450 रुपये.', 'hi-IN');
                } else {
                  speakVoiceAnnouncement('New kitchen order received! Order number 1042, 2 Paneer Butter Masala, 4 Tandoori Roti. Total amount 450 rupees.', 'en-IN');
                }
              }}
              className="px-2 py-1.5 rounded-xl text-[11px] font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
              title="Test Kitchen AI Voice Alert"
            >
              📢 Voice Test
            </button>
          </div>

          <button
            onClick={toggleStoreStatus}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
              activeKitchen.isOpen
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{activeKitchen.isOpen ? 'Kitchen Open' : 'Kitchen Closed'}</span>
          </button>

          {/* Rush Hour Prep Time Throttle */}
          <button
            type="button"
            onClick={toggleRushMode}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
              activeKitchen.extraPrepMinutes && activeKitchen.extraPrepMinutes > 0
                ? 'bg-amber-500 text-stone-950 font-black border border-amber-600 animate-pulse'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
            title="Add +15 minutes prep time to storefront when kitchen is flooded with orders"
          >
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            <span>{activeKitchen.extraPrepMinutes && activeKitchen.extraPrepMinutes > 0 ? 'Rush (+15m ON)' : 'Rush Mode'}</span>
          </button>

          {/* Kitchen Orders Pause Toggle */}
          <button
            type="button"
            onClick={toggleKitchenPause}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
              activeKitchen.isPaused
                ? 'bg-rose-600 text-white font-black border border-rose-700 animate-pulse'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
            title="Temporarily pause incoming orders while kitchen catches up"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
            <span>{activeKitchen.isPaused ? '⏸️ Paused (Resume)' : 'Pause Orders'}</span>
          </button>

          {/* Full-Screen Tablet KDS Mode */}
          <button
            type="button"
            onClick={() => setKdsMode(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-xs transition-colors cursor-pointer"
            title="Open high-contrast wall-mounted Kitchen Display System (Tablet View)"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Tablet KDS</span>
          </button>

          <a
            href={getCustomerUrl(`/kitchen/${activeKitchen.id}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
          >
            <span>Customer View</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handlePartnerLogout}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200"
            title="Sign out of Kitchen Dashboard"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* PENDING ORDER URGENT CHIME ALERT BANNER */}
      {pendingOrdersCount > 0 && (
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white p-4 rounded-3xl shadow-xl border-2 border-orange-400 flex flex-col sm:flex-row items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5 text-amber-200 animate-bounce" />
            </div>
            <div>
              <div className="font-black text-sm tracking-wide">
                🔔 {pendingOrdersCount} NEW ORDER{pendingOrdersCount > 1 ? 'S' : ''} AWAITING ACCEPTANCE!
              </div>
              <p className="text-xs text-orange-100">
                Customer is waiting on live tracking. Tap Accept to start cooking and silence the repeating chime.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('orders')}
              className="px-4 py-2 bg-white text-orange-700 hover:bg-orange-50 font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              View &amp; Accept Orders
            </button>
            {soundEnabled && (
              <button
                onClick={() => setSoundEnabled(false)}
                className="px-3 py-2 bg-black/20 hover:bg-black/30 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                title="Silence chime for now"
              >
                Mute Chime
              </button>
            )}
          </div>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
            <span>Live Active Orders</span>
            <Bell className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-stone-900">{activeOrdersCount}</div>
          <p className="text-[11px] text-stone-400">Cooking or out for delivery</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
            <span>Direct Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-stone-900">₹{totalRevenue}</div>
          <p className="text-[11px] text-emerald-700 font-bold">100% Direct to UPI</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
            <span>Karma Visibility Score</span>
            <Award className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-orange-700">
            {ranking?.visibilityScore || 60}<span className="text-xs text-stone-400 font-normal">/100</span>
          </div>
          <p className="text-[11px] text-stone-500 font-medium">
            Tier: {ranking?.rankTier || 'Standard Listing'}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
            <span>Monthly Pass (₹201/mo)</span>
            <CreditCard className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-base font-black text-stone-900 uppercase">
            {activeKitchen.subscriptionStatus}
          </div>
          <p className="text-[11px] text-stone-400">
            Due: {formattedDueDate}
          </p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'orders'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>Orders Stream ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'menu'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Menu Inventory ({menuItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('marketing')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'marketing'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <QrCode className="w-4 h-4 text-orange-500" />
          <span>QR Standee &amp; Marketing</span>
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'customers'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-600" />
          <span>Customer Book ({customerProfiles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'reports'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <Receipt className="w-4 h-4 text-purple-600" />
          <span>Daily Z-Report &amp; Sales</span>
        </button>

        <button
          onClick={() => setActiveTab('delivery')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'delivery'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <Navigation className="w-4 h-4 text-orange-600" />
          <span>Delivery Radius</span>
        </button>

        <button
          onClick={() => setActiveTab('subscription')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'subscription'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>₹201/mo Pass</span>
        </button>

        <button
          onClick={() => setActiveTab('ranking')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'ranking'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Karma Ranking</span>
        </button>
      </div>

      {/* TAB 1: Live Orders (KDS) */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-black text-lg text-stone-900">Live Kitchen Display System (KDS)</h2>
              <p className="text-xs text-stone-500">Live incoming orders strictly for {activeKitchen.name}</p>
            </div>
            <button
              onClick={loadKitchenData}
              className="flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900 bg-white border border-stone-200 px-3 py-1.5 rounded-xl"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Orders</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
              <UtensilsCrossed className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="font-bold text-stone-700">No Orders in Stream</h3>
              <p className="text-xs text-stone-400">
                Incoming orders from customers will appear here in real time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map(order => (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-stone-900">
                          #{order.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            order.status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.status === 'preparing'
                              ? 'bg-orange-100 text-orange-800 animate-pulse'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-xs text-stone-400 font-medium">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="text-xs text-stone-600 bg-stone-50 p-3 rounded-2xl space-y-0.5">
                      <div className="font-bold text-stone-800">{order.customerName} ({order.customerPhone})</div>
                      <div className="text-stone-500 line-clamp-1">{order.deliveryAddress}</div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="text-xs space-y-0.5">
                          <div className="flex justify-between">
                            <span className="font-semibold text-stone-800">
                              {item.quantity}x {item.name}
                            </span>
                            <span className="text-stone-600 font-medium">₹{item.price * item.quantity}</span>
                          </div>
                          {item.selectedOptions && item.selectedOptions.length > 0 && (
                            <div className="text-[10px] text-orange-800 bg-orange-50 px-2 py-0.5 rounded border border-orange-200 font-medium flex items-center gap-1">
                              <span>⚙️ Choice:</span>
                              <span className="font-bold">{item.selectedOptions.join(' · ')}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-stone-100 pt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="text-stone-400">Total: </span>
                      <span className="font-black text-stone-900 text-sm">₹{order.grandTotal}</span>
                      <span className="text-[10px] text-emerald-700 ml-1 font-bold">({order.paymentMethod})</span>
                    </div>

                    <div className="flex items-center flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedKotOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                        title="Print Kitchen Order Ticket / Delivery Slip"
                      >
                        <Printer className="w-3.5 h-3.5 text-stone-600" />
                        <span>Print KOT</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setGstInvoiceOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition-colors cursor-pointer"
                        title="Generate B2B GST Tax Invoice (Rule 46)"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-purple-600" />
                        <span>GST Invoice</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRiderOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-colors cursor-pointer"
                        title="Dispatch Task to Delivery Boy / Porter / Dunzo"
                      >
                        <Truck className="w-3.5 h-3.5 text-sky-600" />
                        <span>Dispatch Rider</span>
                      </button>

                      <a
                        href={`https://wa.me/91${order.customerPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hi ${order.customerName}! Thank you for ordering from ${activeKitchen.name}. Your order #${order.id} is currently being prepared with fresh ingredients!`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors"
                        title="Message Customer on WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-emerald-600 text-emerald-50" />
                        <span>WhatsApp</span>
                      </a>

                      {order.status === 'placed' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'preparing')}
                          className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs"
                        >
                          Accept & Start Cooking
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'ready')}
                          className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs"
                        >
                          Mark Ready for Delivery
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'out_for_delivery')}
                          className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs"
                        >
                          Out for Delivery
                        </button>
                      )}
                      {order.status === 'out_for_delivery' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'delivered')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {order.status === 'delivered' && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Fulfilled
                          </span>
                          <a
                            href={`https://wa.me/91${order.customerPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hi ${order.customerName}! Hope you enjoyed your fresh homestyle meal from ${activeKitchen.name}! 🌟 Please take 10 seconds to share your review & rating: https://${CUSTOMER_DOMAIN}/kitchen/${activeKitchen.id}?review=true`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition-colors cursor-pointer"
                            title="Send WhatsApp Review Request"
                          >
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>Request Review</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Menu Inventory */}
      {activeTab === 'menu' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-black text-lg text-stone-900">Dishes & Menu Inventory</h2>
              <p className="text-xs text-stone-500">
                Manage your dishes, prices, and instant out-of-stock toggles
              </p>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Dish</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-32 w-full rounded-2xl overflow-hidden bg-stone-100 mb-3">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-stone-800">
                      {item.category}
                    </div>
                    <div
                      className={`absolute top-2 right-2 w-3.5 h-3.5 rounded-full border-2 border-white ${
                        item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-stone-900 text-sm leading-snug">{item.name}</h3>
                    <span className="font-black text-stone-900 text-sm">₹{item.price}</span>
                  </div>
                  <p className="text-xs text-stone-500 line-clamp-2 mt-1">{item.description}</p>
                </div>

                <div className="border-t border-stone-100 pt-3 flex items-center justify-between">
                  <button
                    onClick={() => toggleItemAvailability(item)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all ${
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
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* KITCHEN RAW MATERIAL INVENTORY & AUTO-DEPLETION */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4 mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">🥫</span>
                  <h3 className="font-black text-base text-stone-900">
                    Kitchen Raw Material Inventory &amp; Auto-Depletion
                  </h3>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Real-time stock tracking for Atta, Desi Ghee, Malai Paneer, Meal Boxes &amp; Basmati Rice. Automatically depletes when orders are accepted!
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={generateMandiReorderWhatsApp()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                  title="Send wholesale order list to local Mandi or Ration Supplier"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>Wholesale Mandi Reorder (WhatsApp)</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {inventory.map(item => {
                const minVal = item.minStockThreshold ?? item.minThreshold;
                const isLow = item.currentStock <= minVal;
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isLow
                        ? 'bg-rose-50/70 border-rose-300 shadow-xs'
                        : 'bg-stone-50/70 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-white border border-stone-200 text-stone-600">
                        {item.unit}
                      </span>
                      {isLow ? (
                        <span className="text-[10px] font-black uppercase text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md animate-pulse">
                          Low Stock ⚠️
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                          In Stock ✓
                        </span>
                      )}
                    </div>

                    <div className="font-black text-sm text-stone-900 leading-tight mb-1">{item.name}</div>
                    <div className="text-xs text-stone-500 font-mono mb-3">
                      Min Alert: {minVal} {item.unit}
                    </div>

                    <div className="flex items-center justify-between bg-white rounded-xl border border-stone-200 p-1 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-black text-sm flex items-center justify-center transition-colors cursor-pointer"
                        title="Decrease by 1"
                      >
                        -
                      </button>
                      <span className="font-black text-sm font-mono text-stone-900">
                        {item.currentStock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-900 font-black text-sm flex items-center justify-center transition-colors cursor-pointer"
                        title="Add 1"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Marketing & QR Code Standee Generator */}
      {activeTab === 'marketing' && activeKitchen && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-black text-lg text-stone-900">Marketing &amp; Printable QR Standees</h2>
              <p className="text-xs text-stone-500">
                Turn your dining tables, food packaging bags, and delivery boxes into direct order channels.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const shareText = `Order delicious, fresh homemade food directly from ${activeKitchen.name}! 0% commission · Fresh ingredients. View menu: https://${CUSTOMER_DOMAIN}/kitchen/${activeKitchen.id}`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
                <span>Share on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`https://${CUSTOMER_DOMAIN}/kitchen/${activeKitchen.id}`);
                  setCopiedMenuLink(true);
                  setTimeout(() => setCopiedMenuLink(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 font-bold text-xs shadow-2xs transition-all cursor-pointer"
              >
                {copiedMenuLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-stone-500" />}
                <span>{copiedMenuLink ? 'Link Copied!' : 'Copy Store Link'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Standee Configuration & Print Trigger */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4">
                <h3 className="font-bold text-stone-900 text-sm">Standee Settings</h3>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-700">Display Format</label>
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setStandeeSize('standee')}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        standeeSize === 'standee'
                          ? 'border-orange-500 bg-orange-50 text-orange-950 font-black'
                          : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      Table Standee (A4)
                    </button>
                    <button
                      type="button"
                      onClick={() => setStandeeSize('sticker')}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        standeeSize === 'sticker'
                          ? 'border-orange-500 bg-orange-50 text-orange-950 font-black'
                          : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      Packaging Sticker
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/70 text-[11px] text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>How it works</span>
                  </div>
                  <p>
                    Customers scan this QR code with their phone camera to instantly view your live menu and order without downloading any app.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full py-3.5 px-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Standee / Sticker Now</span>
                </button>
              </div>
            </div>

            {/* Right: Live Standee Visual Preview */}
            <div className="lg:col-span-2">
              <div
                id="printable-standee"
                className="bg-white rounded-3xl p-8 border-2 border-dashed border-stone-300 shadow-md max-w-md mx-auto text-center space-y-5"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200 inline-block">
                    SCAN &amp; ORDER FRESH HOMEMADE FOOD
                  </span>
                  <h3 className="text-2xl font-black text-stone-900 pt-1">{activeKitchen.name}</h3>
                  <p className="text-xs text-stone-500 font-medium">
                    {activeKitchen.city} · Self-Delivery within {activeKitchen.deliveryRadiusKm || 5} km
                  </p>
                </div>

                {/* QR Code Container */}
                <div className="bg-[#faf7f2] p-6 rounded-3xl border border-stone-200 max-w-[260px] mx-auto shadow-inner">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`https://${CUSTOMER_DOMAIN}/kitchen/${activeKitchen.id}`)}`}
                    alt="Kitchen Digital Menu QR Code"
                    className="w-full h-auto rounded-xl mx-auto"
                  />
                  <p className="text-[10px] font-mono font-bold text-stone-600 mt-2">
                    thecloudkitchen.online/kitchen/{activeKitchen.id}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
                  <div className="flex items-center justify-center gap-1.5 font-bold text-emerald-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Govt FSSAI License: {activeKitchen.fssaiNumber}</span>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    0% Commission Direct Kitchen Partner · Prepared Fresh with Pure Ingredients
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Loyalty Coupons & Reorder Promos */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="font-black text-base text-stone-900">WhatsApp Auto-Reorder Loyalty Coupons</h3>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Pre-configured discount codes to incentivize high repeat orders. Share them directly on WhatsApp or social media!
                </p>
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full w-fit">
                3 Active Loyalty Coupons
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(activeKitchen.coupons || [
                { code: 'WELCOME50', flatDiscount: 50, minOrderAmount: 200, label: '₹50 Flat OFF' },
                { code: 'DESI20', discountPercent: 20, minOrderAmount: 250, label: '20% OFF (up to ₹100)' },
                { code: 'TASTE30', flatDiscount: 30, minOrderAmount: 150, label: '₹30 Flat OFF' },
              ]).map((c) => {
                const label = c.label || (c.discountPercent ? `${c.discountPercent}% OFF` : `₹${c.flatDiscount} Flat OFF`);
                const minOrder = c.minOrderAmount || 150;
                const discountDisplay = c.discountPercent ? `${c.discountPercent}% OFF` : `₹${c.flatDiscount} FLAT OFF`;
                const promoLink = `https://${CUSTOMER_DOMAIN}/kitchen/${activeKitchen.id}?coupon=${c.code}`;
                const promoWaText = `🎉 Special Discount from *${activeKitchen.name}*!\n\nOrder today and get *${label}* on your order!\n\n👉 Use Code: *${c.code}*\n(Min Order: ₹${minOrder})\n\nOrder fresh homestyle food here: ${promoLink}`;

                return (
                  <div key={c.code} className="bg-stone-50 rounded-2xl p-4 border border-stone-200/90 space-y-3 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-sm text-stone-900 bg-white border border-stone-300 px-2 py-0.5 rounded-lg shadow-2xs">
                          {c.code}
                        </span>
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {discountDisplay}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-stone-800">{label}</h4>
                      <p className="text-[11px] text-stone-500">Applicable on orders above ₹{minOrder}. Valid on all menu items.</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-stone-200/60">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(promoLink);
                          setCopiedCouponCode(c.code);
                          setTimeout(() => setCopiedCouponCode(null), 2500);
                        }}
                        className="flex-1 py-1.5 px-2 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 text-xs font-bold shadow-2xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        {copiedCouponCode === c.code ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-stone-500" />}
                        <span>{copiedCouponCode === c.code ? 'Copied' : 'Copy Link'}</span>
                      </button>

                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(promoWaText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        title="Broadcast coupon to WhatsApp contacts"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-white" />
                        <span>Share</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Customer Book CRM & WhatsApp Broadcast */}
      {activeTab === 'customers' && activeKitchen && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-black text-lg text-stone-900">Customer Book &amp; Loyalty CRM</h2>
              <p className="text-xs text-stone-500">
                You own 100% of your customer contact data. Broadcast daily specials directly on WhatsApp.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const headers = ['Customer Name', 'Phone Number', 'Total Orders', 'Total Spent (INR)', 'Last Ordered Date', 'Last Delivery Address'];
                  const rows = customerProfiles.map(c => [
                    `"${c.name}"`,
                    `"${c.phone}"`,
                    c.orderCount,
                    c.totalSpent,
                    `"${new Date(c.lastOrderDate).toLocaleDateString()}"`,
                    `"${c.address.replace(/"/g, '""')}"`
                  ]);
                  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
                  const encodedUri = encodeURI(csvContent);
                  const link = document.createElement('a');
                  link.setAttribute('href', encodedUri);
                  link.setAttribute('download', `${activeKitchen.name}_Customer_Book_${new Date().toISOString().slice(0, 10)}.csv`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                disabled={customerProfiles.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Contacts (CSV)</span>
              </button>
            </div>
          </div>

          {/* WhatsApp Broadcast Banner */}
          <div className="bg-gradient-to-r from-emerald-900 to-stone-900 text-white rounded-3xl p-6 border border-emerald-700/50 shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-400 fill-emerald-400" />
              <h3 className="font-black text-sm">Broadcast Today&apos;s Special Offer to Repeat Diners</h3>
            </div>
            <p className="text-xs text-stone-300">
              Customize your message and tap &quot;WhatsApp Offer&quot; next to any loyal customer below to send your daily menu or discount:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={broadcastSpecial}
                onChange={(e) => setBroadcastSpecial(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>
          </div>

          {/* Customers Table */}
          {customerProfiles.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
              <Users className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="font-bold text-stone-700">No Customer Contacts Yet</h3>
              <p className="text-xs text-stone-400">
                As customers place orders, their phone numbers and spending history will be compiled here automatically.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-stone-200/90 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Contact Number</th>
                      <th className="px-5 py-3.5">Total Orders</th>
                      <th className="px-5 py-3.5">Lifetime Spend</th>
                      <th className="px-5 py-3.5">Last Order Date</th>
                      <th className="px-5 py-3.5 text-right">Direct Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {customerProfiles.map((c, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/80 transition-colors">
                        <td className="px-5 py-4 font-bold text-stone-900">{c.name}</td>
                        <td className="px-5 py-4 font-mono text-stone-600">+91 {c.phone}</td>
                        <td className="px-5 py-4 font-bold text-orange-700">{c.orderCount} orders</td>
                        <td className="px-5 py-4 font-black text-stone-900">₹{c.totalSpent}</td>
                        <td className="px-5 py-4 text-stone-500">{new Date(c.lastOrderDate).toLocaleDateString()}</td>
                        <td className="px-5 py-4 text-right">
                          <a
                            href={`https://wa.me/91${c.phone}?text=${encodeURIComponent(`Hi ${c.name}! ${broadcastSpecial}\nOrder directly here: https://${CUSTOMER_DOMAIN}/kitchen/${activeKitchen.id}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-emerald-600 text-emerald-50" />
                            <span>WhatsApp Offer</span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ACTIVE TIFFIN PASSES & MEAL SUBSCRIBERS CRM */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">🍱</span>
                  <h3 className="font-black text-base text-stone-900">
                    Weekly &amp; Monthly Tiffin Subscribers CRM
                  </h3>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Manage prepaid meal passes (7-Day Office Lunch &amp; 30-Day Ghar Ka Khana). Track days remaining and send daily menu WhatsApp check-ins.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-xl text-xs font-black">
                  {tiffinSubscribers.filter(s => s.status === 'active').length} Active Passes
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Subscriber</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Pass Tier</th>
                    <th className="px-4 py-3">Delivery Slot</th>
                    <th className="px-4 py-3">Remaining Meals</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {tiffinSubscribers.map(sub => (
                    <tr key={sub.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-stone-900">
                        {sub.customerName}
                        <div className="text-[10px] text-stone-400 font-normal line-clamp-1">{sub.deliveryAddress}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-stone-600">+91 {sub.customerPhone}</td>
                      <td className="px-4 py-3.5 font-bold text-orange-800">{sub.planName}</td>
                      <td className="px-4 py-3.5 font-medium text-stone-600">{sub.deliveryTimeSlot || 'Lunch (1:00 PM)'}</td>
                      <td className="px-4 py-3.5">
                        <span className="font-black text-stone-900">{sub.remainingMeals ?? sub.daysRemaining}</span>
                        <span className="text-stone-400"> / {sub.totalMeals ?? sub.daysRemaining} meals</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            sub.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : sub.status === 'paused'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleDispatchTiffinMeal(sub.id)}
                          disabled={(sub.remainingMeals ?? sub.daysRemaining) <= 0 || sub.status !== 'active'}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white font-bold text-xs transition-colors cursor-pointer"
                          title="Deduct 1 delivered meal"
                        >
                          <span>Dispatch Meal</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleTiffinStatus(sub.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
                          title="Pause or Resume pass"
                        >
                          <span>{sub.status === 'active' ? 'Pause' : 'Resume'}</span>
                        </button>

                        <a
                          href={`https://wa.me/91${sub.customerPhone}?text=${encodeURIComponent(`Hi ${sub.customerName}! Here is today's fresh thali menu from ${activeKitchen.name}.\n\nYou have ${sub.remainingMeals ?? sub.daysRemaining} meals remaining on your ${sub.planName}.\nReply 'SKIP' if you are traveling today and we will extend your pass validity!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors"
                          title="WhatsApp Menu / Skip check-in"
                        >
                          <MessageCircle className="w-3 h-3 fill-emerald-600 text-emerald-50" />
                          <span>WhatsApp</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Daily Z-Report & Sales Closing */}
      {activeTab === 'reports' && activeKitchen && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <Receipt className="w-6 h-6 text-purple-600" />
                  <h2 className="text-xl font-black text-stone-900">
                    Daily Z-Report &amp; Sales Closing
                  </h2>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Reconciliation for <strong>{activeKitchen.name}</strong> · {dailyReport.dateFormatted}
                </p>
              </div>

              <div className="flex items-center flex-wrap gap-2">
                <button
                  type="button"
                  onClick={sendZReportToWhatsApp}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  title="Send summary to your registered WhatsApp phone"
                >
                  <MessageCircle className="w-4 h-4 fill-emerald-600 text-white" />
                  <span>Send Z-Report to WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                  title="Print paper copy of closing report"
                >
                  <Printer className="w-4 h-4 text-stone-600" />
                  <span>Print Shift Sheet</span>
                </button>

                <button
                  type="button"
                  onClick={exportZReportCSV}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                  title="Download CSV for accounting"
                >
                  <Download className="w-4 h-4 text-stone-600" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-[#fdfbf7] border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="text-xs text-stone-500 font-semibold flex items-center justify-between">
                  <span>Gross Sales</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-stone-900">₹{dailyReport.grossSales}</div>
                <p className="text-[10px] text-stone-400">Total order billings today</p>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 space-y-1">
                <div className="text-xs text-emerald-800 font-semibold flex items-center justify-between">
                  <span>UPI Collections</span>
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-900">₹{dailyReport.upiSales}</div>
                <p className="text-[10px] text-emerald-700 font-medium">Direct to {activeKitchen.upiId}</p>
              </div>

              <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-4 space-y-1">
                <div className="text-xs text-amber-800 font-semibold flex items-center justify-between">
                  <span>Cash on Delivery</span>
                  <CreditCard className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-black text-amber-900">₹{dailyReport.cashSales}</div>
                <p className="text-[10px] text-amber-700 font-medium">Cash to collect from riders</p>
              </div>

              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="text-xs text-stone-500 font-semibold flex items-center justify-between">
                  <span>Orders Volume</span>
                  <UtensilsCrossed className="w-4 h-4 text-stone-600" />
                </div>
                <div className="text-2xl font-black text-stone-900">{dailyReport.orderCount}</div>
                <p className="text-[10px] text-stone-500">
                  {dailyReport.fulfilled} delivered · {dailyReport.pending} in-kitchen
                </p>
              </div>
            </div>

            {/* Top Selling Dishes Table */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Today&apos;s Bestselling Dishes</span>
              </h3>

              {dailyReport.topItems.length === 0 ? (
                <div className="p-6 bg-stone-50 rounded-2xl text-center text-xs text-stone-500">
                  No order items recorded today yet.
                </div>
              ) : (
                <div className="border border-stone-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-50 text-stone-600 font-bold border-b border-stone-200">
                      <tr>
                        <th className="py-2.5 px-4">Dish Name</th>
                        <th className="py-2.5 px-4 text-center">Portions Sold</th>
                        <th className="py-2.5 px-4 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {dailyReport.topItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-stone-50/50">
                          <td className="py-2.5 px-4 font-bold text-stone-900">
                            #{idx + 1} {item.name}
                          </td>
                          <td className="py-2.5 px-4 text-center font-semibold text-stone-700">
                            {item.qty} portions
                          </td>
                          <td className="py-2.5 px-4 text-right font-black text-emerald-700">
                            ₹{item.revenue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* End of Day Shift Closing Checklist */}
            <div className="bg-[#fcfaf7] border border-amber-200/80 rounded-2xl p-4 text-xs space-y-2">
              <h4 className="font-black text-stone-900">Shift Closing &amp; Cash Reconciliation Checklist</h4>
              <ul className="space-y-1.5 text-stone-600 pl-4 list-disc">
                <li>Verify Cash Drawer total matches Cash on Delivery (₹{dailyReport.cashSales}).</li>
                <li>Check UPI app statement against online collections (₹{dailyReport.upiSales}).</li>
                <li>Tap <strong>Send Z-Report to WhatsApp</strong> to store a permanent timestamped backup.</li>
                <li>Turn toggle to <strong>Kitchen Closed</strong> before ending shift.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Transparent Karma Ranking Algorithm Breakdown */}
      {activeTab === 'ranking' && ranking && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6 max-w-3xl mx-auto">
          <div className="border-b border-stone-100 pb-4">
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-orange-600" />
              <div>
                <h2 className="text-xl font-black text-stone-900">
                  Your Kitchen Karma & Search Visibility Engine
                </h2>
                <p className="text-xs text-stone-500">
                  100% Transparent algorithm. Better metrics move you higher in search rankings.
                </p>
              </div>
            </div>
          </div>

          {/* Current Score Spotlight */}
          <div className="bg-gradient-to-br from-orange-50 via-[#fdfbf7] to-amber-50 border-2 border-orange-200 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-800">
                Current Visibility Ranking
              </span>
              <div className="text-3xl font-black text-orange-700 mt-1">
                {ranking.visibilityScore}/100 Karma Points
              </div>
              <p className="text-xs text-stone-600 mt-0.5">
                Current Tier: <strong className="text-stone-900">{ranking.rankTier}</strong>
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-stone-500 block">Fulfillment Reliability</span>
              <span className="text-2xl font-black text-emerald-700">{ranking.fulfillmentRate}%</span>
            </div>
          </div>

          {/* Transparent Factors Grid */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-stone-900">
              The 5 Transparent Factors Powering Your Rank:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                <span className="font-bold text-stone-900">1. Tenure of Subscription (Loyalty)</span>
                <p className="text-stone-600">
                  Active for <strong>{ranking.tenureMonths} Months</strong>. Loyal kitchens earn up to +15 bonus points that elevate their listing.
                </p>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                <span className="font-bold text-stone-900">2. Orders Fulfilled vs Rejected</span>
                <p className="text-stone-600">
                  <strong>{ranking.ordersFulfilled} Fulfilled</strong> vs <strong>{ranking.ordersRejected} Rejected</strong> ({ranking.fulfillmentRate}%). Keeping rejections below 3% grants maximum points (+25 pts).
                </p>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                <span className="font-bold text-stone-900">3. Customer Feedback & Ratings</span>
                <p className="text-stone-600">
                  Average <strong>{ranking.customerRating}★</strong> over <strong>{ranking.ratingCount} Customer Reviews</strong>. Authentic 5-star dishes push your kitchen into the Top Bharat Tier.
                </p>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                <span className="font-bold text-stone-900">4. Order Popularity & Volume</span>
                <p className="text-stone-600">
                  Total <strong>{ranking.totalOrdersCompleted} Completed Orders</strong>. Popular, highly demanded kitchens receive priority placement in city feeds.
                </p>
              </div>
            </div>

            {/* Overdue rule explanation */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 space-y-1">
              <span className="font-extrabold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-700" />
                <span>5. Timely ₹201/mo Fee Payment (Due Date Protection)</span>
              </span>
              <p className="text-amber-900 leading-relaxed">
                Paying your ₹201 monthly listing fee before or on the due date ({formattedDueDate}) preserves your position. Missing the due date applies a severe penalty (-35 to -75 pts), immediately demoting your store to the bottom.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Subscription & Plan (₹501 Setup + ₹201/mo) */}
      {activeTab === 'subscription' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6 max-w-2xl mx-auto">
          <div className="border-b border-stone-100 pb-4">
            <h2 className="text-xl font-black text-stone-900">
              Bharat Cloud Kitchen Pass (₹201/Month)
            </h2>
            <p className="text-xs text-stone-500">
              ₹501 Onboarding Setup Fee + ₹201/Month Flat Active Listing Fee. 0% Commission on food orders forever.
            </p>
          </div>

          {renewSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Payment received! ₹201 pass renewed for +30 days. Full search visibility score restored!
              </span>
            </div>
          )}

          <div className="bg-[#f5ede3] border border-stone-300 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-800">
                  Monthly Subscription
                </span>
                <h3 className="text-2xl font-black text-stone-900 mt-1">
                  Active Listing Pass
                </h3>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black text-orange-700">₹201</span>
                <span className="text-xs text-stone-500">/mo</span>
              </div>
            </div>

            <div className="text-xs text-stone-600 space-y-1 border-t border-stone-200/80 pt-3">
              <div>Next Due Date: <strong className="text-stone-900">{formattedDueDate}</strong></div>
              <div>Status: <span className="font-bold text-emerald-700 uppercase">{activeKitchen.subscriptionStatus}</span></div>
              <div>Onboarding Fee (₹501): <span className="font-bold text-emerald-700">PAID & VERIFIED</span></div>
              <div>Linked Auto-Pay UPI VPA: <span className="font-mono text-stone-800 font-bold">{activeKitchen.upiId}</span></div>
            </div>

            <button
              onClick={handleRenewSubscription}
              disabled={renewing}
              className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4 text-orange-400" />
              <span>{renewing ? 'Processing Direct UPI...' : 'Renew Now (Pay ₹201 via UPI)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: Self-Delivery Radius & Pinpoint Location */}
      {activeTab === 'delivery' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-orange-600" />
                  <h2 className="font-black text-lg text-stone-900">Self-Delivery Boundary & Pinpoint Location</h2>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Define your exact kitchen coordinates and delivery reach. Customers outside your delivery radius will never see your kitchen.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCaptureKitchenGPS}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-bold border border-orange-200 transition-colors"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Auto-Detect Live GPS</span>
              </button>
            </div>

            {deliverySaveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Delivery boundaries and pinpoint coordinates saved successfully! Customer feed updated.</span>
              </div>
            )}

            <form onSubmit={handleSaveDeliverySettings} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Kitchen Latitude (GPS)</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={kitchenLat}
                    onChange={e => setKitchenLat(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full p-2.5 text-xs font-mono border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none bg-stone-50"
                  />
                  <p className="text-[10px] text-stone-400 mt-1">e.g. 28.6083 for Mayur Vihar / Delhi NCR</p>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Kitchen Longitude (GPS)</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={kitchenLng}
                    onChange={e => setKitchenLng(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full p-2.5 text-xs font-mono border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none bg-stone-50"
                  />
                  <p className="text-[10px] text-stone-400 mt-1">e.g. 77.2954 for Mayur Vihar / Delhi NCR</p>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Self-Delivery Radius: <span className="text-orange-600 font-black text-sm">{deliveryRadius} km</span>
                  </label>
                  <div className="flex items-center gap-3 mt-1.5">
                    <input
                      type="range"
                      min="1.0"
                      max="20.0"
                      step="0.5"
                      value={deliveryRadius}
                      onChange={e => setDeliveryRadius(parseFloat(e.target.value) || 1)}
                      className="w-full accent-orange-600 cursor-pointer"
                    />
                    <input
                      type="number"
                      min="1.0"
                      max="25.0"
                      step="0.5"
                      value={deliveryRadius}
                      onChange={e => setDeliveryRadius(parseFloat(e.target.value) || 1)}
                      className="w-16 p-1.5 text-xs font-bold border border-stone-300 rounded-lg text-center"
                    />
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">Recommended: 5 to 8 km for hot self-delivery</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                <div className="flex items-center gap-2 text-stone-600 text-[11px]">
                  <Info className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>The backend calculates distance using the Haversine formula. Cost to you: ₹0.</span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={getGoogleMapsPinUrl(kitchenLat, kitchenLng, activeKitchen.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                    <span>Verify Pin in Google Maps</span>
                  </a>

                  <button
                    type="submit"
                    disabled={savingDelivery}
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:bg-stone-400 text-white rounded-xl font-bold transition-all shadow-xs"
                  >
                    {savingDelivery ? 'Saving Settings...' : 'Save Delivery & Coordinates'}
                  </button>
                </div>
              </div>
            </form>

            {/* Free Map Preview */}
            <div className="mt-4 rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
              <div className="p-3 bg-stone-50 border-b border-stone-200 flex items-center justify-between text-xs font-semibold text-stone-700">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-600" />
                  Live OpenStreetMap Preview (Zero Cost Embedded Map)
                </span>
                <span className="text-[11px] font-mono text-stone-500">
                  {kitchenLat.toFixed(4)}, {kitchenLng.toFixed(4)}
                </span>
              </div>
              <iframe
                title="Kitchen OpenStreetMap Preview"
                src={getFreeOpenStreetMapEmbedUrl(kitchenLat, kitchenLng, 14)}
                className="w-full h-56 border-0"
                loading="lazy"
              />
            </div>
          </div>

          {/* Government FoSCoS FSSAI Registry Validation Section */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-black text-lg text-stone-900">FSSAI Govt Registry Verification</h3>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  License #{activeKitchen.fssaiNumber} is validated against Government Food Safety Records.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                    activeKitchen.fssaiStatus === 'verified'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  FSSAI {activeKitchen.fssaiStatus}
                </span>

                <button
                  type="button"
                  onClick={handleVerifyGovtFSSAI}
                  disabled={verifyingGovtFssai}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white text-xs font-bold transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${verifyingGovtFssai ? 'animate-spin' : ''}`} />
                  <span>{verifyingGovtFssai ? 'Validating...' : 'Re-verify with Govt'}</span>
                </button>
              </div>
            </div>

            {govtFssaiMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  govtFssaiMsg.ok
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {govtFssaiMsg.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{govtFssaiMsg.msg}</span>
              </div>
            )}

            {activeKitchen.fssaiGovtRecord ? (
              <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-stone-800 border-b border-stone-200 pb-2">
                  <span className="text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Official FoSCoS Government Certificate
                  </span>
                  <a
                    href="https://foscos.fssai.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-stone-500 hover:text-stone-800 inline-flex items-center gap-1 font-normal text-[11px]"
                  >
                    <span>Verify at foscos.fssai.gov.in</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">Registered Legal Entity</span>
                    <span className="font-bold text-stone-900">{activeKitchen.fssaiGovtRecord.legalEntityName}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">FBO Category</span>
                    <span className="font-semibold text-stone-800">{activeKitchen.fssaiGovtRecord.fboCategory}</span>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">Registered Premises Address</span>
                    <span className="font-semibold text-stone-800">{activeKitchen.fssaiGovtRecord.registeredPremisesAddress}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">State Authority</span>
                    <span className="font-semibold text-stone-800">{activeKitchen.fssaiGovtRecord.issuingAuthority}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">Validity Period</span>
                    <span className="font-bold text-emerald-800">Valid until {activeKitchen.fssaiGovtRecord.expiryDate}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">No FoSCoS Government Record linked yet.</span>
                  Click "Re-verify with Govt" to run the background validation against the national FSSAI register.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add New Dish Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-base text-stone-900">Add New Dish to Menu</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMenuItem} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Dish Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Shahi Paneer with 4 Tawa Phulkas"
                  value={newItemName}
                  onChange={e => setNewItemName(e.target.value)}
                  required
                  className="w-full p-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    placeholder="180"
                    value={newItemPrice}
                    onChange={e => setNewItemPrice(e.target.value)}
                    required
                    className="w-full p-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Category *</label>
                  <select
                    value={newItemCategory}
                    onChange={e => setNewItemCategory(e.target.value as MenuItem['category'])}
                    className="w-full p-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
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
                <label className="block font-bold text-stone-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Fresh ingredients, cooking style, portion details..."
                  value={newItemDesc}
                  onChange={e => setNewItemDesc(e.target.value)}
                  className="w-full p-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Prep Time (Mins)</label>
                  <input
                    type="number"
                    placeholder="20"
                    value={newItemPrepTime}
                    onChange={e => setNewItemPrepTime(e.target.value)}
                    className="w-full p-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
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
                  <label htmlFor="modalVeg" className="font-bold text-stone-800 cursor-pointer">
                    Vegetarian Dish
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Photo Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newItemImage}
                  onChange={e => setNewItemImage(e.target.value)}
                  className="w-full p-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-stone-600 hover:bg-stone-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow"
                >
                  Save & Publish Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* KOT & DELIVERY RECEIPT MODAL */}
      {selectedKotOrder && activeKitchen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-stone-900 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-orange-600" />
                <h3 className="font-black text-sm">Kitchen Order Ticket (KOT)</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKotOrder(null)}
                className="text-stone-400 hover:text-stone-700 text-xs font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Thermal / Paper Ticket Preview */}
            <div id="kot-ticket" className="bg-[#fffefb] border border-dashed border-stone-400 p-4 rounded-xl font-mono text-xs space-y-3">
              <div className="text-center space-y-0.5 border-b border-dashed border-stone-300 pb-2">
                <h4 className="font-black text-sm uppercase">{activeKitchen.name}</h4>
                <p className="text-[10px] text-stone-500">FSSAI Lic: {activeKitchen.fssaiNumber}</p>
                <p className="text-[10px] text-stone-500">{new Date(selectedKotOrder.createdAt).toLocaleString()}</p>
              </div>

              <div className="space-y-0.5 border-b border-dashed border-stone-300 pb-2 text-[11px]">
                <div className="font-bold">ORDER ID: #{selectedKotOrder.id}</div>
                <div>Customer: {selectedKotOrder.customerName}</div>
                <div>Phone: +91 {selectedKotOrder.customerPhone}</div>
                <div className="text-[10px] text-stone-600 pt-0.5">Address: {selectedKotOrder.deliveryAddress}</div>
              </div>

              <div className="space-y-1 border-b border-dashed border-stone-300 pb-2 text-[11px]">
                <div className="font-bold text-[10px] text-stone-400 uppercase">Items:</div>
                {selectedKotOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between font-bold">
                    <span>{item.quantity}x {item.name}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between font-black text-xs pt-1">
                <span>TOTAL AMOUNT:</span>
                <span>₹{selectedKotOrder.grandTotal}</span>
              </div>
              <div className="text-[10px] text-center text-stone-500 pt-0.5">
                Payment: {selectedKotOrder.paymentMethod}
              </div>

              {/* Dynamic NPCI UPI QR Code */}
              <div className="text-center space-y-1.5 border-t border-dashed border-stone-300 pt-2 pb-1">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-800">
                  Scan &amp; Pay via Any UPI App
                </div>
                <div className="flex justify-center py-1">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=0&data=${encodeURIComponent(
                      `upi://pay?pa=${activeKitchen.upiId || '9876543210@upi'}&pn=${encodeURIComponent(activeKitchen.name)}&am=${selectedKotOrder.grandTotal}&cu=INR&tn=${encodeURIComponent(`Order #${selectedKotOrder.id}`)}`
                    )}`}
                    alt="UPI Payment QR Code"
                    className="w-28 h-28 border border-stone-400 rounded-md p-1 bg-white mx-auto"
                  />
                </div>
                <div className="text-[10px] font-bold text-stone-900">
                  Bill Total: <span className="font-black">₹{selectedKotOrder.grandTotal}</span>
                </div>
                <div className="text-[9px] text-stone-600 font-mono">
                  UPI VPA: {activeKitchen.upiId || '9876543210@upi'}
                </div>
                <div className="text-[8px] text-stone-400">
                  Accepts GPay · PhonePe · Paytm · BHIM
                </div>
              </div>
            </div>

            {/* Quick UPI ID Update */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-2.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-stone-700">
                <span>Receiving UPI ID:</span>
                {upiSaveSuccess && <span className="text-emerald-600 font-bold">✓ Saved!</span>}
              </div>
              <form onSubmit={handleSaveCustomUpi} className="flex gap-1.5">
                <input
                  type="text"
                  value={customUpiId || activeKitchen.upiId}
                  onChange={(e) => setCustomUpiId(e.target.value)}
                  placeholder="e.g. mobile@upi"
                  className="flex-1 px-2.5 py-1 text-xs border rounded-lg font-mono focus:ring-1 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  disabled={savingUpi}
                  className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold"
                >
                  {savingUpi ? '...' : 'Save'}
                </button>
              </form>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Ticket</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedKotOrder(null)}
                className="py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELIVERY RIDER DISPATCH SLIP MODAL */}
      {riderOrder && activeKitchen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-stone-900 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-sky-600" />
                <h3 className="font-black text-sm">Dispatch Task to Delivery Rider</h3>
              </div>
              <button
                type="button"
                onClick={() => setRiderOrder(null)}
                className="text-stone-400 hover:text-stone-700 text-xs font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-xs font-mono space-y-2.5 text-sky-950">
              <div className="flex items-center justify-between font-bold border-b border-sky-200 pb-2">
                <span>TASK: ORDER #{riderOrder.id}</span>
                <span className="text-emerald-700 font-black">COLLECT: ₹{riderOrder.grandTotal}</span>
              </div>
              <div>
                <span className="font-bold text-sky-900">Pickup Kitchen:</span> {activeKitchen.name} ({activeKitchen.phone})
                <div className="text-[11px] text-sky-800">{activeKitchen.address}</div>
              </div>
              <div>
                <span className="font-bold text-sky-900">Drop Customer:</span> {riderOrder.customerName} (+91 {riderOrder.customerPhone})
                <div className="text-[11px] text-sky-800">{riderOrder.deliveryAddress}</div>
              </div>
              <div className="pt-1 text-[11px] text-sky-700">
                Payment: <strong>{riderOrder.paymentMethod}</strong>
              </div>
            </div>

            {/* Hyperlocal Live Rider Radar Broadcast Link */}
            <div className="bg-sky-100/70 border border-sky-300 rounded-2xl p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-sky-950 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>Rider Live GPS Radar Console</span>
                </div>
                <div className="text-[10px] text-sky-700">Rider taps this to broadcast live phone GPS on map</div>
              </div>
              <a
                href={`${getCustomerUrl()}/track/${riderOrder.id}?mode=rider`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded-xl text-xs font-black shadow-xs transition-colors shrink-0"
              >
                Open Radar
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(generateRiderDispatchText(riderOrder))}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setRiderOrder(null)}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send to Rider via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(generateRiderDispatchText(riderOrder));
                  setCopiedRiderInfo(true);
                  setTimeout(() => setCopiedRiderInfo(false), 2500);
                }}
                className="py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedRiderInfo ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedRiderInfo ? 'Copied!' : 'Copy Task Details'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTOMATED WHATSAPP STATUS DISPATCH MODAL */}
      {statusAlertInfo && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-stone-900 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 fill-emerald-600" />
                </div>
                <div>
                  <h3 className="font-black text-sm">Notify Customer on WhatsApp</h3>
                  <p className="text-[10px] text-stone-500">Order #{statusAlertInfo.order.id} status updated</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatusAlertInfo(null)}
                className="text-stone-400 hover:text-stone-700 text-xs font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-stone-600">
                Send this real-time progress update to <strong>{statusAlertInfo.order.customerName}</strong>:
              </p>
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 text-[11px] font-mono text-emerald-950 whitespace-pre-wrap leading-relaxed">
                {statusAlertInfo.message}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <a
                href={statusAlertInfo.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setStatusAlertInfo(null)}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send WhatsApp Alert</span>
              </a>
              <button
                type="button"
                onClick={() => setStatusAlertInfo(null)}
                className="py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PWA FULL-SCREEN TABLET KDS (KITCHEN DISPLAY SYSTEM) */}
      {kdsMode && activeKitchen && (
        <div className="fixed inset-0 z-50 bg-stone-950 text-white flex flex-col p-4 sm:p-6 overflow-hidden select-none">
          {/* Top Bar for Wall-Mounted Screens */}
          <div className="flex items-center justify-between pb-4 border-b border-stone-800 shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-orange-600 flex items-center justify-center font-black text-lg shadow-md">
                👨‍🍳
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-black text-lg tracking-tight text-white">{activeKitchen.name}</h1>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-600 text-white px-2 py-0.5 rounded-md">
                    Tablet KDS
                  </span>
                </div>
                <div className="text-xs text-stone-400 font-mono">
                  Live Station Clock: <span className="font-bold text-white">{currentTime}</span>
                </div>
              </div>
            </div>

            {/* Quick Station Stats */}
            <div className="hidden md:flex items-center gap-3">
              <div className="bg-stone-900 border border-stone-800 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                <span className="font-bold text-stone-300">New Orders:</span>
                <span className="font-black text-amber-400">{orders.filter(o => o.status === 'placed').length}</span>
              </div>
              <div className="bg-stone-900 border border-stone-800 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
                <span className="font-bold text-stone-300">Cooking:</span>
                <span className="font-black text-orange-400">{orders.filter(o => o.status === 'preparing').length}</span>
              </div>
              <div className="bg-stone-900 border border-stone-800 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="font-bold text-stone-300">Ready/Out:</span>
                <span className="font-black text-emerald-400">{orders.filter(o => o.status === 'ready' || o.status === 'out_for_delivery').length}</span>
              </div>
            </div>

            {/* KDS Control Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleRushMode}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                  activeKitchen.extraPrepMinutes && activeKitchen.extraPrepMinutes > 0
                    ? 'bg-amber-500 text-stone-950 border-amber-400 font-black animate-pulse'
                    : 'bg-stone-900 border-stone-700 text-stone-300 hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5 inline mr-1" />
                {activeKitchen.extraPrepMinutes && activeKitchen.extraPrepMinutes > 0 ? 'Rush +15m ON' : '+15m Rush'}
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-xl text-xs font-bold transition-colors border ${
                  soundEnabled
                    ? 'bg-emerald-950/80 border-emerald-600 text-emerald-400'
                    : 'bg-stone-900 border-stone-700 text-stone-400'
                }`}
                title={soundEnabled ? 'Kitchen Bell is ACTIVE' : 'Kitchen Bell is MUTED'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setVoiceAlertsEnabled(!voiceAlertsEnabled)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-colors border ${
                  voiceAlertsEnabled
                    ? 'bg-amber-950/80 border-amber-600 text-amber-300'
                    : 'bg-stone-900 border-stone-700 text-stone-500'
                }`}
                title={voiceAlertsEnabled ? 'AI Voice Alerts ACTIVE' : 'AI Voice Alerts MUTED'}
              >
                🗣️ {voiceAlertsEnabled ? (voiceLanguage === 'hi-IN' ? 'HI Voice' : 'EN Voice') : 'Off'}
              </button>

              <button
                type="button"
                onClick={() => setKdsMode(false)}
                className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-black transition-colors flex items-center gap-1.5 border border-stone-700"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit KDS</span>
              </button>
            </div>
          </div>

          {/* Kanban Columns */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 overflow-hidden">
            {/* COLUMN 1: NEW / INCOMING */}
            <div className="flex flex-col bg-stone-900/90 rounded-2xl border border-stone-800 overflow-hidden">
              <div className="p-3.5 bg-amber-950/60 border-b border-amber-900/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                  <span className="font-black text-sm uppercase tracking-wide text-amber-300">1. Incoming / New Orders</span>
                </div>
                <span className="font-mono text-xs font-black bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                  {orders.filter(o => o.status === 'placed').length}
                </span>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {orders.filter(o => o.status === 'placed').length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-600 space-y-1">
                    <CheckCircle2 className="w-8 h-8 text-stone-700" />
                    <p className="text-xs font-bold">All clear! No orders waiting.</p>
                  </div>
                ) : (
                  orders.filter(o => o.status === 'placed').map(order => (
                    <div key={order.id} className="bg-stone-950 rounded-2xl p-4 border-2 border-amber-500/60 shadow-lg space-y-3">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                        <span className="font-mono font-black text-base text-amber-400">#{order.id}</span>
                        <span className="text-xs font-bold text-stone-400">
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="text-xs text-stone-300">
                        <div className="font-bold text-white">{order.customerName}</div>
                        <div className="text-stone-400 font-mono text-[11px]">+91 {order.customerPhone}</div>
                      </div>

                      <div className="space-y-1.5 py-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-xs space-y-0.5">
                            <div className="flex justify-between font-bold text-white">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="text-stone-400">₹{item.price * item.quantity}</span>
                            </div>
                            {item.selectedOptions && item.selectedOptions.length > 0 && (
                              <div className="text-[10px] text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40 font-mono">
                                ⚙️ {item.selectedOptions.join(' · ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(order.id, 'preparing')}
                          className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5"
                        >
                          <span>Accept & Cook 🍳</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedKotOrder(order)}
                          className="px-3 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-bold"
                          title="Print KOT"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 2: COOKING IN PROGRESS */}
            <div className="flex flex-col bg-stone-900/90 rounded-2xl border border-stone-800 overflow-hidden">
              <div className="p-3.5 bg-orange-950/60 border-b border-orange-900/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
                  <span className="font-black text-sm uppercase tracking-wide text-orange-300">2. In The Kitchen (Cooking)</span>
                </div>
                <span className="font-mono text-xs font-black bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded-full">
                  {orders.filter(o => o.status === 'preparing').length}
                </span>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {orders.filter(o => o.status === 'preparing').length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-600 space-y-1">
                    <ChefHat className="w-8 h-8 text-stone-700" />
                    <p className="text-xs font-bold">Kitchen is clear.</p>
                  </div>
                ) : (
                  orders.filter(o => o.status === 'preparing').map(order => (
                    <div key={order.id} className="bg-stone-950 rounded-2xl p-4 border border-orange-500/40 shadow-lg space-y-3">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                        <span className="font-mono font-black text-base text-orange-400">#{order.id}</span>
                        <span className="text-[11px] font-black text-orange-300 bg-orange-950/80 px-2 py-0.5 rounded-full border border-orange-800">
                          COOKING 🔥
                        </span>
                      </div>

                      <div className="space-y-1.5 py-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-xs space-y-0.5">
                            <div className="flex justify-between font-bold text-white">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="text-stone-400">₹{item.price * item.quantity}</span>
                            </div>
                            {item.selectedOptions && item.selectedOptions.length > 0 && (
                              <div className="text-[10px] text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40 font-mono">
                                ⚙️ {item.selectedOptions.join(' · ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(order.id, 'ready')}
                          className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5"
                        >
                          <span>Mark Ready For Pickup 📦</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedKotOrder(order)}
                          className="px-3 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-bold"
                          title="Print KOT"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 3: READY & OUT FOR DELIVERY */}
            <div className="flex flex-col bg-stone-900/90 rounded-2xl border border-stone-800 overflow-hidden">
              <div className="p-3.5 bg-emerald-950/60 border-b border-emerald-900/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="font-black text-sm uppercase tracking-wide text-emerald-300">3. Ready / Dispatched</span>
                </div>
                <span className="font-mono text-xs font-black bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">
                  {orders.filter(o => o.status === 'ready' || o.status === 'out_for_delivery').length}
                </span>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {orders.filter(o => o.status === 'ready' || o.status === 'out_for_delivery').length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-600 space-y-1">
                    <Truck className="w-8 h-8 text-stone-700" />
                    <p className="text-xs font-bold">No orders out for delivery right now.</p>
                  </div>
                ) : (
                  orders.filter(o => o.status === 'ready' || o.status === 'out_for_delivery').map(order => (
                    <div key={order.id} className="bg-stone-950 rounded-2xl p-4 border border-emerald-500/40 shadow-lg space-y-3">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                        <span className="font-mono font-black text-base text-emerald-400">#{order.id}</span>
                        <span className="text-[10px] font-black uppercase text-sky-300 bg-sky-950/80 px-2 py-0.5 rounded-full border border-sky-800">
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="text-xs text-stone-300">
                        <div className="font-bold text-white">{order.customerName} (+91 {order.customerPhone})</div>
                        <div className="text-stone-400 line-clamp-1">{order.deliveryAddress}</div>
                      </div>

                      <div className="pt-2 flex flex-col gap-2">
                        {order.status === 'ready' && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateOrderStatus(order.id, 'out_for_delivery')}
                              className="flex-1 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-black uppercase tracking-wider"
                            >
                              Dispatch Out 🛵
                            </button>
                            <button
                              type="button"
                              onClick={() => setRiderOrder(order)}
                              className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-sky-400 rounded-xl text-xs font-bold"
                              title="Rider Task"
                            >
                              <Truck className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        {order.status === 'out_for_delivery' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateOrderStatus(order.id, 'delivered')}
                            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md"
                          >
                            Mark Delivered & Complete ✓
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B2B GST TAX INVOICE MODAL */}
      {gstInvoiceOrder && (
        <GstInvoiceModal
          order={gstInvoiceOrder}
          kitchen={activeKitchen || undefined}
          onClose={() => setGstInvoiceOrder(null)}
        />
      )}
    </div>
  );
}
