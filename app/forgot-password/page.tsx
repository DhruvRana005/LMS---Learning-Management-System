'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await res.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Identity verified! Security code dispatched. Redirecting...' });
        sessionStorage.setItem('reset_email', email);
        setTimeout(() => router.push('/reset-password'), 2500);
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to dispatch verification code' });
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
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-50 rounded-full blur-[150px] opacity-60"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-white p-10 md:p-12 rounded-[2.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)] border border-black/5">
          <header className="mb-10 text-center md:text-left">
            <button 
              onClick={() => router.push('/login')}
              className="mb-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Back to Login
            </button>
            <h1 className="font-headline text-4xl font-black tracking-tighter text-black mb-3">Forgot <span className="text-indigo-600">Password?</span></h1>
            <p className="text-black/40 font-bold text-sm tracking-tight leading-relaxed">Enter your registered corporate email. We'll send you a 6-digit verification code to reset your access key.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="group">
              <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3 group-focus-within:text-indigo-600 transition-colors">Corporate Email</label>
              <div className="relative">
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@architect.com"
                  required
                  className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-4 text-black font-bold placeholder:text-black/20 focus:bg-white focus:border-indigo-500/20 focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none"
                />
                <span className="material-symbols-outlined absolute right-6 top-1/2 -translate-y-1/2 text-black/10">mail</span>
              </div>
            </div>

            {message && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-xl text-xs font-bold leading-relaxed border ${
                  message.type === 'success' 
                    ? 'bg-green-50 text-green-700 border-green-100' 
                    : 'bg-red-50 text-red-700 border-red-100'
                }`}
              >
                {message.text}
              </motion.div>
            )}

            <button 
              disabled={isLoading}
              className="w-full py-5 bg-black text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl shadow-xl hover:shadow-2xl hover:translate-y-[-2px] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Sending OTP...
                </>
              ) : (
                <>
                  Get Verification Code
                  <span className="material-symbols-outlined text-sm">send</span>
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
