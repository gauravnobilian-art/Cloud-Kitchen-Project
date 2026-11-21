export interface KitchenRankingMetrics {
  tenureMonths: number; // Factor 1: Tenure of Subscription
  ordersFulfilled: number; // Factor 2: Orders Fulfilled
  ordersRejected: number; // Factor 2: Orders Rejected
  fulfillmentRate: number; // Orders fulfilled / Total orders %
  customerRating: number; // Factor 3: Customer feedback (1-5)
  ratingCount: number; // Factor 3: Customer review count
  totalOrdersCompleted: number; // Factor 4: Most ordered from
  subscriptionDueDate: string; // Due date for ₹201/mo renewal
  isPaymentOverdue: boolean; // Overdue penalty flag
  daysOverdue: number;
  visibilityScore: number; // Calculated dynamic karma score (0 - 100+)
  rankTier: 'Top Bharat Kitchen' | 'Rising Star' | 'Standard Listing' | 'Deprioritized';
}

export interface FSSAIGovtRegistryRecord {
  isGovtVerified: boolean;
  licenseNumber: string;
  legalEntityName: string; // Official registered entity in FoSCoS database
  fboCategory: string; // e.g. "Petty Food Business Operator / Cloud Kitchen"
  registeredPremisesAddress: string; // Official registered premise
  issuingAuthority: string; // e.g. "Department of Food Safety, Govt of India"
  issueDate: string;
  expiryDate: string;
  status: 'ACTIVE & COMPLIANT' | 'EXPIRED' | 'SUSPENDED';
  authorizedProducts: string[];
  verifiedAt: string;
  govtVerificationSource: 'FoSCoS-FSSAI-Govt-Registry' | 'API-Setu-National-Data-Gateway';
}

export interface Kitchen {
  id: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  pincode: string;
  latitude?: number; // Exact pinpoint coordinate for zero-cost routing
  longitude?: number;
  deliveryRadiusKm?: number; // Set by restaurant owner for self-delivery limit (e.g. 5 km)
  phone: string;
  email: string;
  ownerName: string;
  upiId: string;
  pin: string; // 4-digit access PIN
  fssaiNumber: string;
  fssaiDocUrl?: string;
  fssaiStatus: 'pending' | 'verified' | 'rejected';
  fssaiVerificationNotes?: string;
  fssaiExpiryDate?: string;
  fssaiGovtRecord?: FSSAIGovtRegistryRecord; // Verified Government FoSCoS Record
  subscriptionStatus: 'active' | 'trial' | 'overdue' | 'suspended';
  onboardingFeePaid: boolean; // ₹501 onboarding fee
  monthlyFeeAmount: number; // ₹201 per month
  subscriptionExpiresAt: string; // Next due date
  subscriptionStartedAt: string;
  ranking: KitchenRankingMetrics;
  isOpen: boolean;
  isPaused?: boolean; // Temporary kitchen pause during rush
  pauseUntil?: string; // ISO timestamp
  extraPrepMinutes?: number; // e.g. +15 mins rush mode prep surge
  coupons?: { code: string; discountPercent?: number; flatDiscount?: number; minOrderAmount?: number; label?: string }[];
  preparationTimeMinutes: number;
  rating: number;
  ratingCount: number;
  cuisineTypes: string[];
  vegOnly: boolean;
  bannerImage: string;
  logoImage: string;
  createdAt: string;
  distanceKm?: number; // Dynamically computed distance to customer
  isDeliverable?: boolean; // Whether customer is within kitchen's self-delivery radius
}

export interface MenuItemCustomization {
  title: string;
  options: string[];
  required?: boolean;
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
  customizations?: MenuItemCustomization[];
}

export interface CartItem extends MenuItem {
  quantity: number;
  selectedOptions?: string[];
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  selectedOptions?: string[];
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
  amount: number; // ₹501 (Onboarding) or ₹201 (Monthly Active)
  type: 'onboarding_501' | 'monthly_201';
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

// 1. Tiffin Subscription Plans (Office, Student & Daily Home Dining)
export interface TiffinPlan {
  id: string;
  kitchenId: string;
  name: string;
  description: string;
  durationDays: 7 | 14 | 30;
  mealType: 'Lunch' | 'Dinner' | 'Both Lunch & Dinner';
  price: number;
  savings: number;
  includesSunday: boolean;
  sampleMenu: string[];
}

export interface TiffinSubscription {
  id: string;
  kitchenId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  planId: string;
  planName: string;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  totalMeals?: number;
  remainingMeals?: number;
  deliveryTimeSlot?: string;
  status: 'active' | 'paused' | 'completed';
  pausedDates?: string[];
}

// 2. Kitchen Raw Material Inventory
export interface RawMaterialItem {
  id: string;
  kitchenId: string;
  name: string;
  category: 'Grains & Atta' | 'Dairy & Ghee' | 'Spices & Oil' | 'Packaging & Boxes';
  currentStock: number;
  unit: 'kg' | 'L' | 'boxes' | 'pcs';
  minThreshold: number;
  minStockThreshold?: number;
  thaliCapacityEstimate?: number; // e.g. 14kg atta = ~28 thalis
  lastRestockedDate?: string;
  lastUpdated?: string;
  vendorPhone?: string;
}
