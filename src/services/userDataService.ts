import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from '@react-native-firebase/firestore';
import { firestore } from './firebase';
import type { CartItem } from '../context/CartContext';

export type SavedAddress = {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
};

export type UserOrder = {
  id: string;
  items: CartItem[];
  address: SavedAddress;
  subtotal: number;
  discount: number;
  promoCode: string | null;
  paymentMethod: string;
  total: number;
  status: string;
  createdAt: string;
};

const getAddressesKey = (uid: string) => `addresses_${uid}`;
const getOrdersKey = (uid: string) => `orders_${uid}`;

export async function getUserAddresses(uid: string): Promise<SavedAddress[]> {
  try {
    const raw = await AsyncStorage.getItem(getAddressesKey(uid));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const snap = await getDoc(doc(firestore, 'users', uid));
    if (snap.exists()) {
      const data = snap.data() as { addresses?: SavedAddress[] } | undefined;
      if (Array.isArray(data?.addresses)) {
        await AsyncStorage.setItem(
          getAddressesKey(uid),
          JSON.stringify(data.addresses),
        );
        return data.addresses;
      }
    }
  } catch (err) {
    console.log('Error loading user addresses:', err);
  }
  return [];
}

export async function saveUserAddresses(
  uid: string,
  addresses: SavedAddress[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(getAddressesKey(uid), JSON.stringify(addresses));
    await setDoc(
      doc(firestore, 'users', uid),
      { addresses },
      { merge: true },
    );
  } catch (err) {
    console.log('Error saving user addresses:', err);
  }
}

export async function getUserOrders(uid: string): Promise<UserOrder[]> {
  try {
    const raw = await AsyncStorage.getItem(getOrdersKey(uid));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const snap = await getDoc(doc(firestore, 'users', uid));
    if (snap.exists()) {
      const data = snap.data() as { orders?: UserOrder[] } | undefined;
      if (Array.isArray(data?.orders)) {
        await AsyncStorage.setItem(
          getOrdersKey(uid),
          JSON.stringify(data.orders),
        );
        return data.orders;
      }
    }
  } catch (err) {
    console.log('Error loading user orders:', err);
  }
  return [];
}

export async function addUserOrder(
  uid: string,
  order: UserOrder,
): Promise<void> {
  try {
    const existing = await getUserOrders(uid);
    const updated = [order, ...existing];
    await AsyncStorage.setItem(getOrdersKey(uid), JSON.stringify(updated));
    await setDoc(
      doc(firestore, 'users', uid),
      { orders: updated },
      { merge: true },
    );
  } catch (err) {
    console.log('Error saving user order:', err);
  }
}
