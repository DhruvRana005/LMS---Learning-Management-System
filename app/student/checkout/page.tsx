'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Script from 'next/script';

export default function CheckoutPage() {
  const { cart, getCartTotal } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);


  const subtotal = getCartTotal();
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  useEffect(() => {
    if (cart.length === 0) {
      router.push('/student/cart');
    }
  }, [cart, router]);

  if (cart.length === 0) {
    return null;
  }

  const handlePayment = async () => {
    if (typeof window === 'undefined' || !(window as any).Razorpay) {
      alert("Razorpay SDK not loaded. Please try again.");
      return;
    }

    setIsProcessing(true);
    
    try {
      // 1. Create Order via Backend API
      const orderResponse = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.error || "Failed to create order");
      }

      const orderData = await orderResponse.json();

      // 2. Configure Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "LMS Architectural Hub",
        description: `Enrollment in ${cart.length} Technical Tracks`,
        order_id: orderData.id,
        handler: async function (response: any) {
          // 3. Verify Payment on Backend
          try {
            const verifyResponse = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                courseIds: cart.map(item => item._id).filter(id => !!id)
              }),
            });

            if (verifyResponse.ok) {
              router.push('/student/payment-success');
            } else {
              const errorData = await verifyResponse.json();
              alert(`Payment Verification Failed: ${errorData.error}`);
              setIsProcessing(false);
            }
          } catch (err) {
            console.error("Verification error:", err);
            alert("Something went wrong during verification.");
            setIsProcessing(false);
          }
        },
        prefill: {
          name: session?.user?.name || "",
          email: session?.user?.email || "",
        },
        theme: {
          color: "#4f46e5", // Indigo-600
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          }
        }
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      console.error("Payment error:", err);
      alert(err.message || "Initialization failed. Check your API keys.");
      setIsProcessing(false);
    }
  };

  return (
    <main className="bg-white text-black min-h-screen pt-32 pb-24 px-8 selection:bg-indigo-600 selection:text-white">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <div className="max-w-7xl mx-auto">
        <header className="mb-16">
          <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter mb-4 text-black/20">Secure <span className="text-black">Checkout</span></h1>
          <p className="text-lg text-black/40 font-bold uppercase tracking-widest leading-none">Confirm your order summary</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* Main Checkout Section */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* User Info (Read Only Simulation) */}
            <section className="bg-gray-50 p-10 rounded-[2.5rem] border border-black/5">
              <div className="flex items-center gap-4 mb-8">
                <span className="material-symbols-outlined text-4xl text-indigo-600">verified_user</span>
                <h2 className="font-headline text-2xl font-black tracking-tight">Personal Details</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Full Name</label>
                  <p className="text-xl font-bold border-b border-black/10 pb-4">{session?.user?.name || 'Loading...'}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Email Address</label>
                  <p className="text-xl font-bold border-b border-black/10 pb-4">{session?.user?.email || 'Loading...'}</p>
                </div>
              </div>
            </section>

            {/* Real Payment Guarantee block */}
            <section className="bg-indigo-50 p-6 md:p-10 rounded-[2.5rem] border border-indigo-100 flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-headline text-xl md:text-2xl font-black tracking-tight mb-2 text-indigo-900">Secure Razorpay Active</h3>
                <p className="text-indigo-900/60 font-bold text-xs md:text-sm tracking-tight w-full md:w-3/4">Your transaction is protected by 256-bit SSL encryption. Course enrollment will be granted immediately upon successful verification.</p>
              </div>
              <span className="material-symbols-outlined text-[4rem] md:text-[6rem] text-indigo-200 hidden sm:block">verified</span>
            </section>
          </div>

          {/* Sticky Order Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-32 space-y-8">
            <div className="bg-black text-white p-10 rounded-[2.5rem] shadow-[0_48px_80px_-16px_rgba(0,0,0,0.3)]">
              <h2 className="font-headline text-3xl font-black tracking-tight mb-8">Order Summary</h2>
              
              <div className="space-y-6 mb-10 overflow-auto max-h-[30vh] custom-scrollbar pr-2">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start">
                    <div className="flex flex-col">
                      <span className="text-sm font-black tracking-tight">{item.title}</span>
                      <span className="text-[10px] text-white/40 uppercase tracking-widest">{item.instructor}</span>
                    </div>
                    <span className="text-sm font-black">{item.price}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-6 pb-8 border-b border-white/10">
                <div className="flex justify-between items-center text-white/40">
                  <span className="font-bold uppercase tracking-widest text-xs">Subtotal</span>
                  <span className="text-lg font-black tracking-tight">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-white/40">
                  <span className="font-bold uppercase tracking-widest text-xs">GST (18%)</span>
                  <span className="text-lg font-black tracking-tight">₹{gst.toLocaleString()}</span>
                </div>
              </div>

              <div className="py-8 flex justify-between items-center mb-8">
                <span className="text-white font-black uppercase tracking-widest text-sm">Amount Due</span>
                <span className="text-4xl font-black tracking-tighter text-indigo-400">₹{total.toLocaleString()}</span>
              </div>

              <button 
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full py-6 bg-indigo-600 text-white font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-500 transition-all active:scale-95 text-xs shadow-2xl flex items-center justify-center gap-2"
              >
                {isProcessing ? 'Processing...' : `Pay ₹${total.toLocaleString()} Now`}
                {!isProcessing && <span className="material-symbols-outlined text-sm">arrow_forward</span>}
              </button>

              <p className="text-[10px] text-center text-white/20 uppercase tracking-widest mt-8 flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-sm">lock</span>
                256-bit SSL encrypted payment
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
