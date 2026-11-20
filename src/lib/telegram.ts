import { getTelegramConfig, addAILog } from './storage';
import { Kitchen, Order } from '@/types';

export async function sendTelegramMessage(text: string): Promise<{ success: boolean; message: string }> {
  const config = getTelegramConfig();

  if (!config.isEnabled || !config.botToken || !config.chatId) {
    // Log as simulated message in system audit so the solo founder can always see what WOULD have been sent
    addAILog({
      id: 'tg-' + Date.now(),
      timestamp: new Date().toISOString(),
      agentName: 'Telegram Bot Dispatcher',
      action: 'Simulated Notification',
      details: text.replace(/\*/g, '').slice(0, 150) + '...',
      status: 'info'
    });
    return {
      success: true,
      message: 'Simulated alert logged (Telegram credentials not configured yet or disabled).'
    };
  }

  try {
    const url = `https://api.telegram.org/bot${config.botToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.chatId,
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
        details: `Successfully dispatched alert to Telegram Chat ${config.chatId}`,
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
🍳 <b>NEW CLOUD KITCHEN ONBOARDED!</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchen.name}
<b>Owner:</b> ${kitchen.ownerName} (${kitchen.phone})
<b>City:</b> ${kitchen.city} (PIN: ${kitchen.pincode})
<b>FSSAI License:</b> <code>${kitchen.fssaiNumber}</code>
<b>FSSAI Status:</b> ${kitchen.fssaiStatus.toUpperCase()}
<b>Plan:</b> ₹599/mo (Trial Active)

🔍 <i>Action Required: Inspect license & documents in Admin Console.</i>
`.trim();

  await sendTelegramMessage(message);
}

export async function notifyNewOrderPlaced(order: Order): Promise<void> {
  const itemsList = order.items.map(i => `• ${i.quantity}x ${i.name} (₹${i.price * i.quantity})`).join('\n');
  const message = `
🛍️ <b>NEW ORDER RECEIVED: #${order.id}</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${order.kitchenName}
<b>Customer:</b> ${order.customerName} (${order.customerPhone})
<b>Address:</b> ${order.deliveryAddress}

<b>Items:</b>
${itemsList}

💰 <b>Grand Total:</b> ₹${order.grandTotal} (${order.paymentMethod})
⏱️ <b>Est. Delivery:</b> ${order.estimatedDeliveryMinutes} mins
`.trim();

  await sendTelegramMessage(message);
}

export async function notifySubscriptionPaid(kitchenName: string, amount: number, ref: string): Promise<void> {
  const message = `
💳 <b>SUBSCRIPTION RENEWAL RECEIVED!</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchenName}
<b>Amount:</b> ₹${amount}
<b>Plan:</b> Monthly Cloud Kitchen Pass
<b>Reference ID:</b> <code>${ref}</code>
<b>Period:</b> +30 Days Active

🎉 <i>MRR successfully boosted! Zero-cost automated operation.</i>
`.trim();

  await sendTelegramMessage(message);
}

export async function notifyFSSAIStatusUpdate(kitchenName: string, status: 'verified' | 'rejected', notes?: string): Promise<void> {
  const emoji = status === 'verified' ? '✅' : '❌';
  const message = `
${emoji} <b>FSSAI LICENSE AUDIT UPDATE</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchenName}
<b>Decision:</b> <b>${status.toUpperCase()}</b>
<b>Remarks:</b> ${notes || 'Verified by Admin'}
`.trim();

  await sendTelegramMessage(message);
}
