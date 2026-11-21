'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, MenuItem } from '@/types';

interface CartContextType {
  cart: CartItem[];
  kitchenId: string | null;
  kitchenName: string | null;
  addToCart: (item: MenuItem, kitchenName: string, selectedOptions?: string[]) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [kitchenId, setKitchenId] = useState<string | null>(null);
  const [kitchenName, setKitchenName] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cloud_kitchen_cart');
      const savedKitchen = localStorage.getItem('cloud_kitchen_meta');
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedKitchen) {
        const meta = JSON.parse(savedKitchen);
        setKitchenId(meta.kitchenId);
        setKitchenName(meta.kitchenName);
      }
    } catch {
      // ignore
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    try {
      localStorage.setItem('cloud_kitchen_cart', JSON.stringify(cart));
      if (kitchenId && kitchenName) {
        localStorage.setItem('cloud_kitchen_meta', JSON.stringify({ kitchenId, kitchenName }));
      } else if (cart.length === 0) {
        localStorage.removeItem('cloud_kitchen_meta');
      }
    } catch {
      // ignore
    }
  }, [cart, kitchenId, kitchenName]);

  const addToCart = (item: MenuItem, kName: string, selectedOptions?: string[]) => {
    // If cart has items from another kitchen, confirm reset
    if (kitchenId && kitchenId !== item.kitchenId && cart.length > 0) {
      if (!confirm(`Your cart already contains items from "${kitchenName}". Do you want to reset your cart to order from "${kName}"?`)) {
        return;
      }
      setCart([{ ...item, quantity: 1, selectedOptions }]);
      setKitchenId(item.kitchenId);
      setKitchenName(kName);
      return;
    }

    setKitchenId(item.kitchenId);
    setKitchenName(kName);

    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1, selectedOptions: selectedOptions || i.selectedOptions } : i);
      }
      return [...prev, { ...item, quantity: 1, selectedOptions }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const filtered = prev.filter(i => i.id !== itemId);
      if (filtered.length === 0) {
        setKitchenId(null);
        setKitchenName(null);
      }
      return filtered;
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      return prev
        .map(i => {
          if (i.id === itemId) {
            const newQty = i.quantity + delta;
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        .filter((i): i is CartItem => i !== null);
    });
  };

  const clearCart = () => {
    setCart([]);
    setKitchenId(null);
    setKitchenName(null);
    try {
      localStorage.removeItem('cloud_kitchen_cart');
      localStorage.removeItem('cloud_kitchen_meta');
    } catch {
      // ignore
    }
  };

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        kitchenId,
        kitchenName,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
