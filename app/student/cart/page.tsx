'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cart, removeFromCart, getCartTotal } = useCart();
  const router = useRouter();

  const subtotal = getCartTotal();
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  if (cart.length === 0) {
    return (
      <main className="bg-white text-black min-h-screen pt-32 px-8 flex flex-col items-center justify-center text-center">
        <span className="material-symbols-outlined text-[8rem] text-black/5 mb-8">shopping_cart_off</span>
        <h1 className="font-headline text-4xl font-black mb-4">Your cart is empty.</h1>
        <p className="text-black/60 max-w-md mb-10 leading-relaxed text-lg">
          It looks like you haven't added any curated paths to your library yet. Start your journey by exploring our tracks.
        </p>
        <a href="/#courses" className="px-10 py-4 bg-black text-white font-black rounded-xl hover:opacity-80 transition-all active:scale-95 shadow-2xl">
          Explore Courses
        </a>
      </main>
    );
  }

  return (
    <main className="bg-white text-black min-h-screen pt-32 pb-24 px-8 selection:bg-indigo-600 selection:text-white">
      <div className="max-w-7xl mx-auto">
        <header className="mb-16">
          <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter mb-4">Your <span className="text-black/20">Cart</span></h1>
          <p className="text-lg text-black/40 font-bold uppercase tracking-widest">{cart.length} Course{cart.length > 1 ? 's' : ''} Selected</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-8">
            {cart.map((item, idx) => (
              <div key={idx} className="flex flex-col md:flex-row gap-8 items-start md:items-center p-6 border border-black/5 rounded-[2rem] hover:shadow-xl transition-all duration-500 bg-white group">
                <div className="w-full md:w-48 aspect-video rounded-2xl overflow-hidden shadow-lg border border-black/5 grayscale hover:grayscale-0 transition-all duration-700">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-2">
                  <span className="text-[10px] font-black tracking-[0.2em] uppercase text-indigo-600">{item.instructor}</span>
                  <h3 className="font-headline text-2xl font-black tracking-tight uppercase leading-tight">{item.title}</h3>
                  <div className="flex items-center gap-2 text-black/40">
                    <span className="material-symbols-outlined text-sm">school</span>
                    <span className="text-xs font-bold uppercase tracking-widest">{item.category}</span>
                  </div>
                </div>
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-black/5">
                  <span className="text-2xl font-black text-black">{item.price}</span>
                  <button 
                    onClick={() => removeFromCart(item.title)}
                    className="flex items-center gap-2 text-[10px] font-black tracking-[0.2em] uppercase text-black/30 hover:text-red-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">delete</span>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Summary */}
          <div className="lg:col-span-4">
            <div className="bg-black text-white p-10 rounded-[2.5rem] shadow-[0_48px_80px_-16px_rgba(0,0,0,0.3)] sticky top-32">
              <h2 className="font-headline text-3xl font-black tracking-tight mb-8">Summary</h2>
              
              <div className="space-y-6 pb-8 border-b border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-white/40 font-bold uppercase tracking-widest text-xs">Subtotal</span>
                  <span className="text-lg font-black tracking-tight">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-white/40 font-bold uppercase tracking-widest text-xs">GST</span>
                    <span className="text-[10px] text-white/20 uppercase tracking-widest mt-1">Standard 18% Rate</span>
                  </div>
                  <span className="text-lg font-black tracking-tight">₹{gst.toLocaleString()}</span>
                </div>
              </div>

              <div className="py-8 flex justify-between items-center">
                <span className="text-white font-black uppercase tracking-widest text-sm">Total Amount</span>
                <span className="text-4xl font-black tracking-tighter text-indigo-400">₹{total.toLocaleString()}</span>
              </div>

              <button 
                onClick={() => router.push('/student/checkout')}
                className="w-full py-5 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-white/90 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                Proceed to Checkout
                <span className="material-symbols-outlined">trending_flat</span>
              </button>

              <div className="mt-8 flex items-center justify-center gap-6 opacity-30">
                <span className="material-symbols-outlined text-4xl">verified_user</span>
                <span className="material-symbols-outlined text-4xl">lock</span>
                <span className="material-symbols-outlined text-4xl">payments</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
