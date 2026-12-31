import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Feather from '@react-native-vector-icons/feather';
import { FlashList } from '@shopify/flash-list';
import FastImage from '@d11/react-native-fast-image';
// [TEMPORARILY DISABLED PAGINATION]
// import type {
//   DocumentData,
//   QueryDocumentSnapshot,
// } from '@react-native-firebase/firestore';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { ProductCard, type Product } from './WishListScreen';
import {
  fetchAllProductsForSearch,
  // [TEMPORARILY DISABLED PAGINATION]
  // fetchProductsPage,
  // fetchTotalProductsCount,
} from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import type { UserStackParamList } from '../Navigation/UserStack';
import { type SearchableProduct } from '../utils/fuzzySearch';
import { hybridSearchProducts } from '../utils/hybridSearch';

const SKELETON_ITEMS = [0, 1, 2, 3, 4, 5];

function ProductGridSkeleton() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - spacing.lg * 2 - spacing.md) / 2;
  const pulseAnim = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulseAnim]);

  return (
    <View style={styles.skeletonGrid}>
      {SKELETON_ITEMS.map(item => (
        <Animated.View
          key={item}
          style={[
            styles.skeletonCard,
            { width: cardWidth, opacity: pulseAnim },
          ]}>
          <View style={styles.skeletonImage} />
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonBrand} />
          <View style={styles.skeletonBottomRow}>
            <View style={styles.skeletonPrice} />
            <View style={styles.skeletonRating} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

export default function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const { width: windowWidth } = useWindowDimensions();
  const cardWidth = useMemo(
    () => (windowWidth - spacing.lg * 2 - spacing.md) / 2,
    [windowWidth],
  );
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { likedIds, toggleWishlist } = useWishlist();
  const likedIdsRef = useRef(likedIds);
  likedIdsRef.current = likedIds;

  const [products, setProducts] = useState<Product[]>([]);
  const productsRef = useRef<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  // [TEMPORARILY DISABLED PAGINATION]
  // const [lastDoc, setLastDoc] =
  //   useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  // const [hasMore, setHasMore] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  // const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRatings, setSelectedRatings] = useState<
    Record<string, boolean>
  >({});
  const selectedRatingsRef = useRef(selectedRatings);
  selectedRatingsRef.current = selectedRatings;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState<SearchableProduct[]>([]);
  const searchIndexRef = useRef<SearchableProduct[]>([]);
  searchIndexRef.current = searchIndex;
  const [searchLoading, setSearchLoading] = useState(false);
  const searchLoadedRef = useRef(false);

  const isFetchingRef = useRef(false);

  const loadInitialProducts = useCallback(async () => {
    if (isFetchingRef.current) {
      return;
    }
    isFetchingRef.current = true;
    setInitialLoading(true);
    setError(null);

    try {
      // Single-request fetch while pagination is temporarily disabled
      const allItems = await fetchAllProductsForSearch();
      productsRef.current = allItems;
      searchIndexRef.current = allItems;
      setProducts(allItems);
      setTotalCount(allItems.length);
      setSearchIndex(allItems);
      searchLoadedRef.current = true;

      // Preload only the initial visible batch to avoid network/decode contention
      FastImage.preload(
        allItems.slice(0, 10).map(item => ({
          uri: item.image,
          priority: FastImage.priority.normal,
          cache: FastImage.cacheControl.immutable,
        })),
      );

      // [TEMPORARILY DISABLED PAGINATION]
      // const [result, count] = await Promise.all([
      //   fetchProductsPage(null),
      //   fetchTotalProductsCount(),
      // ]);
      // productsRef.current = result.products;
      // setProducts(result.products);
      // setTotalCount(count);
      // setLastDoc(result.lastDoc);
      // setHasMore(result.hasMore);
    } catch (err: any) {
      setError(err?.message || 'Failed to load products');
    } finally {
      setInitialLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadInitialProducts();
    }
  }, [authLoading, isAuthenticated, loadInitialProducts]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const ensureSearchIndexLoaded = useCallback(async () => {
    if (searchLoadedRef.current || !isAuthenticated) {
      return;
    }
    searchLoadedRef.current = true;
    setSearchLoading(true);
    try {
      const allItems = await fetchAllProductsForSearch();
      setSearchIndex(allItems);
    } catch (err) {
      searchLoadedRef.current = false;
      console.log('Error loading search index:', err);
    } finally {
      setSearchLoading(false);
    }
  }, [isAuthenticated]);

  const handleToggleSearch = useCallback(() => {
    setIsSearchOpen(previous => {
      const next = !previous;
      if (next) {
        ensureSearchIndexLoaded();
      } else {
        setSearchInput('');
        setDebouncedQuery('');
      }
      return next;
    });
  }, [ensureSearchIndexLoaded]);

  const isSearching = debouncedQuery.trim().length > 0;

  const searchResults = useMemo(() => {
    if (!isSearching) {
      return [];
    }
    return hybridSearchProducts(searchIndex, debouncedQuery);
  }, [debouncedQuery, isSearching, searchIndex]);

  const displayedProducts = isSearching ? searchResults : products;

  // [TEMPORARILY DISABLED PAGINATION]
  // const handleLoadMore = useCallback(async () => {
  //   if (
  //     isFetchingRef.current ||
  //     initialLoading ||
  //     loadingMore ||
  //     !hasMore ||
  //     !lastDoc
  //   ) {
  //     return;
  //   }
  //
  //   isFetchingRef.current = true;
  //   setLoadingMore(true);
  //
  //   try {
  //     const result = await fetchProductsPage(lastDoc);
  //     setProducts(previous => {
  //       const existingIds = new Set(previous.map(item => item.id));
  //       const uniqueNext = result.products.filter(
  //         item => !existingIds.has(item.id),
  //       );
  //       const updated = [...previous, ...uniqueNext];
  //       productsRef.current = updated;
  //       return updated;
  //     });
  //     setLastDoc(result.lastDoc);
  //     setHasMore(result.hasMore);
  //   } catch (err: any) {
  //     setError(err?.message || 'Failed to load more products');
  //   } finally {
  //     setLoadingMore(false);
  //     isFetchingRef.current = false;
  //   }
  // }, [hasMore, initialLoading, lastDoc, loadingMore]);

  const handleHeartPress = useCallback(
    (id: string) => {
      const target =
        searchIndexRef.current.find(item => item.id === id) ||
        productsRef.current.find(item => item.id === id);
      if (target) {
        toggleWishlist(target);
      }
    },
    [toggleWishlist],
  );

  const handleRatingPress = useCallback((id: string) => {
    setSelectedRatings(previous => ({
      ...previous,
      [id]: !previous[id],
    }));
  }, []);

  const handleSharePress = useCallback(async (id: string) => {
    const target =
      searchIndexRef.current.find(item => item.id === id) ||
      productsRef.current.find(item => item.id === id);
    if (!target) {
      return;
    }
    try {
      await Share.share({
        message: `Check out ${target.name} by ${target.brand} for ${target.price} on ShopQ!`,
      });
    } catch (err) {
      console.log('Share error:', err);
    }
  }, []);

  const handleProductPress = useCallback(
    (id: string) => {
      navigation.navigate('ProductDetail', { productId: id });
    },
    [navigation],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const getItemType = useCallback(() => 'product', []);

  const extraData = useMemo(
    () => ({ likedIds, selectedRatings }),
    [likedIds, selectedRatings],
  );

  const renderProduct = useCallback(
    ({ item, index }: { item: Product; index: number }) => {
      return (
        <View
          style={
            index % 2 === 0 ? styles.gridItemLeft : styles.gridItemRight
          }>
          <ProductCard
            product={item}
            cardWidth={cardWidth}
            isLiked={Boolean(likedIdsRef.current[item.id])}
            isRatingSelected={Boolean(selectedRatingsRef.current[item.id])}
            onHeartPress={handleHeartPress}
            onRatingPress={handleRatingPress}
            onSharePress={handleSharePress}
            onPress={handleProductPress}
          />
        </View>
      );
    },
    [
      cardWidth,
      handleHeartPress,
      handleProductPress,
      handleRatingPress,
      handleSharePress,
    ],
  );

  // [TEMPORARILY DISABLED PAGINATION]
  // const renderFooter = useCallback(() => {
  //   if (isSearching || !loadingMore) {
  //     return null;
  //   }
  //   return (
  //     <View style={styles.footerLoader}>
  //       <ActivityIndicator size="small" color={colors.primary} />
  //     </View>
  //   );
  // }, [isSearching, loadingMore]);

  const renderEmpty = useCallback(() => {
    if (initialLoading || searchLoading) {
      return null;
    }
    return (
      <View style={styles.centerState}>
        <Text style={styles.emptyText}>
          {isSearching
            ? `No products found for "${debouncedQuery.trim()}".`
            : 'No products available.'}
        </Text>
      </View>
    );
  }, [debouncedQuery, initialLoading, isSearching, searchLoading]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Home</Text>

        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.searchButton}
          onPress={handleToggleSearch}>
          <Feather
            name={isSearchOpen ? 'x' : 'search'}
            size={22}
            color={colors.black}
          />
        </TouchableOpacity>
      </View>

      {isSearchOpen && (
        <View style={styles.searchBarContainer}>
          <Feather
            name="search"
            size={18}
            color={colors.textSecondary}
            style={styles.searchBarIcon}
          />
          <TextInput
            value={searchInput}
            onChangeText={text => {
              setSearchInput(text);
              ensureSearchIndexLoaded();
            }}
            placeholder="Search by style, occasion, or product..."
            placeholderTextColor={colors.placeholder}
            autoFocus
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />
          {searchInput.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                setSearchInput('');
                setDebouncedQuery('');
              }}
              style={styles.clearButton}>
              <Feather name="x" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Total Product Count / Search Result Count */}
      <Text style={styles.productCount}>
        {isSearching
          ? `${displayedProducts.length} Results`
          : `${totalCount} Products`}
      </Text>

      {initialLoading ? (
        <ProductGridSkeleton />
      ) : isSearching && searchLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error && products.length === 0 ? (
        <View style={styles.centerState}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            activeOpacity={0.7}
            onPress={loadInitialProducts}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlashList
          data={displayedProducts}
          renderItem={renderProduct}
          keyExtractor={keyExtractor}
          getItemType={getItemType}
          extraData={extraData}
          numColumns={2}
          drawDistance={500}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          // [TEMPORARILY DISABLED PAGINATION]
          // onEndReached={isSearching ? undefined : handleLoadMore}
          // onEndReachedThreshold={0.4}
          // ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    height: 60,
  },

  headerTitle: {
    ...typography.h1,
    color: colors.text,
  },

  searchButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#F7F8FA',
  },

  searchBarIcon: {
    marginRight: spacing.sm,
  },

  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 0,
  },

  clearButton: {
    padding: spacing.xs,
  },

  productCount: {
    ...typography.caption,
    color: colors.placeholder,
    marginLeft: spacing.lg,
    marginBottom: spacing.md,
  },

  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },

  gridItemLeft: {
    flex: 1,
    marginBottom: spacing.lg,
    alignItems: 'flex-start',
  },

  gridItemRight: {
    flex: 1,
    marginBottom: spacing.lg,
    alignItems: 'flex-end',
  },

  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },

  skeletonCard: {
    marginBottom: spacing.lg,
  },

  skeletonImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#E8EBEF',
  },

  skeletonTitle: {
    height: 14,
    width: '85%',
    borderRadius: 6,
    backgroundColor: '#E8EBEF',
    marginTop: spacing.sm,
  },

  skeletonBrand: {
    height: 12,
    width: '50%',
    borderRadius: 6,
    backgroundColor: '#EEF0F3',
    marginTop: 6,
  },

  skeletonBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  skeletonPrice: {
    height: 14,
    width: '35%',
    borderRadius: 6,
    backgroundColor: '#E8EBEF',
  },

  skeletonRating: {
    height: 12,
    width: '25%',
    borderRadius: 6,
    backgroundColor: '#EEF0F3',
  },

  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },

  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
  },

  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },

  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },

  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },

  retryText: {
    ...typography.caption,
    color: colors.white,
    fontFamily: fonts.semiBold,
  },
});
