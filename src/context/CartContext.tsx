import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAuth} from './AuthContext';

const getCartStorageKey = (uid: string) => `cartItems_${uid}`;

export type CartItem = {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
};

type CartContextValue = {
  cartItems: CartItem[];
  totalItems: number;
  subtotal: number;
  addToCart: (product: Omit<CartItem, 'quantity'>) => void;
  incrementQuantity: (id: string) => void;
  decrementQuantity: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
};

const CartContext = createContext<CartContextValue>({
  cartItems: [],
  totalItems: 0,
  subtotal: 0,
  addToCart: () => {},
  incrementQuantity: () => {},
  decrementQuantity: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  isInCart: () => false,
});

export function CartProvider({children}: {children: React.ReactNode}) {
  const {user} = useAuth();
  const uid = user?.uid ?? null;
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!uid) {
      setCartItems([]);
      return;
    }
    let active = true;
    const loadCart = async () => {
      try {
        const raw = await AsyncStorage.getItem(getCartStorageKey(uid));
        if (!active) {
          return;
        }
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCartItems(parsed);
            return;
          }
        }
        setCartItems([]);
      } catch (err) {
        console.log('Error loading cart:', err);
      }
    };
    loadCart();
    return () => {
      active = false;
    };
  }, [uid]);

  const persist = useCallback(
    async (items: CartItem[]) => {
      if (!uid) {
        return;
      }
      try {
        await AsyncStorage.setItem(getCartStorageKey(uid), JSON.stringify(items));
      } catch (err) {
        console.log('Error saving cart:', err);
      }
    },
    [uid],
  );

  const addToCart = useCallback(
    (product: Omit<CartItem, 'quantity'>) => {
      setCartItems(prev => {
        const existingIndex = prev.findIndex(item => item.id === product.id);
        let updated: CartItem[];
        if (existingIndex !== -1) {
          updated = prev.map((item, idx) =>
            idx === existingIndex
              ? {...item, quantity: item.quantity + 1}
              : item,
          );
        } else {
          updated = [...prev, {...product, quantity: 1}];
        }
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const incrementQuantity = useCallback(
    (id: string) => {
      setCartItems(prev => {
        const updated = prev.map(item =>
          item.id === id ? {...item, quantity: item.quantity + 1} : item,
        );
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const decrementQuantity = useCallback(
    (id: string) => {
      setCartItems(prev => {
        const updated = prev
          .map(item =>
            item.id === id ? {...item, quantity: item.quantity - 1} : item,
          )
          .filter(item => item.quantity > 0);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const removeFromCart = useCallback(
    (id: string) => {
      setCartItems(prev => {
        const updated = prev.filter(item => item.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    persist([]);
  }, [persist]);

  const isInCart = useCallback(
    (id: string) => cartItems.some(item => item.id === id),
    [cartItems],
  );

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        subtotal,
        addToCart,
        incrementQuantity,
        decrementQuantity,
        removeFromCart,
        clearCart,
        isInCart,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
