import { Resend } from 'resend';
import { SITE_CONFIG, formatINR } from '@/lib/config';
import type { BulkEnquiry, Order } from '@/types/database';

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || `${SITE_CONFIG.brandName} <onboarding@resend.dev>`;

export async function sendOrderConfirmationEmail(order: Order): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const itemsHtml = (order.items ?? [])
    .map(
      (i) =>
        `<li>${i.quantity} × <strong>${i.product_name}</strong> (${i.variant_label}) — ${formatINR(i.line_total_inr)}</li>`
    )
    .join('');

  if (order.customer_email) {
    await resend.emails
      .send({
        from: FROM_EMAIL,
        to: order.customer_email,
        subject: `Order Confirmed: ${order.order_number} | ${SITE_CONFIG.brandName}`,
        html: `
          <div style="font-family: sans-serif; color: #3E2723; max-width: 560px; margin: auto;">
            <h2>Thank you, ${order.customer_name}! 🍫</h2>
            <p>We've received your brownie order <strong>${order.order_number}</strong>.</p>
            <p><strong>Scheduled for:</strong> ${order.delivery_date} (${order.delivery_slot})</p>
            <ul>${itemsHtml}</ul>
            <p><strong>Total:</strong> ${formatINR(order.total_inr)} (${order.payment_method.toUpperCase()})</p>
            <p>Track your order anytime at ${SITE_CONFIG.siteUrl}/track</p>
          </div>
        `,
      })
      .catch(() => {});
  }

  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL;
  if (ownerEmail) {
    await resend.emails
      .send({
        from: FROM_EMAIL,
        to: ownerEmail,
        subject: `New Order ${order.order_number} (${formatINR(order.total_inr)})`,
        html: `
          <div style="font-family: sans-serif; color: #3E2723;">
            <h3>New Order Received: ${order.order_number}</h3>
            <p><strong>Customer:</strong> ${order.customer_name} (${order.customer_phone})</p>
            <p><strong>Fulfillment:</strong> ${order.fulfillment_type} on ${order.delivery_date} (${order.delivery_slot})</p>
            <ul>${itemsHtml}</ul>
            <p><strong>Total:</strong> ${formatINR(order.total_inr)}</p>
          </div>
        `,
      })
      .catch(() => {});
  }
}

export async function sendOrderStatusUpdateEmail(order: Order): Promise<void> {
  const resend = getResendClient();
  if (!resend || !order.customer_email) return;

  await resend.emails
    .send({
      from: FROM_EMAIL,
      to: order.customer_email,
      subject: `Order ${order.order_number} Update: ${order.order_status.replace(/_/g, ' ').toUpperCase()}`,
      html: `
        <div style="font-family: sans-serif; color: #3E2723; max-width: 560px;">
          <h2>Order Update: ${order.order_number}</h2>
          <p>Hi ${order.customer_name}, your brownie order status is now: <strong>${order.order_status.replace(/_/g, ' ')}</strong>.</p>
          <p>Track live progress at ${SITE_CONFIG.siteUrl}/track</p>
        </div>
      `,
    })
    .catch(() => {});
}

export async function sendBulkEnquiryOwnerEmail(
  enquiry: BulkEnquiry
): Promise<void> {
  const resend = getResendClient();
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL;
  if (!resend || !ownerEmail) return;

  await resend.emails
    .send({
      from: FROM_EMAIL,
      to: ownerEmail,
      subject: `New Bulk/Party Enquiry from ${enquiry.name} (${enquiry.estimated_boxes} boxes)`,
      html: `
        <div style="font-family: sans-serif; color: #3E2723;">
          <h3>Bulk Order Enquiry</h3>
          <p><strong>Name:</strong> ${enquiry.name}</p>
          <p><strong>Phone:</strong> ${enquiry.phone}</p>
          <p><strong>Event:</strong> ${enquiry.event_type}</p>
          <p><strong>Estimated Boxes:</strong> ${enquiry.estimated_boxes}</p>
          <p><strong>Event Date:</strong> ${enquiry.event_date || 'Flexible'}</p>
          <p><strong>Notes:</strong> ${enquiry.message || '-'}</p>
        </div>
      `,
    })
    .catch(() => {});
}
