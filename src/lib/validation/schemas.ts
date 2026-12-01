import { z } from 'zod';

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
  boxMessage: z.string().max(80).optional(),
});

export const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, 'Please enter your name').max(100),
    customerPhone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$|^\+?91[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
    customerEmail: z
      .string()
      .trim()
      .email('Enter a valid email')
      .optional()
      .or(z.literal('')),
    fulfillmentType: z.enum(['delivery', 'pickup']),
    deliveryAddress: z.string().trim().max(300).optional().or(z.literal('')),
    deliveryPincode: z.string().trim().max(10).optional().or(z.literal('')),
    deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date'),
    deliverySlot: z.string().trim().min(2, 'Choose a time slot'),
    couponCode: z.string().trim().max(30).optional().or(z.literal('')),
    paymentMethod: z.enum(['razorpay', 'cod']),
    notes: z.string().trim().max(300).optional().or(z.literal('')),
    items: z.array(checkoutItemSchema).min(1, 'Your cart is empty'),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentType === 'delivery') {
      if (!data.deliveryAddress || data.deliveryAddress.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['deliveryAddress'],
          message: 'Please enter your full delivery address',
        });
      }
      if (!data.deliveryPincode || !/^\d{6}$/.test(data.deliveryPincode)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['deliveryPincode'],
          message: 'Enter a valid 6-digit pincode',
        });
      }
    }
  });

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(3, 'Enter your Order ID (e.g. CC-2026-1001)'),
  phone: z.string().trim().min(10, 'Enter the 10-digit phone number used for the order'),
});

export const reviewSchema = z.object({
  productId: z.string().optional().nullable(),
  customerName: z.string().trim().min(2, 'Enter your name').max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(8, 'Please write a short review (8+ chars)').max(500),
});

export const bulkEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(100),
  phone: z.string().trim().min(10, 'Enter a valid phone number').max(15),
  email: z.string().trim().email().optional().or(z.literal('')),
  eventType: z.string().trim().min(2, 'Specify event or gifting type').max(100),
  estimatedBoxes: z.number().int().min(5, 'Minimum 5 boxes for bulk enquiries').max(1000),
  eventDate: z.string().optional().or(z.literal('')),
  message: z.string().trim().max(600).optional().or(z.literal('')),
});
