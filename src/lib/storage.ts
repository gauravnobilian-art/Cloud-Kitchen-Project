import fs from 'fs';
import path from 'path';
import {
  Kitchen,
  MenuItem,
  Order,
  SubscriptionRecord,
  TelegramConfig,
  AIAgentAuditLog,
  PlatformStats
} from '@/types';
import {
  INITIAL_KITCHENS,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TELEGRAM_CONFIG,
  INITIAL_AI_LOGS
} from './seed';
import { computeKitchenRanking, sortKitchensByVisibility } from './ranking';

interface DatabaseSchema {
  kitchens: Kitchen[];
  menuItems: MenuItem[];
  orders: Order[];
  subscriptions: SubscriptionRecord[];
  telegramConfig: TelegramConfig;
  aiLogs: AIAgentAuditLog[];
}

let memoryDb: DatabaseSchema = {
  kitchens: INITIAL_KITCHENS,
  menuItems: INITIAL_MENU_ITEMS,
  orders: INITIAL_ORDERS,
  subscriptions: INITIAL_SUBSCRIPTIONS,
  telegramConfig: INITIAL_TELEGRAM_CONFIG,
  aiLogs: INITIAL_AI_LOGS,
};

const DB_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DB_DIR, 'db.json');

function initDb(): DatabaseSchema {
  try {
    if (typeof window === 'undefined') {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed: DatabaseSchema = JSON.parse(content);
        let changed = false;

        INITIAL_KITCHENS.forEach(k => {
          if (!parsed.kitchens.some(existing => existing.id === k.id)) {
            parsed.kitchens.push(k);
            changed = true;
          }
        });

        INITIAL_MENU_ITEMS.forEach(m => {
          if (!parsed.menuItems.some(existing => existing.id === m.id)) {
            parsed.menuItems.push(m);
            changed = true;
          }
        });

        memoryDb = parsed;
        if (changed) {
          fs.writeFileSync(DB_FILE, JSON.stringify(memoryDb, null, 2), 'utf-8');
        }
      } else {
        fs.writeFileSync(DB_FILE, JSON.stringify(memoryDb, null, 2), 'utf-8');
      }
    }
  } catch (err) {
    console.warn('Storage persistence fallback to memory:', err);
  }
  return memoryDb;
}

function persistDb(): void {
  try {
    if (typeof window === 'undefined') {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(memoryDb, null, 2), 'utf-8');
    }
  } catch (err) {
    console.warn('Could not write to disk:', err);
  }
}

// Kitchen operations
export function getKitchens(): Kitchen[] {
  initDb();
  // Always sort kitchens using transparent Bharat visibility algorithm
  return sortKitchensByVisibility(memoryDb.kitchens);
}

export function getKitchenById(id: string): Kitchen | undefined {
  initDb();
  return memoryDb.kitchens.find(k => k.id === id);
}

export function addKitchen(kitchen: Kitchen): Kitchen {
  initDb();
  if (!kitchen.ranking) {
    const { metrics } = computeKitchenRanking(kitchen);
    kitchen.ranking = metrics;
  }
  memoryDb.kitchens.unshift(kitchen);
  persistDb();
  return kitchen;
}

export function updateKitchen(id: string, updates: Partial<Kitchen>): Kitchen | null {
  initDb();
  const idx = memoryDb.kitchens.findIndex(k => k.id === id);
  if (idx === -1) return null;

  const current = memoryDb.kitchens[idx];
  const merged = { ...current, ...updates };

  // Re-calculate dynamic ranking score whenever relevant parameters change
  const { metrics } = computeKitchenRanking(merged);
  merged.ranking = metrics;

  memoryDb.kitchens[idx] = merged;
  persistDb();
  return memoryDb.kitchens[idx];
}

// Menu operations
export function getMenuItems(kitchenId?: string): MenuItem[] {
  initDb();
  if (kitchenId) {
    return memoryDb.menuItems.filter(m => m.kitchenId === kitchenId);
  }
  return memoryDb.menuItems;
}

export function addMenuItem(item: MenuItem): MenuItem {
  initDb();
  memoryDb.menuItems.push(item);
  persistDb();
  return item;
}

