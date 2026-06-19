'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Course {
  _id?: string;
  title: string;
  instructor: string;
  price: string;
  rating: string;
  students: string;
  category: string;
  image: string;
}

interface CartContextType {
  cart: Course[];
  addToCart: (course: Course) => void;
  removeFromCart: (title: string) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Course[]>([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('lms-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
  }, []);

  // Save cart to localStorage on changes
  useEffect(() => {
    localStorage.setItem('lms-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (course: Course) => {
    if (!cart.find((c) => c.title === course.title)) {
      setCart((prev) => [...prev, course]);
    }
  };

  const removeFromCart = (title: string) => {
    setCart((prev) => prev.filter((c) => c.title !== title));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((total, course) => {
      const price = parseInt(course.price.replace(/[^\d]/g, ''));
      return total + price;
    }, 0);
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, getCartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
