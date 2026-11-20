export interface Kitchen {
  id: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  pincode: string;
  phone: string;
  email: string;
  ownerName: string;
  upiId: string;
  pin: string; // 4-digit secure access PIN for Partner Login
  fssaiNumber: string;
  fssaiDocUrl?: string;
  fssaiStatus: 'pending' | 'verified' | 'rejected';
  fssaiVerificationNotes?: string;
  fssaiExpiryDate?: string;
  subscriptionStatus: 'active' | 'trial' | 'expired';
  subscriptionPlan: 'monthly_599';
  subscriptionExpiresAt: string;
  isOpen: boolean;
  preparationTimeMinutes: number;
  rating: number;
  ratingCount: number;
  cuisineTypes: string[];
  vegOnly: boolean;
  bannerImage: string;
  logoImage: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  kitchenId: string;
  name: string;
  description: string;
  price: number;
  category: 'Starters' | 'Main Course' | 'Rice & Biryani' | 'Breads' | 'Desserts' | 'Beverages';
  isVeg: boolean;
  isAvailable: boolean;
  image: string;
  prepTime: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  kitchenId: string;
  kitchenName: string;
  items: OrderItem[];
  itemTotal: number;
  deliveryFee: number;
  platformFee: number;
  grandTotal: number;
  status: OrderStatus;
  paymentStatus: 'paid' | 'pending';
  paymentMethod: 'UPI' | 'Cash on Delivery';
  legalConsentAccepted: boolean;
  createdAt: string;
  estimatedDeliveryMinutes: number;
}

export interface SubscriptionRecord {
  id: string;
  kitchenId: string;
  kitchenName: string;
  amount: number;
  planName: string;
  status: 'active' | 'pending' | 'expired';
  startDate: string;
  validUntil: string;
  paymentRef: string;
  createdAt: string;
}

export interface TelegramConfig {
  botToken: string;
  chatId: string;
  isEnabled: boolean;
  lastTestedAt?: string;
}

export interface AIAgentAuditLog {
  id: string;
  timestamp: string;
  agentName: string;
  action: string;
  targetId?: string;
  details: string;
  status: 'success' | 'warning' | 'alert' | 'info';
}

export interface PlatformStats {
  totalKitchens: number;
  activeKitchens: number;
  pendingApprovals: number;
  activeSubscriptions: number;
  monthlyRecurringRevenue: number;
  totalOrders: number;
  platformGmv: number;
}
