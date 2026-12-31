import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  type DocumentData,
  type QueryDocumentSnapshot,
} from '@react-native-firebase/firestore';
import { firestore } from './firebase';
import type { Product } from '../screens/WishListScreen';
import type { SearchableProduct } from '../utils/fuzzySearch';

export const PRODUCTS_PAGE_SIZE = 10;

export type ProductPageResult = {
  products: Product[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
};

type FirestoreProductDoc = {
  name?: string;
  nameLower?: string;
  brand?: string;
  category?: string;
  gender?: string;
  ageGroup?: string | null;
  description?: string;
  searchKeywords?: string[];
  price?: number;
  originalPrice?: number;
  discountPercentage?: number;
  reviewCount?: number;
  rating?: number;
  image?: string;
  hasOffer?: boolean;
  offerLabel?: string | null;
};

export type ProductDetail = {
  id: string;
  name: string;
  brand: string;
  category: string;
  gender: string;
  ageGroup: string | null;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  hasOffer: boolean;
  offerLabel: string | null;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
};

function optimizeImageUrl(url: string): string {
  if (!url) {
    return '';
  }
  if (url.includes('images.unsplash.com') && url.includes('w=800')) {
    return url.replace('w=800', 'w=400');
  }
  return url;
}

function mapFirestoreDocToProduct(
  doc: QueryDocumentSnapshot<DocumentData>,
): Product {
  const data = doc.data() as FirestoreProductDoc;
  const numericPrice = typeof data.price === 'number' ? data.price : 0;

  return {
    id: doc.id,
    name: data.name || 'Unnamed Product',
    brand: data.brand || '',
    price: `₹${numericPrice}`,
    rating: typeof data.rating === 'number' ? data.rating : 0,
    image: optimizeImageUrl(data.image || ''),
    discount:
      data.hasOffer && data.offerLabel ? data.offerLabel : undefined,
  };
}

export async function fetchProductsPage(
  lastDoc: QueryDocumentSnapshot<DocumentData> | null = null,
): Promise<ProductPageResult> {
  const productsRef = collection(firestore, 'products');

  const q = lastDoc
    ? query(
      productsRef,
      orderBy('nameLower', 'asc'),
      startAfter(lastDoc),
      limit(PRODUCTS_PAGE_SIZE),
    )
    : query(
      productsRef,
      orderBy('nameLower', 'asc'),
      limit(PRODUCTS_PAGE_SIZE),
    );

  const snapshot = await getDocs(q);
  const products = snapshot.docs.map(mapFirestoreDocToProduct);
  const nextLastDoc =
    snapshot.docs.length > 0
      ? snapshot.docs[snapshot.docs.length - 1]
      : null;

  return {
    products,
    lastDoc: nextLastDoc,
    hasMore: snapshot.docs.length === PRODUCTS_PAGE_SIZE,
  };
}

export async function fetchTotalProductsCount(): Promise<number> {
  const productsRef = collection(firestore, 'products');
  const snapshot = await getCountFromServer(productsRef);
  return snapshot.data().count;
}

let cachedSearchProducts: SearchableProduct[] | null = null;

export async function fetchAllProductsForSearch(): Promise<
  SearchableProduct[]
> {
  if (cachedSearchProducts) {
    return cachedSearchProducts;
  }

  const productsRef = collection(firestore, 'products');
  const q = query(productsRef, orderBy('nameLower', 'asc'));
  const snapshot = await getDocs(q);

  cachedSearchProducts = snapshot.docs.map(doc => {
    const base = mapFirestoreDocToProduct(doc);
    const data = doc.data() as FirestoreProductDoc;
    return {
      ...base,
      nameLower: (data.nameLower || base.name).toLowerCase(),
      brandLower: (data.brand || base.brand).toLowerCase(),
      categoryLower: (data.category || '').toLowerCase(),
      descriptionLower: (data.description || '').toLowerCase(),
      keywordsLower: Array.isArray(data.searchKeywords)
        ? data.searchKeywords.map(k => String(k).toLowerCase())
        : [],
    };
  });

  return cachedSearchProducts;
}

export async function fetchProductById(
  productId: string,
): Promise<ProductDetail | null> {
  const docRef = doc(firestore, 'products', productId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() as FirestoreProductDoc;
  const numericPrice = typeof data.price === 'number' ? data.price : 0;
  const numericOriginal =
    typeof data.originalPrice === 'number' ? data.originalPrice : numericPrice;

  return {
    id: snapshot.id,
    name: data.name || 'Unnamed Product',
    brand: data.brand || '',
    category: data.category || '',
    gender: data.gender || '',
    ageGroup: data.ageGroup ?? null,
    price: numericPrice,
    originalPrice: numericOriginal,
    discountPercentage:
      typeof data.discountPercentage === 'number' ? data.discountPercentage : 0,
    hasOffer: Boolean(data.hasOffer),
    offerLabel: data.offerLabel ?? null,
    rating: typeof data.rating === 'number' ? data.rating : 0,
    reviewCount: typeof data.reviewCount === 'number' ? data.reviewCount : 0,
    image: data.image || '',
    description: data.description || '',
  };
}
