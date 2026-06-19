'use client';

import React from 'react';
import { SessionProvider } from 'next-auth/react';
import { CartProvider } from '../context/CartContext';
import SessionMonitor from './SessionMonitor';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SessionMonitor />
      <CartProvider>
        {children}
      </CartProvider>
    </SessionProvider>
  );
}
