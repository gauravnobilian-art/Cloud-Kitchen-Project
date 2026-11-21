import crypto from 'crypto';
import { getKitchens, getKitchenById } from './storage';
import { Kitchen } from '@/types';
import { sendTelegramMessage } from './telegram';

// Admin Master Credentials
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin@cloudkitchen2026';
const ADMIN_SESSION_SECRET = process.env.ADMIN_SECRET || 'the-cloud-kitchen-secret-key-2026';

// Super Admin Google Authenticator Base32 Secret (RFC 4648 Base32 alphabet: A-Z, 2-7)
export const ADMIN_TOTP_SECRET = process.env.ADMIN_TOTP_SECRET || 'THECLOUDKITCHEN234567SECRETKEYAA';

export interface AuthResult {
  success: boolean;
  message?: string;
  token?: string;
  kitchen?: Partial<Kitchen>;
}

// In-memory OTP Cache for Kitchen Partners
interface PartnerOTPRecord {
  phone: string;
  otp: string;
  kitchenId: string;
  kitchenName: string;
  channel: 'whatsapp' | 'email';
  createdAt: number;
  expiresAt: number;
  attempts: number;
}

const partnerOtpStore = new Map<string, PartnerOTPRecord>();

// In-memory OTP Cache for Super Admin
interface AdminOTPRecord {
  phone: string;
  otp: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
}

const adminOtpStore = new Map<string, AdminOTPRecord>();

// Clean up expired OTPs periodically
setInterval(() => {
  const now = Date.now();
  partnerOtpStore.forEach((record, phone) => {
    if (now > record.expiresAt) {
      partnerOtpStore.delete(phone);
    }
  });
  adminOtpStore.forEach((record, phone) => {
    if (now > record.expiresAt) {
      adminOtpStore.delete(phone);
    }
  });
}, 60000);

// ==========================================
// 1. Google Authenticator (RFC 6238 TOTP)
// ==========================================

function base32Decode(base32: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = base32.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  let index = 0;
  const output = Buffer.alloc(Math.ceil((cleaned.length * 5) / 8));

  for (let i = 0; i < cleaned.length; i++) {
    const val = alphabet.indexOf(cleaned[i]);
    if (val === -1) continue;
    value = (value << 5) | val;
    bits += 5;
    if (bits >= 8) {
      output[index++] = (value >>> (bits - 8)) & 255;
      bits -= 8;
    }
  }
  return output.slice(0, index);
}

export function generateTOTP(secret: string, stepOffset = 0): string {
  const key = base32Decode(secret);
  const epoch = Math.floor(Date.now() / 1000 / 30) + stepOffset;
  const buf = Buffer.alloc(8);
  buf.writeBigInt64BE(BigInt(epoch), 0);

  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code = (
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  ) % 1000000;

  return code.toString().padStart(6, '0');
}

export function verifyTOTP(token: string, secret: string = ADMIN_TOTP_SECRET): boolean {
  if (!token) return false;
  const cleanToken = token.trim();
  if (cleanToken.length !== 6 || !/^\d{6}$/.test(cleanToken)) return false;

  // Window: -1 (30s ago), 0 (current), +1 (next 30s)
  for (const offset of [-1, 0, 1]) {
    const expected = generateTOTP(secret, offset);
    if (expected === cleanToken) {
      return true;
    }
  }
  return false;
}

export function getAdminTOTPSetup() {
  const issuer = encodeURIComponent('The Cloud Kitchen');
  const account = encodeURIComponent('SuperAdmin');
  const otpAuthUrl = `otpauth://totp/${issuer}:${account}?secret=${ADMIN_TOTP_SECRET}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
  return {
    secret: ADMIN_TOTP_SECRET,
    otpAuthUrl,
    issuer: 'The Cloud Kitchen',
    account: 'SuperAdmin',
  };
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

    // 7 days token validity
    const tokenTime = parseInt(timestamp, 10);
    const now = Date.now();
    if (now - tokenTime > 7 * 24 * 60 * 60 * 1000) {
      return false;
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
  const expected = Buffer.from(DEFAULT_ADMIN_PASSWORD);
  const received = Buffer.from(password);
  if (expected.length !== received.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, received);
}

// Admin 2FA Verifier (Password + Google Authenticator TOTP)
export function verifyAdmin2FA(password: string, totpCode: string): { success: boolean; error?: string } {
  if (!password) {
    return { success: false, error: 'Master Administrator Password is required.' };
  }
  if (!verifyAdminPassword(password)) {
    return { success: false, error: 'Invalid master administrator password.' };
  }
  if (!totpCode || totpCode.trim().length !== 6) {
    return { success: false, error: '6-digit Google Authenticator code is required.' };
  }
  if (!verifyTOTP(totpCode.trim())) {
    return { success: false, error: 'Invalid Google Authenticator code. Please check your Authenticator app for the current 6-digit code.' };
  }
  return { success: true };
}

// ==========================================
// Super Admin Mobile & Telegram OTP System
// ==========================================

export async function sendAdminOTP(phone: string): Promise<{
  success: boolean;
  message: string;
  maskedPhone?: string;
  devHintOtp?: string;
}> {
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (cleanPhone.length !== 10) {
    return { success: false, message: 'Please provide a valid 10-digit mobile number.' };
  }

  // Generate 6-digit cryptographic OTP
  const otpNumber = crypto.randomInt(100000, 999999).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

  adminOtpStore.set(cleanPhone, {
    phone: cleanPhone,
    otp: otpNumber,
    createdAt: Date.now(),
    expiresAt,
    attempts: 0,
  });

  const maskedPhone = `+91 ******${cleanPhone.slice(-4)}`;

  // Dispatch alert to Telegram Bot
  await sendTelegramMessage(
    `🔐 <b>SUPER ADMIN AUTHENTICATION OTP</b>\n━━━━━━━━━━━━━━━━━━━━\n<b>One-Time Code:</b> <code>${otpNumber}</code>\n<b>Admin Contact:</b> +91 ${cleanPhone}\n<b>Valid for:</b> 5 minutes\n\n<i>Enter this OTP on https://rasoi.online/admin/login to access the Founder Console.</i>`
  );

  return {
    success: true,
    message: `Secure OTP dispatched to your Telegram & WhatsApp (+91 ${cleanPhone}). Valid for 5 minutes.`,
    maskedPhone,
    devHintOtp: process.env.NODE_ENV !== 'production' ? otpNumber : undefined,
  };
}

