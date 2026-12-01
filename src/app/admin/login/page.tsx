'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState('admin@cocoaandcrumb.in');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Login failed', 'error');
        setLoading(false);
        return;
      }
      showToast('Welcome back to your bakery dashboard!');
      router.push('/admin');
      router.refresh();
    } catch {
      showToast('Login failed', 'error');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl p-8 border border-[#3E2723]/10 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#3E2723] text-[#FFF8F0] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#3E2723]">
            Baker&apos;s Admin Portal
          </h1>
          <p className="text-xs text-[#795548]">
            Sign in to manage orders, brownies, and delivery slots.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#3E2723] hover:bg-[#2C1814] text-[#FFF8F0] font-semibold py-3 text-sm transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <div className="p-3 rounded-2xl bg-[#FFF8F0] border border-[#C68642]/30 text-xs text-[#5D4037]">
          <strong className="text-[#3E2723]">Local Demo Credentials:</strong>{' '}
          <code>admin@cocoaandcrumb.in</code> / <code>brownielove</code>
        </div>
      </div>
    </div>
  );
}
