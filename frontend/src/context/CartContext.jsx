import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // items: [{ cartItemId, menuItemId, productName, size, price, quantity, stockAvailable, category, obs }]
  const [items, setItems] = useState([]);

  const addItem = useCallback((menuItem) => {
    setItems(prev => {
      // Create a unique cart item ID based on menu item ID, observation, and extras
      const extrasStr = menuItem.extras?.map(e => e.id).sort().join('-') || '';
      const cartItemId = `${menuItem.menuItemId}_${menuItem.obs || ''}_${extrasStr}`;
      const existing = prev.find(i => i.cartItemId === cartItemId);
      
      if (existing) {
        if (existing.quantity >= menuItem.stockAvailable) return prev; // sem estoque
        return prev.map(i =>
          i.cartItemId === cartItemId
            ? { ...i, quantity: i.quantity + menuItem.quantity }
            : i
        );
      }
      
      if (menuItem.stockAvailable <= 0) return prev;
      return [...prev, { ...menuItem, cartItemId }];
    });
  }, []);

  const removeItem = useCallback((cartItemId) => {
    setItems(prev => {
      const existing = prev.find(i => i.cartItemId === cartItemId);
      if (!existing) return prev;
      if (existing.quantity === 1) return prev.filter(i => i.cartItemId !== cartItemId);
      return prev.map(i =>
        i.cartItemId === cartItemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  }, []);

  const removeEntireItem = useCallback((cartItemId) => {
    setItems(prev => prev.filter(i => i.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, removeEntireItem, clearCart, total, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
