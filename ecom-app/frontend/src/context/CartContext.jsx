import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  const [toast, setToast] = useState(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart({ items: [], subtotal: 0, itemCount: 0 });
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setCart(data);
    } catch (e) {
      // silent — cart just stays empty if unauthenticated/expired
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function showToast(message, tone = 'success') {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 2500);
  }

  async function addToCart(productId, quantity = 1) {
    try {
      const { data } = await api.post('/cart', { productId, quantity });
      setCart(data);
      showToast('Added to cart');
    } catch (e) {
      showToast(e.response?.data?.message || 'Could not add to cart', 'error');
      throw e;
    }
  }

  async function updateQuantity(itemId, quantity) {
    const { data } = await api.patch(`/cart/${itemId}`, { quantity });
    setCart(data);
  }

  async function removeItem(itemId) {
    const { data } = await api.delete(`/cart/${itemId}`);
    setCart(data);
    showToast('Removed from cart');
  }

  async function clearCart() {
    const { data } = await api.delete('/cart');
    setCart(data);
  }

  return (
    <CartContext.Provider value={{ cart, refresh, addToCart, updateQuantity, removeItem, clearCart, toast, showToast }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
