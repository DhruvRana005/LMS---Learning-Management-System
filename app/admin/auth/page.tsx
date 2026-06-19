'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminAuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      router.push('/');
    } else {
      router.push('/admin');
    }
  };

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-8 selection:bg-indigo-600 selection:text-white relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-800 rounded-full blur-[120px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-white/5 rounded-3xl border border-white/10 mb-8 backdrop-blur-xl">
             <span className="material-symbols-outlined text-4xl text-indigo-400">admin_panel_settings</span>
          </div>
          <h1 className="font-headline text-4xl md:text-5xl font-black text-white tracking-tighter uppercase mb-2">
            System <span className="text-white/20">Control</span>
          </h1>
          <p className="text-[10px] font-black tracking-[0.4em] uppercase text-white/30">LMS Administrative Gateway</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">


          <div className="space-y-4">
            <div className="group relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 material-symbols-outlined text-white/20 group-focus-within:text-indigo-400 transition-colors">alternate_email</span>
              <input 
                type="email"
                required
                placeholder="ADMIN ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 pl-14 text-white font-headline font-bold text-sm tracking-widest placeholder:text-white/10 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all"
              />
            </div>
            <div className="group relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 material-symbols-outlined text-white/20 group-focus-within:text-indigo-400 transition-colors">lock_person</span>
              <input 
                type={showPassword ? "text" : "password"}
                required
                placeholder="PASSWORD ACCESS"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 pl-14 text-white font-headline font-bold text-sm tracking-widest placeholder:text-white/10 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all pr-14"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-xl">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-indigo-600 text-white font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-500 transition-all active:scale-95 text-xs shadow-2xl relative overflow-hidden group disabled:opacity-50"
          >
            <div className="relative z-10 flex items-center justify-center gap-3">
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">sync</span>
                  Authorizing...
                </>
              ) : (
                <>
                  Authenticate Entry
                  <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">key</span>
                </>
              )}
            </div>
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-white/5 text-center">
          <p className="text-[9px] font-black uppercase tracking-widest text-white/10 leading-relaxed max-w-xs mx-auto">
            This workspace is monitored. Unauthorized access attempts are logged and may be subject to platform-wide blacklisting.
          </p>
        </div>
      </motion.div>
    </main>
  );
}