export function updateMenuItem(id: string, updates: Partial<MenuItem>): MenuItem | null {
  initDb();
  const idx = memoryDb.menuItems.findIndex(m => m.id === id);
  if (idx === -1) return null;
  memoryDb.menuItems[idx] = { ...memoryDb.menuItems[idx], ...updates };
  persistDb();
  return memoryDb.menuItems[idx];
}

export function deleteMenuItem(id: string): boolean {
  initDb();
  const initialLen = memoryDb.menuItems.length;
  memoryDb.menuItems = memoryDb.menuItems.filter(m => m.id !== id);
  persistDb();
  return memoryDb.menuItems.length < initialLen;
}

// Orders operations
export function getOrders(kitchenId?: string): Order[] {
  initDb();
  if (kitchenId) {
    return memoryDb.orders.filter(o => o.kitchenId === kitchenId);
  }
  return memoryDb.orders;
}

export function getOrderById(id: string): Order | undefined {
  initDb();
  return memoryDb.orders.find(o => o.id === id);
}

export function addOrder(order: Order): Order {
  initDb();
  memoryDb.orders.unshift(order);

  // Update kitchen metrics (fulfilled count + popularity)
  const kitchen = memoryDb.kitchens.find(k => k.id === order.kitchenId);
  if (kitchen && kitchen.ranking) {
    kitchen.ranking.ordersFulfilled += 1;
    kitchen.ranking.totalOrdersCompleted += 1;
    const { metrics } = computeKitchenRanking(kitchen);
    kitchen.ranking = metrics;
  }

  persistDb();
  return order;
}

export function updateOrderStatus(orderId: string, status: Order['status']): Order | null {
  initDb();
  const idx = memoryDb.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return null;
  memoryDb.orders[idx].status = status;

  // If order cancelled/rejected by kitchen, update rejection metric
  if (status === 'cancelled') {
    const kitchen = memoryDb.kitchens.find(k => k.id === memoryDb.orders[idx].kitchenId);
    if (kitchen && kitchen.ranking) {
      kitchen.ranking.ordersRejected += 1;
      const { metrics } = computeKitchenRanking(kitchen);
      kitchen.ranking = metrics;
    }
  }

  persistDb();
  return memoryDb.orders[idx];
}

// Subscriptions
export function getSubscriptions(): SubscriptionRecord[] {
  initDb();
  return memoryDb.subscriptions;
}

export function addSubscription(sub: SubscriptionRecord): SubscriptionRecord {
  initDb();
  memoryDb.subscriptions.unshift(sub);
  persistDb();
  return sub;
}

// Telegram
export function getTelegramConfig(): TelegramConfig {
  initDb();
  return memoryDb.telegramConfig;
}

export function updateTelegramConfig(config: TelegramConfig): TelegramConfig {
  initDb();
  memoryDb.telegramConfig = config;
  persistDb();
  return memoryDb.telegramConfig;
}

// AI Logs
export function getAILogs(): AIAgentAuditLog[] {
  initDb();
  return memoryDb.aiLogs;
}

export function addAILog(log: AIAgentAuditLog): AIAgentAuditLog {
  initDb();
  memoryDb.aiLogs.unshift(log);
  if (memoryDb.aiLogs.length > 100) {
    memoryDb.aiLogs.pop();
  }
  persistDb();
  return log;
}

// Platform Stats
export function getPlatformStats(): PlatformStats {
  initDb();
  const totalKitchens = memoryDb.kitchens.length;
  const activeKitchens = memoryDb.kitchens.filter(k => k.isOpen && k.fssaiStatus === 'verified').length;
  const pendingApprovals = memoryDb.kitchens.filter(k => k.fssaiStatus === 'pending').length;
  const activeSubscriptions = memoryDb.kitchens.filter(k => k.subscriptionStatus === 'active').length;
  // ₹201 per active monthly subscriber
  const monthlyRecurringRevenue = activeSubscriptions * 201;
  const totalOrders = memoryDb.orders.length;
  const platformGmv = memoryDb.orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);

  return {
    totalKitchens,
    activeKitchens,
    pendingApprovals,
    activeSubscriptions,
    monthlyRecurringRevenue,
    totalOrders,
    platformGmv,
  };
}
