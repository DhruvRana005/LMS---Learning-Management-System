'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('reset_email');
    if (!storedEmail) {
      router.push('/forgot-password');
    } else {
      setEmail(storedEmail);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const result = await res.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Security credentials updated successfully! Redirecting to hub...' });
        sessionStorage.removeItem('reset_email');
        setTimeout(() => router.push('/login'), 2500);
      } else {
        setMessage({ type: 'error', text: result.error || 'Identity update failed' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white flex items-center justify-center p-6 selection:bg-black selection:text-white relative overflow-hidden">
      {/* Decorative Blur */}
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-slate-100 rounded-full blur-[120px] opacity-40"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-white p-10 md:p-12 rounded-[2.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)] border border-black/5">
          <header className="mb-10 text-center">
            <h1 className="font-headline text-3xl font-black tracking-tighter text-black mb-2 uppercase italic">Verify & <span className="text-indigo-600 not-italic">Update</span></h1>
            <p className="text-black/40 font-bold text-xs tracking-tight uppercase">Enter the 6-digit code sent to {email}</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="group">
              <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3 group-focus-within:text-black">Verification Code</label>
              <input 
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000 000"
                required
                className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 text-center text-3xl font-black tracking-[0.4em] text-black placeholder:text-black/5 focus:bg-white focus:border-black/5 focus:ring-4 focus:ring-black/5 transition-all outline-none"
              />
            </div>

            <div className="space-y-6">
              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3 group-focus-within:text-black">New Access Key</label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-gray-50 border border-transparent rounded-xl px-6 py-4 text-black font-bold focus:bg-white focus:border-black/5 transition-all outline-none"
                />
              </div>

              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3 group-focus-within:text-black">Confirm New Key</label>
                <input 
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-gray-50 border border-transparent rounded-xl px-6 py-4 text-black font-bold focus:bg-white focus:border-black/5 transition-all outline-none"
                />
              </div>
            </div>

            {message && (
              <motion.div className={`p-4 rounded-xl text-xs font-black tracking-tight ${message.type === 'success' ? 'bg-indigo-600 text-white shadow-xl italic' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                {message.text}
              </motion.div>
            )}

            <button 
              disabled={isLoading}
              className="w-full py-6 bg-black text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl shadow-xl hover:shadow-2xl hover:translate-y-[-2px] transition-all active:scale-95 disabled:opacity-50"
            >
              {isLoading ? 'Decrypting & Updating...' : 'Securely Reset Password'}
            </button>
          </form>

          <button 
            type="button"
            onClick={() => router.push('/forgot-password')}
            className="mt-8 w-full text-center text-[10px] font-black uppercase tracking-widest text-black/20 hover:text-indigo-600 transition-colors"
          >
            Resend Verification Code?
          </button>
        </div>
      </motion.div>
    </main>
  );
}
