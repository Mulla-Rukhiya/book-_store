import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'bookstore_cart';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (book, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.book._id === book._id);
      if (existing) {
        return prev.map((i) =>
          i.book._id === book._id
            ? { ...i, quantity: Math.min(i.quantity + quantity, book.stock) }
            : i
        );
      }
      return [...prev, { book, quantity: Math.min(quantity, book.stock) }];
    });
  };

  const updateQuantity = (bookId, quantity) => {
    setItems((prev) =>
      prev.map((i) => (i.book._id === bookId ? { ...i, quantity: Math.max(1, quantity) } : i))
    );
  };

  const removeFromCart = (bookId) => {
    setItems((prev) => prev.filter((i) => i.book._id !== bookId));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.quantity * i.book.price, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
