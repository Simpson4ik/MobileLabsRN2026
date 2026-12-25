import { createContext, useContext, useState } from "react";

import { MAX_QUANTITY } from "@/constants/shop";
import { useAuth } from "@/context/AuthContext";

const CartContext = createContext(null);

const clampQuantity = (quantity) => Math.min(Math.max(quantity, 1), MAX_QUANTITY);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // Кошик живе лише в пам'яті. ownerId потрібен, щоб після зміни акаунта не показати чужий кошик
  const [cart, setCart] = useState({ ownerId: null, items: [] });
  const items = cart.ownerId === userId ? cart.items : [];

  const updateItems = (update) =>
    setCart((prev) => ({
      ownerId: userId,
      items: update(prev.ownerId === userId ? prev.items : []),
    }));

  const addItem = (product, quantity = 1) =>
    updateItems((prev) => {
      const exists = prev.some((item) => item.product_id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: clampQuantity(item.quantity + quantity) }
            : item,
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          title: product.title,
          price: product.price,
          image_url: product.image_url,
          quantity: clampQuantity(quantity),
        },
      ];
    });

  const setQuantity = (productId, quantity) =>
    updateItems((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, quantity: clampQuantity(quantity) } : item,
      ),
    );

  const removeItem = (productId) =>
    updateItems((prev) => prev.filter((item) => item.product_id !== productId));

  const clearCart = () => updateItems(() => []);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  // Округлення до копійок прибирає похибку дробових чисел
  const total = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;

  const value = { items, count, total, addItem, setQuantity, removeItem, clearCart };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
