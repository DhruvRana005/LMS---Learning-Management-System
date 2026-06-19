'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const { clearCart, cart } = useCart();
  const [purchasedItems, setPurchasedItems] = useState<any[]>([]);
  const orderId = "ORD-" + Math.random().toString(36).substring(2, 10).toUpperCase();

  useEffect(() => {
    // Snapshot the cart immediately before it gets cleared
    if (cart.length > 0) {
      setPurchasedItems([...cart]);
      
      const enroll = async () => {
        try {
          const courseIds = cart.map(item => item._id).filter(id => !!id);
          const courseTitles = cart.map(item => item.title);
          
          await fetch('/api/student/enroll', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courseIds, courseTitles })
          });
          
          const existing = JSON.parse(localStorage.getItem('boughtCourses') || '[]');
          const newPurchases = cart.map(item => item._id || item.title);
          localStorage.setItem('boughtCourses', JSON.stringify([...new Set([...existing, ...newPurchases])]));
        } catch (err) {
          console.error("Failed to sync enrollment", err);
        }
      };
      enroll();
    }
    // Clear the global cart state
    clearCart();
  }, []);

  return (
    <main className="bg-white min-h-screen flex items-center justify-center p-8 selection:bg-indigo-600 selection:text-white">
      <div className="max-w-xl w-full text-center space-y-12">
        
        {/* Success Animation */}
        <div className="relative flex justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 12, stiffness: 200 }}
            className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center shadow-2xl"
          >
            <motion.span
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="material-symbols-outlined text-white text-6xl font-black"
            >
              check
            </motion.span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            className="absolute inset-0 bg-green-500 rounded-full blur-3xl -z-10"
          ></motion.div>
        </div>

        <div className="space-y-4">
          <h1 className="font-headline text-5xl font-black tracking-tighter text-black">Payment Successful!</h1>
          <p className="text-xl text-black/40 font-bold uppercase tracking-widest whitespace-nowrap">Your architectural journey begins now.</p>
        </div>

        {/* Order Details */}
        <div className="bg-gray-50 rounded-[2.5rem] p-10 border border-black/5 text-left space-y-6">
          <div className="flex justify-between items-center border-b border-black/5 pb-4">
            <span className="text-[10px] font-black uppercase text-black/40 tracking-widest">Order ID</span>
            <span className="font-bold tracking-tight">{orderId}</span>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase text-black/40 tracking-widest">Tracks Successfully Registered</span>
            <div className="flex flex-col gap-1">
              {purchasedItems.map((item, idx) => (
                <span key={idx} className="font-bold text-sm">{item.title}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <button 
            onClick={() => router.push('/student/my-courses')}
            className="w-full py-5 bg-black text-white font-black uppercase tracking-widest rounded-2xl hover:bg-black/80 transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3"
          >
            Go to My Courses
            <span className="material-symbols-outlined">school</span>
          </button>
        </div>
      </div>
    </main>
  );
}