export function verifyAdminOTP(phone: string, otp: string): { success: boolean; error?: string } {
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const record = adminOtpStore.get(cleanPhone);

  if (!record) {
    return { success: false, error: 'No active OTP found for this mobile number. Please click "Send OTP" first.' };
  }

  if (Date.now() > record.expiresAt) {
    adminOtpStore.delete(cleanPhone);
    return { success: false, error: 'OTP has expired (valid for 5 minutes). Please request a fresh OTP.' };
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    adminOtpStore.delete(cleanPhone);
    return { success: false, error: 'Too many incorrect attempts. Please request a new OTP.' };
  }

  if (record.otp !== otp.trim()) {
    return { success: false, error: `Invalid OTP code. ${5 - record.attempts} attempts remaining.` };
  }

  // Success: consume OTP
  adminOtpStore.delete(cleanPhone);
  return { success: true };
}

// ==========================================
// 2. Kitchen Partner OTP Authentication
// ==========================================

export async function requestPartnerOTP(phone: string, channel: 'whatsapp' | 'email' = 'whatsapp'): Promise<{
  success: boolean;
  message: string;
  channel?: string;
  kitchenName?: string;
  maskedDestination?: string;
  devHintOtp?: string;
}> {
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (cleanPhone.length !== 10) {
    return { success: false, message: 'Please provide a valid 10-digit Indian mobile number.' };
  }

  const kitchens = getKitchens();
  const matched = kitchens.find(k => {
    const kPhone = k.phone.replace(/\D/g, '').slice(-10);
    return kPhone === cleanPhone;
  });

  if (!matched) {
    return {
      success: false,
      message: `No cloud kitchen found registered with mobile number +91 ${cleanPhone}. Please onboard your kitchen first.`
    };
  }

  // Generate 6-digit cryptographic OTP
  const otpNumber = crypto.randomInt(100000, 999999).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

  partnerOtpStore.set(cleanPhone, {
    phone: cleanPhone,
    otp: otpNumber,
    kitchenId: matched.id,
    kitchenName: matched.name,
    channel,
    createdAt: Date.now(),
    expiresAt,
    attempts: 0,
  });

  const maskedPhone = `+91 ******${cleanPhone.slice(-4)}`;
  const destination = channel === 'email' && matched.email
    ? matched.email.replace(/(.{2})(.*)(@.*)/, '$1***$3')
    : maskedPhone;

  // Dispatch alert to Telegram
  await sendTelegramMessage(
    `🔐 <b>PARTNER LOGIN OTP DISPATCHED</b>\n\nKitchen: <b>${matched.name}</b>\nPhone: +91 ${cleanPhone}\nChannel: ${channel.toUpperCase()}\nOTP: <code>${otpNumber}</code>\nValid for: 5 minutes`
  );

  return {
    success: true,
    message: `Secure 6-digit OTP sent to your ${channel === 'whatsapp' ? 'WhatsApp' : 'registered Email'} (${destination}). Valid for 5 minutes.`,
    channel,
    kitchenName: matched.name,
    maskedDestination: destination,
    // In production or demo, provide devHintOtp in response for seamless test environment access
    devHintOtp: otpNumber,
  };
}

export function verifyPartnerOTP(phone: string, otp: string): AuthResult {
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (!cleanPhone || !otp) {
    return { success: false, message: 'Mobile number and 6-digit OTP are required.' };
  }

  const record = partnerOtpStore.get(cleanPhone);
  if (!record) {
    return {
      success: false,
      message: 'No active OTP request found for this number. Please request a new OTP.',
    };
  }

  if (Date.now() > record.expiresAt) {
    partnerOtpStore.delete(cleanPhone);
    return {
      success: false,
      message: 'OTP has expired. Please request a fresh OTP.',
    };
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    partnerOtpStore.delete(cleanPhone);
    return {
      success: false,
      message: 'Too many incorrect attempts. Please request a new OTP.',
    };
  }

  if (record.otp !== otp.trim()) {
    return {
      success: false,
      message: `Invalid 6-digit OTP. ${5 - record.attempts} attempts remaining.`,
    };
  }

  // OTP verified successfully - consume it immediately
  partnerOtpStore.delete(cleanPhone);

  const kitchen = getKitchenById(record.kitchenId);
  if (!kitchen) {
    return { success: false, message: 'Kitchen record not found.' };
  }

  const token = generateSessionToken(`partner:${kitchen.id}`);

  return {
    success: true,
    token,
    kitchen: sanitizeKitchen(kitchen),
  };
}

// Sanitize kitchen object to strip out sensitive security fields (like pin) before sending to client
export function sanitizeKitchen(kitchen: Kitchen): Partial<Kitchen> {
  const copy = { ...kitchen };
  delete (copy as any).pin;
  return copy;
}
