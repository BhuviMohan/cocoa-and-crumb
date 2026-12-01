'use client';

import React, { useState } from 'react';
import { Gift, Send, MessageCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export default function BulkOrdersPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('Birthday Party');
  const [estimatedBoxes, setEstimatedBoxes] = useState(15);
  const [eventDate, setEventDate] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          eventType,
          estimatedBoxes: Number(estimatedBoxes),
          eventDate,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit enquiry', 'error');
      } else {
        setSubmittedWaUrl(data.whatsappUrl);
        showToast('Enquiry sent! We will get back to you shortly.');
      }
    } catch {
      showToast('Failed to send enquiry', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5EBDD] text-[#C68642] text-xs font-bold uppercase tracking-wider">
          <Gift className="w-3.5 h-3.5" />
          Parties &amp; Corporate Gifting
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723]">
          Custom &amp; Bulk Brownie Orders
        </h1>
        <p className="text-sm sm:text-base text-[#5D4037] max-w-xl mx-auto">
          Wedding favours, Diwali hampers, team celebrations, or birthday
          return gifts — custom ribbons, branding tags, and 100% eggless
          batches available.
        </p>
      </div>

      {submittedWaUrl ? (
        <div className="bg-white rounded-3xl p-8 border border-[#3E2723]/10 text-center space-y-4 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-[#3E2723]">
            Enquiry Received!
          </h2>
          <p className="text-sm text-[#5D4037]">
            Thank you! For an instant chat with our baker about custom boxes and
            bulk pricing, tap below:
          </p>
          <a
            href={submittedWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white font-semibold px-6 py-3 text-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Continue on WhatsApp
          </a>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[#3E2723]/10 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="bulk-name" className="block text-xs font-semibold text-[#5D4037] mb-1">
                Your Name *
              </label>
              <input
                id="bulk-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bulk-phone" className="block text-xs font-semibold text-[#5D4037] mb-1">
                WhatsApp / Mobile *
              </label>
              <input
                id="bulk-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="bulk-event" className="block text-xs font-semibold text-[#5D4037] mb-1">
                Occasion *
              </label>
              <select
                id="bulk-event"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
              >
                <option>Birthday Party</option>
                <option>Corporate Gifting</option>
                <option>Wedding Favours</option>
                <option>Festive Hamper</option>
                <option>Other Event</option>
              </select>
            </div>
            <div>
              <label htmlFor="bulk-boxes" className="block text-xs font-semibold text-[#5D4037] mb-1">
                Estimated Boxes (min 5) *
              </label>
              <input
                id="bulk-boxes"
                type="number"
                min={5}
                required
                value={estimatedBoxes}
                onChange={(e) => setEstimatedBoxes(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bulk-date" className="block text-xs font-semibold text-[#5D4037] mb-1">
                Event Date
              </label>
              <input
                id="bulk-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bulk-email" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Email (optional)
            </label>
            <input
              id="bulk-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
            />
          </div>

          <div>
            <label htmlFor="bulk-msg" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Flavour Preferences / Custom Packaging Notes
            </label>
            <textarea
              id="bulk-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Need 20 eggless boxes of 4 with gold ribbon and custom thank-you tag"
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C68642] hover:bg-[#B07232] text-white font-semibold py-3.5 text-sm transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Send Bulk Enquiry
          </button>
        </form>
      )}
    </div>
  );
}
