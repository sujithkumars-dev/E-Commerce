import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Product} from '../screens/WishListScreen';
import {useAuth} from './AuthContext';
import {fetchProductById} from '../services/productService';

const getWishlistStorageKey = (uid: string) => `wishlistItems_${uid}`;

type WishlistContextValue = {
  wishlistItems: Product[];
  likedIds: Record<string, boolean>;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (id: string) => boolean;
};

const WishlistContext = createContext<WishlistContextValue>({
  wishlistItems: [],
  likedIds: {},
  toggleWishlist: () => {},
  isInWishlist: () => false,
});

export function WishlistProvider({children}: {children: React.ReactNode}) {
  const {user, isAuthenticated} = useAuth();
  const uid = user?.uid ?? null;
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);

  useEffect(() => {
    if (!uid) {
      setWishlistItems([]);
      return;
    }
    let active = true;
    const loadWishlist = async () => {
      try {
        const raw = await AsyncStorage.getItem(getWishlistStorageKey(uid));
        if (!active) {
          return;
        }
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setWishlistItems(parsed);
            return;
          }
        }
        setWishlistItems([]);
      } catch (err) {
        console.log('Error loading wishlist:', err);
      }
    };
    loadWishlist();
    return () => {
      active = false;
    };
  }, [uid]);

  // Refresh saved wishlist items from Firestore once authenticated so stale images/prices stay in sync
  useEffect(() => {
    if (!isAuthenticated || !uid) {
      return;
    }
    let active = true;
    const storageKey = getWishlistStorageKey(uid);
    const syncWithFirestore = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw) {
          return;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) {
          return;
        }
        const freshList = await Promise.all(
          parsed.map(async (item: Product) => {
            const detail = await fetchProductById(item.id);
            if (!detail) {
              return null;
            }
            return {
              id: detail.id,
              name: detail.name,
              brand: detail.brand,
              price: `₹${detail.price}`,
              rating: detail.rating,
              image: detail.image,
              discount:
                detail.hasOffer && detail.offerLabel
                  ? detail.offerLabel
                  : undefined,
            } as Product;
          }),
        );
        if (!active) {
          return;
        }
        const valid = freshList.filter((x): x is Product => x !== null);
        setWishlistItems(valid);
        await AsyncStorage.setItem(storageKey, JSON.stringify(valid));
      } catch (err) {
        console.log('Error syncing wishlist with Firestore:', err);
      }
    };
    syncWithFirestore();
    return () => {
      active = false;
    };
  }, [isAuthenticated, uid]);

  const likedIds = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const item of wishlistItems) {
      map[item.id] = true;
    }
    return map;
  }, [wishlistItems]);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistItems(previous => {
        const exists = previous.some(item => item.id === product.id);
        const next = exists
          ? previous.filter(item => item.id !== product.id)
          : [product, ...previous];

        if (uid) {
          AsyncStorage.setItem(
            getWishlistStorageKey(uid),
            JSON.stringify(next),
          ).catch(err => console.log('Error saving wishlist:', err));
        }
        return next;
      });
    },
    [uid],
  );

  const isInWishlist = useCallback(
    (id: string) => Boolean(likedIds[id]),
    [likedIds],
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        likedIds,
        toggleWishlist,
        isInWishlist,
      }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
