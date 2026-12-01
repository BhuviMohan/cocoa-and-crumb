import { buildWhatsAppLink, formatINR } from '@/lib/config';
import type { Order } from '@/types/database';

export interface WhatsAppNotificationResult {
  sentViaApi: boolean;
  deepLink: string;
}

/**
 * Generates an owner notification WhatsApp message and deep link,
 * and optionally dispatches via WhatsApp Cloud API when configured.
 */
export async function notifyOwnerOrderWhatsApp(
  order: Order,
  ownerWhatsappNumber: string
): Promise<WhatsAppNotificationResult> {
  const itemLines = (order.items ?? [])
    .map(
      (i) =>
        `• ${i.quantity}x ${i.product_name} (${i.variant_label})${
          i.box_message ? ` [Note: "${i.box_message}"]` : ''
        }`
    )
    .join('\n');

  const message = [
    `🍫 *New Order: ${order.order_number}*`,
    `Customer: ${order.customer_name} (${order.customer_phone})`,
    `Type: ${order.fulfillment_type.toUpperCase()}`,
    `Date & Slot: ${order.delivery_date} | ${order.delivery_slot}`,
    order.fulfillment_type === 'delivery'
      ? `Address: ${order.delivery_address}, ${order.delivery_pincode}`
      : 'Self-Pickup from Home Kitchen',
    '',
    '*Items:*',
    itemLines,
    '',
    `Total: ${formatINR(order.total_inr)} (${order.payment_method.toUpperCase()} - ${order.payment_status})`,
  ].join('\n');

  const deepLink = buildWhatsAppLink(ownerWhatsappNumber, message);

  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (token && phoneNumberId) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: ownerWhatsappNumber.replace(/[^0-9]/g, ''),
            type: 'text',
            text: { body: message },
          }),
        }
      );
      return { sentViaApi: res.ok, deepLink };
    } catch {
      return { sentViaApi: false, deepLink };
    }
  }

  return { sentViaApi: false, deepLink };
}

export function buildCustomerShareOrderLink(
  order: Order,
  ownerWhatsappNumber: string
): string {
  const text = `Hi! I just placed order *${order.order_number}* (${formatINR(
    order.total_inr
  )}) for ${order.delivery_date} (${order.delivery_slot}). Looking forward to fresh brownies!`;
  return buildWhatsAppLink(ownerWhatsappNumber, text);
}

export function buildCustomerStatusWhatsAppLink(order: Order): string {
  const statusLabels: Record<string, string> = {
    received: 'Received & Confirmed',
    baking: 'Currently Baking Fresh in the Oven 🍫',
    out_for_delivery: 'Out for Delivery 🛵',
    delivered: 'Delivered! Enjoy your brownies 🤎',
    cancelled: 'Cancelled',
  };
  const msg = `Hi ${order.customer_name}! Update on your Cocoa & Crumb order *${
    order.order_number
  }*: ${statusLabels[order.order_status] || order.order_status}.`;
  return buildWhatsAppLink(`91${order.customer_phone.slice(-10)}`, msg);
}
