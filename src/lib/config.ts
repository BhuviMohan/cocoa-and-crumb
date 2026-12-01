export const SITE_CONFIG = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || 'Cocoa & Crumb',
  bakerName: 'Sinthuja Mohan',
  tagline: 'Small-Batch Fudgy Brownies, Baked Fresh to Order',
  city: 'West Tambaram, Chennai',
  defaultDeliveryAreas:
    'All over Tamil Nadu & Karnataka',
  currency: 'INR',
  currencySymbol: '₹',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919384227162',
  ownerPhoneDisplay: '+91 9384227162',
  ownerEmail: process.env.OWNER_NOTIFICATION_EMAIL || 'sinthumohan451@gmail.com',
  instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || '_cocoa.crumb_',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  pickupAddress:
    'Cocoa & Crumb Home Kitchen (Baker: Sinthuja Mohan), West Tambaram - 600063',
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
