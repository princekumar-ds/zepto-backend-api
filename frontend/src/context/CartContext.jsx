import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'zepto_cart';
const CartContext = createContext(null);

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function normalizeProductForCart(product) {
  return {
    product_id: Number(product.product_id),
    prod_name: product.prod_name,
    price: Number(product.product_price ?? product.price ?? 0),
    category: product.product_category ?? product.category ?? 'General',
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((product, qty = 1) => {
    const normalized = normalizeProductForCart(product);
    const addQty = Math.max(1, parseInt(qty, 10) || 1);

    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === normalized.product_id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === normalized.product_id
            ? { ...i, quantity: i.quantity + addQty, price: normalized.price }
            : i
        );
      }
      return [...prev, { ...normalized, quantity: addQty }];
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const id = Number(productId);
    const nextQty = parseInt(quantity, 10);
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i.product_id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.product_id === id ? { ...i, quantity: nextQty } : i))
    );
  }, []);

  const increment = useCallback((product) => {
    const normalized = normalizeProductForCart(product);
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === normalized.product_id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === normalized.product_id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { ...normalized, quantity: 1 }];
    });
  }, []);

  const decrement = useCallback((productId) => {
    const id = Number(productId);
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === id);
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        return prev.filter((i) => i.product_id !== id);
      }
      return prev.map((i) =>
        i.product_id === id ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  }, []);

  const removeItem = useCallback((productId) => {
    const id = Number(productId);
    setItems((prev) => prev.filter((i) => i.product_id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId) => {
      const id = Number(productId);
      return items.find((i) => i.product_id === id)?.quantity || 0;
    },
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      addItem,
      updateQuantity,
      increment,
      decrement,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      totalItems,
      subtotal,
      addItem,
      updateQuantity,
      increment,
      decrement,
      removeItem,
      clearCart,
      getItemQuantity,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
