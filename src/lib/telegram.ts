import { getTelegramConfig, addAILog } from './storage';
import { Kitchen, Order } from '@/types';

export async function sendTelegramMessage(text: string): Promise<{ success: boolean; message: string }> {
  const stored = getTelegramConfig();
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || stored.botToken || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || stored.chatId || '').trim();
  const isEnabled = Boolean(botToken && chatId) && (stored.isEnabled || Boolean(process.env.TELEGRAM_BOT_TOKEN));

  if (!isEnabled || !botToken || !chatId) {
    addAILog({
      id: 'tg-' + Date.now(),
      timestamp: new Date().toISOString(),
      agentName: 'Telegram Bot Dispatcher',
      action: 'Simulated Notification',
      details: text.replace(/<[^>]*>/g, '').slice(0, 150) + '...',
      status: 'info'
    });
    return {
      success: true,
      message: 'Simulated alert logged (Telegram credentials not configured yet or disabled).'
    };
  }

  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();
    if (data.ok) {
      addAILog({
        id: 'tg-' + Date.now(),
        timestamp: new Date().toISOString(),
        agentName: 'Telegram Bot Dispatcher',
        action: 'Alert Delivered',
        details: `Dispatched alert to Telegram Chat ${chatId}`,
        status: 'success'
      });
      return { success: true, message: 'Notification delivered to Telegram.' };
    } else {
      addAILog({
        id: 'tg-' + Date.now(),
        timestamp: new Date().toISOString(),
        agentName: 'Telegram Bot Dispatcher',
        action: 'Delivery Failure',
        details: `Telegram API error: ${data.description || 'Unknown error'}`,
        status: 'alert'
      });
      return { success: false, message: data.description || 'Failed to dispatch via Telegram' };
    }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown network failure';
    addAILog({
      id: 'tg-' + Date.now(),
      timestamp: new Date().toISOString(),
      agentName: 'Telegram Bot Dispatcher',
      action: 'Network Exception',
      details: errorMessage,
      status: 'alert'
    });
    return { success: false, message: errorMessage };
  }
}

export async function notifyNewKitchenOnboarded(kitchen: Kitchen): Promise<void> {
  const message = `
🇮🇳 <b>NEW BHARAT KITCHEN ONBOARDED!</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchen.name}
<b>Owner:</b> ${kitchen.ownerName} (${kitchen.phone})
<b>City:</b> ${kitchen.city} (PIN: ${kitchen.pincode})
<b>FSSAI License:</b> <code>${kitchen.fssaiNumber}</code>
<b>Initial Karma Score:</b> ${kitchen.ranking?.visibilityScore || 60}/100
<b>Fees Paid:</b> ₹501 Onboarding Fee (₹201/mo renewal)

🔍 <i>Action: Review license in Admin Console.</i>
`.trim();

  await sendTelegramMessage(message);
}

export async function notifyNewOrderPlaced(order: Order): Promise<void> {
  const itemsList = order.items.map(i => `• ${i.quantity}x ${i.name} (₹${i.price * i.quantity})`).join('\n');
  const message = `
🛍️ <b>NEW ORDER: #${order.id}</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${order.kitchenName}
<b>Customer:</b> ${order.customerName} (${order.customerPhone})
<b>Address:</b> ${order.deliveryAddress}

<b>Items:</b>
${itemsList}

💰 <b>Total Amount:</b> ₹${order.grandTotal} (${order.paymentMethod})
⏱️ <b>Est. Prep Time:</b> ${order.estimatedDeliveryMinutes} mins
`.trim();

  await sendTelegramMessage(message);
}

export async function notifySubscriptionPaid(kitchenName: string, amount: number, ref: string): Promise<void> {
  const planLabel = amount === 501 ? '₹501 Setup & Onboarding Fee' : '₹201 Monthly Active Pass';
  const message = `
💳 <b>PAYMENT RECEIVED!</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchenName}
<b>Amount:</b> ₹${amount}
<b>Plan:</b> ${planLabel}
<b>Ref ID:</b> <code>${ref}</code>
<b>Visibility Status:</b> Restored to Top Tiers (+30 Days Active)

🎉 <i>100% Employee-less automated revenue collection.</i>
`.trim();

  await sendTelegramMessage(message);
}

export async function notifyFSSAIStatusUpdate(kitchenName: string, status: 'verified' | 'rejected', notes?: string): Promise<void> {
  const emoji = status === 'verified' ? '✅' : '❌';
  const message = `
${emoji} <b>FSSAI AUDIT UPDATE</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchenName}
<b>Decision:</b> <b>${status.toUpperCase()}</b>
<b>Remarks:</b> ${notes || 'Verified by Platform Administrator'}
`.trim();

  await sendTelegramMessage(message);
}
