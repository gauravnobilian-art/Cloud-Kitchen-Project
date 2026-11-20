import crypto from 'crypto';
import { getKitchens } from './storage';
import { Kitchen } from '@/types';

// Admin Master Credentials
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin@cloudkitchen2026';
const ADMIN_SESSION_SECRET = process.env.ADMIN_SECRET || 'the-cloud-kitchen-secret-key-2026';

export interface AuthResult {
  success: boolean;
  message?: string;
  token?: string;
  kitchen?: Partial<Kitchen>;
}

// Generate secure session token
export function generateSessionToken(payload: string): string {
  const timestamp = Date.now().toString();
  const signature = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(`${payload}:${timestamp}`)
    .digest('hex');
  return Buffer.from(`${payload}:${timestamp}:${signature}`).toString('base64');
}

// Verify session token
export function verifySessionToken(token: string, expectedPayload?: string): boolean {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [payload, timestamp, signature] = decoded.split(':');
    if (!payload || !timestamp || !signature) return false;

    // Check expiry (e.g. 7 days = 7 * 24 * 60 * 60 * 1000)
    const tokenTime = parseInt(timestamp, 10);
    const now = Date.now();
    if (now - tokenTime > 7 * 24 * 60 * 60 * 1000) {
      return false; // Token expired
    }

    if (expectedPayload && payload !== expectedPayload) {
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', ADMIN_SESSION_SECRET)
      .update(`${payload}:${timestamp}`)
      .digest('hex');

    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  } catch {
    return false;
  }
}

// Admin Password Validator
export function verifyAdminPassword(password: string): boolean {
  if (!password) return false;
  // Constant time comparison
  const expected = Buffer.from(DEFAULT_ADMIN_PASSWORD);
  const received = Buffer.from(password);
  if (expected.length !== received.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, received);
}

// Kitchen Partner Login (Phone + 4-digit PIN)
export function authenticateKitchenPartner(phone: string, pin: string): AuthResult {
  const kitchens = getKitchens();
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);

  const matched = kitchens.find(k => {
    const kPhone = k.phone.replace(/\D/g, '').slice(-10);
    return kPhone === cleanPhone;
  });

  if (!matched) {
    return {
      success: false,
      message: 'No kitchen registered with this mobile number. Please check or register your kitchen first.',
    };
  }

  // Validate PIN (fallback to 1234 if not explicitly set)
  const actualPin = matched.pin || '1234';
  if (pin.trim() !== actualPin.trim()) {
    return {
      success: false,
      message: 'Invalid 4-digit PIN. Please enter your correct PIN or contact support.',
    };
  }

  const token = generateSessionToken(`partner:${matched.id}`);

  return {
    success: true,
    token,
    kitchen: {
      id: matched.id,
      name: matched.name,
      ownerName: matched.ownerName,
      phone: matched.phone,
      fssaiStatus: matched.fssaiStatus,
      subscriptionStatus: matched.subscriptionStatus,
      isOpen: matched.isOpen,
    },
  };
}
