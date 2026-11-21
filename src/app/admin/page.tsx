'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Bot,
  Send,
  Users,
  CreditCard,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Search,
  ExternalLink,
  Sliders,
  Check,
  X,
  Phone,
  MapPin,
  Calendar,
  Lock,
  ArrowRight,
  LogOut,
  HelpCircle,
  Download
} from 'lucide-react';
import {
  Kitchen,
  Order,
  SubscriptionRecord,
  TelegramConfig,
  AIAgentAuditLog,
  PlatformStats
} from '@/types';
import { getCustomerUrl } from '@/lib/domains';

export default function AdminConsolePage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [kitchens, setKitchens] = useState<Kitchen[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [aiLogs, setAiLogs] = useState<AIAgentAuditLog[]>([]);
  const [telegramConfig, setTelegramConfig] = useState<TelegramConfig>({
    botToken: '',
    chatId: '',
    isEnabled: false,
  });

  const [activeTab, setActiveTab] = useState<'copilot' | 'kitchens' | 'subscriptions' | 'ai' | 'telegram' | 'orders'>('copilot');
  const [kitchenFilter, setKitchenFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // AI Copilot State
  const [copilotPrompt, setCopilotPrompt] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState<Array<{
    id: string;
    sender: 'founder' | 'copilot';
    text: string;
    timestamp: string;
    changes?: any;
    action?: string;
  }>>([
    {
      id: 'welcome',
      sender: 'copilot',
      text: 'Namaste Founder! I am your Super Admin AI Copilot. I can manage, update, and modify the platform code, database, fee settings, FSSAI approvals, and ranking algorithms for you. How can I assist you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);

  const [runningSweep, setRunningSweep] = useState(false);
  const [sweepFeedback, setSweepFeedback] = useState<string | null>(null);

  // Telegram test state
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [telegramStatusMsg, setTelegramStatusMsg] = useState<{ ok: boolean; msg: string } | null>(null);

  // Rejection modal
  const [rejectingKitchenId, setRejectingKitchenId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadData = async () => {
    try {
      const [statsRes, kitchensRes, ordersRes, subsRes, logsRes, tgRes] = await Promise.all([
        fetch('/api/stats').then(r => r.json()),
        fetch('/api/kitchens').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
        fetch('/api/subscriptions').then(r => r.json()),
        fetch('/api/ai-agent').then(r => r.json()),
        fetch('/api/telegram').then(r => r.json()),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (kitchensRes.success) setKitchens(kitchensRes.data);
      if (ordersRes.success) setOrders(ordersRes.data);
      if (subsRes.success) setSubscriptions(subsRes.data);
      if (logsRes.success) setAiLogs(logsRes.data);
      if (tgRes.success) setTelegramConfig(tgRes.data);
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    // Verify token
    fetch('/api/auth/admin', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) {
          localStorage.removeItem('admin_token');
          router.push('/admin/login');
        } else {
          setAuthChecking(false);
          loadData();
        }
      })
      .catch(() => {
        router.push('/admin/login');
      });

    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem('admin_token');
    await fetch('/api/auth/admin', { method: 'DELETE' });
    router.push('/admin/login');
  };

  // Super Admin AI Platform Copilot Execution
  const handleExecuteCopilot = async (overridePrompt?: string) => {
    const textToSend = overridePrompt || copilotPrompt;
    if (!textToSend.trim() || copilotLoading) return;

    const token = localStorage.getItem('admin_token') || '';
    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'founder' as const,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCopilotMessages(prev => [...prev, userMsg]);
    setCopilotPrompt('');
    setCopilotLoading(true);

    try {
      const res = await fetch('/api/admin/ai-copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: textToSend }),
      });

      const data = await res.json();
      if (data.success) {
        setCopilotMessages(prev => [
          ...prev,
          {
            id: 'copilot-' + Date.now(),
            sender: 'copilot' as const,
            text: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            changes: data.changes,
            action: data.action,
          },
        ]);
        loadData(); // Sync live platform data
      } else {
        setCopilotMessages(prev => [
          ...prev,
          {
            id: 'err-' + Date.now(),
            sender: 'copilot' as const,
            text: '⚠️ Error executing command: ' + (data.error || 'Unknown failure'),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err: unknown) {
      setCopilotMessages(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          sender: 'copilot' as const,
          text: 'Network error executing copilot instruction: ' + (err instanceof Error ? err.message : 'Unknown'),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setCopilotLoading(false);
    }
  };

  // Trigger Autonomous AI Sweep
  const triggerAutonomousSweep = async () => {
    setRunningSweep(true);
    setSweepFeedback(null);
    try {
      const res = await fetch('/api/ai-agent', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSweepFeedback(`AI Sweep Complete: Executed ${data.result.tasksExecuted} agent routines. ${data.result.warningsDetected} issues handled.`);
        loadData();
      }
    } catch (err: unknown) {
      setSweepFeedback('Sweep failed: ' + (err instanceof Error ? err.message : 'Unknown'));
    } finally {
      setRunningSweep(false);
    }
  };

  // Approve Kitchen FSSAI
  const handleApproveKitchen = async (kitchenId: string) => {
    await fetch(`/api/kitchens/${kitchenId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fssaiStatus: 'verified',
        isOpen: true,
        fssaiVerificationNotes: 'Admin Approved: FSSAI License structurally verified and compliant.',
      }),
    });
    loadData();
  };

  // Reject Kitchen FSSAI
  const handleRejectKitchen = async () => {
    if (!rejectingKitchenId) return;
    await fetch(`/api/kitchens/${rejectingKitchenId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fssaiStatus: 'rejected',
        isOpen: false,
        fssaiVerificationNotes: rejectReason || 'License rejected due to invalid FSSAI record or missing documents.',
      }),
    });
    setRejectingKitchenId(null);
    setRejectReason('');
    loadData();
  };

  // Save Telegram settings
  const handleSaveTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingTelegram(true);
    setTelegramStatusMsg(null);

    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botToken: telegramConfig.botToken,
          chatId: telegramConfig.chatId,
          isEnabled: telegramConfig.isEnabled,
          testMessage: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTelegramStatusMsg({
          ok: true,
          msg: data.testResult?.message || 'Settings saved and test alert sent!',
        });
        loadData();
      } else {
        setTelegramStatusMsg({ ok: false, msg: data.error || 'Failed to save settings' });
      }
    } catch (err: unknown) {
      setTelegramStatusMsg({ ok: false, msg: err instanceof Error ? err.message : 'Error' });
    } finally {
      setTestingTelegram(false);
    }
  };

  // Filter kitchens
  const filteredKitchens = kitchens.filter(k => {
    const matchesFilter =
      kitchenFilter === 'all' ||
      (kitchenFilter === 'pending' && k.fssaiStatus === 'pending') ||
      (kitchenFilter === 'verified' && k.fssaiStatus === 'verified');

    const matchesSearch =
      k.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.fssaiNumber.includes(searchQuery) ||
      k.city.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Export Partners Directory to CSV
  const downloadPartnersCSV = () => {
    const headers = ['Kitchen ID', 'Kitchen Name', 'Chef/Owner', 'Phone', 'City', 'FSSAI Number', 'FSSAI Status', 'Subscription Status', 'Monthly Fee', 'Karma Score', 'Rank Tier', 'Due Date'];
    const rows = kitchens.map(k => [
      k.id,
      `"${(k.name || '').replace(/"/g, '""')}"`,
      `"${(k.ownerName || '').replace(/"/g, '""')}"`,
      k.phone,
      `"${k.city || ''}"`,
      k.fssaiNumber,
      k.fssaiStatus,
      k.subscriptionStatus,
      k.monthlyFeeAmount || 201,
      k.ranking?.visibilityScore || 60,
      `"${k.ranking?.rankTier || 'Standard Listing'}"`,
      k.subscriptionExpiresAt ? k.subscriptionExpiresAt.split('T')[0] : ''
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `the_cloud_kitchen_partners_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Customer Orders to CSV
  const downloadOrdersCustomersCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer Name', 'Customer Phone', 'Delivery Address', 'Kitchen Name', 'Total (INR)', 'Payment Method', 'Status', 'Items'];
    const rows = orders.map(o => [
      o.id,
      o.createdAt ? o.createdAt.split('T')[0] : '',
      `"${(o.customerName || '').replace(/"/g, '""')}"`,
      `"${(o.customerPhone || '').replace(/"/g, '""')}"`,
      `"${(o.deliveryAddress || '').replace(/"/g, '""')}"`,
      `"${(o.kitchenName || '').replace(/"/g, '""')}"`,
      o.grandTotal,
      `"${o.paymentMethod || 'UPI'}"`,
      o.status,
      `"${(o.items || []).map(i => `${i.quantity}x ${i.name}`).join('; ').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `the_cloud_kitchen_orders_customers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (authChecking) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-stone-500 font-bold">Verifying Administrator Access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner: 1-Man Ops Status */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-purple-800/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 text-xs font-extrabold uppercase tracking-wider">
              <Bot className="w-3.5 h-3.5" />
              <span>1-Man Company Console</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-1 rounded-full font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Autonomous Agents Active</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Solo Founder Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Real-time compliance validation, ₹501 onboarding & ₹201/mo listing pass, Telegram alert dispatcher, and employee-less autonomous operations.
          </p>
        </div>

        {/* AI Sweep Action Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={triggerAutonomousSweep}
            disabled={runningSweep}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-lg shadow-brand-500/20 transition-all hover:scale-105"
          >
            <Sparkles className="w-4 h-4" />
            <span>{runningSweep ? 'AI Scanning System...' : 'Trigger AI Health Sweep Now'}</span>
          </button>

          <button
            onClick={loadData}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-2xl border border-slate-700 transition-colors flex items-center justify-center"
            title="Refresh All Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={handleLogout}
            className="p-3 bg-rose-950/80 hover:bg-rose-900 text-rose-300 hover:text-white rounded-2xl border border-rose-800/60 transition-colors flex items-center justify-center gap-1.5 text-xs font-bold"
            title="Logout of Admin Console"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {sweepFeedback && (
        <div className="p-4 bg-purple-50 border border-purple-200 text-purple-900 rounded-2xl text-xs font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span>{sweepFeedback}</span>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Kitchens</span>
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {stats?.totalKitchens || 0}
          </div>
          <div className="text-xs text-emerald-600 font-semibold">
            {stats?.activeKitchens || 0} Active & Verified
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Monthly Recurring Rev (MRR)</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            ₹{stats?.monthlyRecurringRevenue || 0}
          </div>
          <div className="text-xs text-slate-500 font-medium">
            From {stats?.activeSubscriptions || 0} Active Kitchens (₹201/mo)
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Pending FSSAI Reviews</span>
            <ShieldAlert className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-amber-600">
            {stats?.pendingApprovals || 0}
          </div>
          <div className="text-xs text-amber-700 font-medium">
            Requires 1-click founder decision
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Platform Orders & GMV</span>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            ₹{stats?.platformGmv || 0}
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Across {stats?.totalOrders || 0} total customer orders
          </div>
        </div>
      </div>

      {/* Main Tabs Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('copilot')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'copilot'
              ? 'bg-purple-900 text-white shadow ring-2 ring-purple-400/40'
              : 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>AI Platform Copilot</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>

        <button
          onClick={() => setActiveTab('kitchens')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'kitchens'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>FSSAI Verification Desk ({kitchens.length})</span>
          {stats?.pendingApprovals ? (
            <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-black">
              {stats.pendingApprovals}
            </span>
          ) : null}
        </button>

        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'subscriptions'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Subscriptions & MRR ({subscriptions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'ai'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>Autonomous AI Sentinels ({aiLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('telegram')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'telegram'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Telegram Alerts</span>
          <span
            className={`w-2 h-2 rounded-full ${
              telegramConfig.isEnabled ? 'bg-emerald-500' : 'bg-slate-400'
            }`}
          />
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'orders'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>All Orders ({orders.length})</span>
        </button>
      </div>

      {/* TAB 0: AI Platform Copilot Console */}
      {activeTab === 'copilot' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chat & Execution Terminal (Col span 2) */}
          <div className="lg:col-span-2 bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl flex flex-col h-[650px] overflow-hidden">
            {/* Terminal Header */}
            <div className="bg-slate-950/80 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold text-white">Super Admin AI Platform Copilot</h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                      LIVE DEV-OPS
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Direct programmatic control over platform database, pricing, FSSAI reviews, and Karma algorithms
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCopilotMessages([
                    {
                      id: 'welcome',
                      sender: 'copilot',
                      text: 'Namaste Founder! I am your Super Admin AI Copilot. I can manage, update, and modify the platform code, database, fee settings, FSSAI approvals, and ranking algorithms for you. How can I assist you today?',
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    }
                  ])}
                  className="text-[11px] text-slate-400 hover:text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors"
                >
                  Clear Feed
                </button>
              </div>
            </div>

            {/* Terminal Chat Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 font-sans text-xs scrollbar-thin scrollbar-thumb-slate-700">
              {copilotMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'founder' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className={`text-[10px] font-black uppercase tracking-wider ${
                      msg.sender === 'founder' ? 'text-amber-400' : 'text-purple-400'
                    }`}>
                      {msg.sender === 'founder' ? '👑 Founder (Super Admin)' : '🤖 AI DevOps Copilot'}
                    </span>
                    <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 leading-relaxed ${
                      msg.sender === 'founder'
                        ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white font-medium shadow-lg'
                        : 'bg-slate-800/90 text-slate-200 border border-slate-700/80 shadow-md'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.text}</div>

                    {/* If there are changes returned by the action */}
                    {msg.changes && (
                      <div className="mt-3 pt-3 border-t border-slate-700/60 font-mono text-[11px] bg-slate-950/60 p-3 rounded-xl overflow-x-auto text-emerald-400">
                        <div className="text-[10px] text-slate-400 uppercase font-sans font-bold mb-1">
                          Platform State Mutation Executed:
                        </div>
                        <pre className="text-slate-300 overflow-x-auto">
                          {JSON.stringify(msg.changes, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {copilotLoading && (
                <div className="flex items-start gap-2">
                  <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 text-purple-300 flex items-center gap-3">
                    <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-semibold">Executing platform instruction & updating live store state...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="p-4 bg-slate-950/90 border-t border-slate-800 space-y-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleExecuteCopilot();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Ask AI to modify platform (e.g., 'Approve all pending FSSAI', 'Update monthly fee to 201')..."
                  value={copilotPrompt}
                  onChange={(e) => setCopilotPrompt(e.target.value)}
                  disabled={copilotLoading}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                />
                <button
                  type="submit"
                  disabled={copilotLoading || !copilotPrompt.trim()}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2 shrink-0 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Execute</span>
                </button>
              </form>
            </div>
          </div>

          {/* Quick Action Side Panel (Col span 1) */}
          <div className="space-y-4">
            {/* Quick Action Presets */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-slate-900">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <h3 className="text-sm font-extrabold">Instant Operator Actions</h3>
              </div>
              <p className="text-xs text-slate-500">
                1-click AI platform execution scripts for routine 1-man operations:
              </p>

              <div className="space-y-2">
                <button
                  onClick={() => handleExecuteCopilot('Auto-approve all pending FSSAI licenses')}
                  disabled={copilotLoading}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-xs text-slate-700 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Auto-Approve Pending FSSAI</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600" />
                </button>

                <button
                  onClick={() => handleExecuteCopilot('Run dynamic visibility sweep to update Karma rankings')}
                  disabled={copilotLoading}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-xs text-slate-700 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Run Karma Visibility Sweep</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600" />
                </button>

                <button
                  onClick={() => handleExecuteCopilot('Update monthly subscription fee to ₹201')}
                  disabled={copilotLoading}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-xs text-slate-700 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Sync Monthly Pass to ₹201</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600" />
                </button>

                <button
                  onClick={() => handleExecuteCopilot('Summarize platform revenue and orders')}
                  disabled={copilotLoading}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-xs text-slate-700 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Generate GMV & Revenue Audit</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600" />
                </button>

                <button
                  onClick={() => handleExecuteCopilot('Send test health alert to Telegram')}
                  disabled={copilotLoading}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-xs text-slate-700 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-sky-500 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Dispatch Telegram Alert</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600" />
                </button>
              </div>
            </div>

            {/* AI Autonomous Worker Capabilities */}
            <div className="bg-gradient-to-br from-slate-900 to-purple-950 text-white rounded-3xl p-5 border border-purple-900/40 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-200">
                  Autonomous Ops Architecture
                </h4>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-2 leading-relaxed">
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Zero-Human Labor:</strong> Runs daily algorithmic health sweeps, detects expired FSSAI licenses, and manages restaurant rank demotions.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Overdue Penalty Guard:</strong> Automatically deducts 35-75 Karma pts when a kitchen fails to renew its ₹201/mo listing fee.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Instant Telegram Webhooks:</strong> Immediate mobile push dispatch whenever a new cloud kitchen signs up or pays.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: Kitchens & FSSAI Verification Desk */}
      {activeTab === 'kitchens' && (
        <div className="space-y-6">
          {/* Sub-filters & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setKitchenFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  kitchenFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                All Kitchens ({kitchens.length})
              </button>
              <button
                onClick={() => setKitchenFilter('pending')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  kitchenFilter === 'pending'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-amber-700 border border-amber-200'
                }`}
              >
                Pending Review ({kitchens.filter(k => k.fssaiStatus === 'pending').length})
              </button>
              <button
                onClick={() => setKitchenFilter('verified')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  kitchenFilter === 'verified'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-emerald-700 border border-emerald-200'
                }`}
              >
                Verified Active ({kitchens.filter(k => k.fssaiStatus === 'verified').length})
              </button>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search kitchen, owner, FSSAI..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <button
                onClick={downloadPartnersCSV}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all whitespace-nowrap"
                title="Download Partners Directory as CSV"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export Partners CSV</span>
              </button>
            </div>
          </div>

          {/* Kitchens Cards */}
          <div className="grid grid-cols-1 gap-4">
            {filteredKitchens.map(kitchen => (
              <div
                key={kitchen.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={kitchen.logoImage}
                      alt={kitchen.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-200"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-lg text-slate-900">{kitchen.name}</h3>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                            kitchen.fssaiStatus === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : kitchen.fssaiStatus === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800 animate-pulse'
                          }`}
                        >
                          FSSAI {kitchen.fssaiStatus}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          {kitchen.subscriptionStatus.toUpperCase()} (₹201/mo)
                        </span>
                        {kitchen.ranking && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              kitchen.ranking.isPaymentOverdue
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-orange-100 text-orange-900 border border-orange-200'
                            }`}
                          >
                            Karma: {kitchen.ranking.visibilityScore}/100 ({kitchen.ranking.rankTier})
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-brand-600 font-semibold">{kitchen.tagline}</p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                        <span className="font-medium">Chef: {kitchen.ownerName}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {kitchen.phone}
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {kitchen.city} ({kitchen.pincode})
                        </span>
                        <span>·</span>
                        <span className="font-mono text-emerald-700 font-bold">UPI: {kitchen.upiId}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions: Approve / Reject buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {kitchen.fssaiStatus === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApproveKitchen(kitchen.id)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve & Open Store</span>
                        </button>
                        <button
                          onClick={() => setRejectingKitchenId(kitchen.id)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors"
                        >
                          <X className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {kitchen.fssaiStatus === 'verified' && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Verified & Active
                        </span>
                        <button
                          onClick={() => setRejectingKitchenId(kitchen.id)}
                          className="text-xs text-slate-400 hover:text-rose-600 underline"
                        >
                          Revoke
                        </button>
                      </div>
                    )}

                    <a
                      href={getCustomerUrl(`/kitchen/${kitchen.id}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-slate-400 hover:text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50"
                      title="View Customer Storefront"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* FSSAI Compliance Deep Dive Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span className="font-extrabold text-slate-900">
                        FSSAI License Record: <span className="font-mono text-brand-700 font-black">{kitchen.fssaiNumber}</span>
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Expiry Date: {kitchen.fssaiExpiryDate || '5-Year Cycle'}
                    </span>
                  </div>

                  <p className="text-slate-600 leading-relaxed">
                    <b>AI Verification Log:</b> {kitchen.fssaiVerificationNotes}
                  </p>

                  {kitchen.ranking && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200/80 text-[11px]">
                      <div>
                        <span className="text-slate-400">Tenure:</span> <strong className="text-slate-800">{kitchen.ranking.tenureMonths} Mo</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Fulfillment:</span> <strong className="text-emerald-700">{kitchen.ranking.fulfillmentRate}% ({kitchen.ranking.ordersFulfilled} ok / {kitchen.ranking.ordersRejected} rej)</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Feedback:</span> <strong className="text-slate-800">{kitchen.ranking.customerRating}★ ({kitchen.ranking.ratingCount})</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">₹201 Due Date:</span> <strong className={kitchen.ranking.isPaymentOverdue ? 'text-rose-600' : 'text-slate-800'}>{kitchen.subscriptionExpiresAt.split('T')[0]}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Subscriptions & MRR */}
      {activeTab === 'subscriptions' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Subscription & Setup Fee Ledger (₹501 Setup · ₹201/mo)
              </h2>
              <p className="text-xs text-slate-500">
                Predictable SaaS income from cloud kitchen partners. Zero marginal software cost.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 font-semibold">Total MRR: </span>
              <span className="text-2xl font-black text-brand-600">₹{stats?.monthlyRecurringRevenue || 0}</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {subscriptions.map(sub => (
              <div key={sub.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{sub.kitchenName}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {sub.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Plan: {sub.planName} · Ref: <span className="font-mono text-slate-700">{sub.paymentRef}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Cycle: {sub.startDate} to {sub.validUntil}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-black text-slate-900 text-base">₹{sub.amount}</div>
                  <div className="text-[11px] text-emerald-600 font-bold">100% Retained</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Autonomous AI Agent Sentinels */}
      {activeTab === 'ai' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg font-extrabold text-slate-900">
                  Virtual AI Employee Operations Feed
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                Autonomous background agents keeping platform compliance, menus, and subscription billing up to date
              </p>
            </div>

            <button
              onClick={triggerAutonomousSweep}
              disabled={runningSweep}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{runningSweep ? 'Running...' : 'Run Full Sweep'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {aiLogs.map(log => (
              <div
                key={log.id}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 flex items-start justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">{log.agentName}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      {log.action}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        log.status === 'success'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.status === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{log.details}</p>
                </div>

                <div className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Telegram Bot Integration */}
      {activeTab === 'telegram' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-8 max-w-3xl mx-auto">
          <div className="border-b pb-4">
            <div className="flex items-center gap-2">
              <Send className="w-5 h-5 text-sky-500" />
              <h2 className="text-xl font-extrabold text-slate-900">
                Telegram Real-Time Alert Dispatcher
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Get notified immediately on your phone when a kitchen registers, an order is placed, or ₹201 subscription is paid.
            </p>
          </div>

          {telegramStatusMsg && (
            <div
              className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                telegramStatusMsg.ok
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              {telegramStatusMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{telegramStatusMsg.msg}</span>
            </div>
          )}

          <form onSubmit={handleSaveTelegram} className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <span className="font-extrabold text-sm text-slate-900">Telegram Notification Switch</span>
                <p className="text-slate-500 mt-0.5">Toggle live alerts to your personal Telegram account</p>
              </div>
              <input
                type="checkbox"
                checked={telegramConfig.isEnabled}
                onChange={e => setTelegramConfig({ ...telegramConfig, isEnabled: e.target.checked })}
                className="w-5 h-5 text-brand-600 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Telegram Bot Token *</label>
              <input
                type="text"
                placeholder="e.g. 7182948291:AAHkd9283749283..."
                value={telegramConfig.botToken}
                onChange={e => setTelegramConfig({ ...telegramConfig, botToken: e.target.value })}
                className="w-full p-3 font-mono text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Generated 100% free from @BotFather on Telegram.
              </p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Your Telegram Chat ID *</label>
              <input
                type="text"
                placeholder="e.g. 1029384756"
                value={telegramConfig.chatId}
                onChange={e => setTelegramConfig({ ...telegramConfig, chatId: e.target.value })}
                className="w-full p-3 font-mono text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Obtained by sending /start to @userinfobot or @raw_data_bot on Telegram.
              </p>
            </div>

            <button
              type="submit"
              disabled={testingTelegram}
              className="w-full py-3.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-sky-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{testingTelegram ? 'Testing Connection...' : 'Save & Send Test Alert to Telegram'}</span>
            </button>
          </form>

          {/* Telegram Preview Box */}
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 space-y-3">
            <h3 className="font-extrabold text-xs text-sky-900 uppercase tracking-wider">
              Telegram Instant Alert Mock Preview
            </h3>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-sky-100 font-mono text-xs text-slate-800 space-y-1.5 leading-relaxed">
              <div className="font-bold text-brand-600">🍳 NEW CLOUD KITCHEN ONBOARDED!</div>
              <div>━━━━━━━━━━━━━━━━━━━━</div>
              <div><b>Kitchen:</b> Royal Handi Dum Biryani</div>
              <div><b>Owner:</b> Rajesh Kumar (+91 98112 34567)</div>
              <div><b>City:</b> New Delhi (PIN: 110001)</div>
              <div><b>FSSAI:</b> 10723001004589 (VERIFIED)</div>
              <div><b>Plan:</b> ₹501 Onboarded + ₹201/mo Active</div>
            </div>
            <p className="text-[11px] text-sky-700">
              Even without a token configured yet, simulated alerts are captured in the Autonomous AI Sentinels tab!
            </p>
          </div>
        </div>
      )}

      {/* TAB 5: All Orders */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Platform Orders & Customer Records</h2>
              <p className="text-xs text-slate-500">Live order transactions and customer contact records across all cloud kitchens</p>
            </div>
            <button
              onClick={downloadOrdersCustomersCSV}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all shrink-0 w-fit"
              title="Download Orders & Customer Records as CSV"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export Customers & Orders CSV</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {orders.map(order => (
              <div key={order.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-slate-900">#{order.id}</span>
                    <span className="font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">
                      {order.kitchenName}
                    </span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded-full uppercase text-[10px] ${
                        order.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="text-slate-600">
                    Customer: <span className="font-bold text-slate-800">{order.customerName}</span> ({order.customerPhone})
                  </div>
                  <div className="text-slate-400">
                    {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-black text-slate-900 text-base">₹{order.grandTotal}</div>
                    <div className="text-[10px] text-emerald-700 font-bold">{order.paymentMethod}</div>
                  </div>

                  <a
                    href={getCustomerUrl(`/orders/${order.id}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-400 hover:text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingKitchenId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Reject FSSAI Compliance</h3>
              <button
                onClick={() => setRejectingKitchenId(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Provide specific remarks explaining why this food license or kitchen was rejected so the partner can resolve it.
            </p>

            <textarea
              rows={3}
              placeholder="e.g. FSSAI License number does not match registered state, or certificate expired..."
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectingKitchenId(null)}
                className="px-4 py-2 border rounded-xl text-slate-600 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectKitchen}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
