// import React from 'react';
// import {View,Text, StyleSheet,} from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// export default function WishListScreen(){
// return( 
//     <View style={styles.bg}> 
//         <Text style={styles.header}>WishList</Text>
//     </View>
  
// );
// }
// const styles = StyleSheet.create({
//     header:{
//          fontSize:30,
//          color :'black',
//          fontWeight :'bold',
//          backgroundColor :'white'
//     },
//     bg:{
//        backgroundColor:'black',
//        flex :1,
//     }
// });
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Dimensions,
  View,
  Text,
  TextInput,
  Share,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import FastImage, {type ImageStyle} from '@d11/react-native-fast-image';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {useWishlist} from '../context/WishlistContext';
import {useCart} from '../context/CartContext';
import {fetchAllProductsForSearch} from '../services/productService';
import type {SearchableProduct} from '../utils/fuzzySearch';
import {hybridSearchProducts} from '../utils/hybridSearch';
import type {UserStackParamList} from '../Navigation/UserStack';


export interface Product {
  id: string;
  name: string;
  brand: string;
  price: string;
  rating: number;
  image: string;
  discount?: string;
}


interface ProductCardProps {
  product: Product;
  isLiked: boolean;
  isRatingSelected: boolean;
  cardWidth?: number;
  onHeartPress: (id: string) => void;
  onRatingPress: (id: string) => void;
  onSharePress?: (id: string) => void;
  onPress?: (id: string) => void;
}

export const ProductCard = React.memo(({
  product,
  isLiked,
  isRatingSelected,
  cardWidth: propCardWidth,
  onHeartPress,
  onRatingPress,
  onSharePress,
  onPress,
}: ProductCardProps) => {
  const cardWidth =
    propCardWidth ??
    (Dimensions.get('window').width - spacing.lg * 2 - spacing.md) / 2;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={!onPress}
      onPress={() => onPress?.(product.id)}
      style={[
        styles.productCard,
        {
          width: cardWidth,
        },
      ]}>

      {/* Product Image */}
      <View style={styles.imageContainer}>

        <FastImage
          source={{
            uri: product.image,
            priority: FastImage.priority.normal,
            cache: FastImage.cacheControl.immutable,
          }}
          style={styles.productImage as ImageStyle}
          resizeMode={FastImage.resizeMode.cover}
        />

        {/* Discount */}
        {product.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              {product.discount}
            </Text>
          </View>
        )}

        {/* Heart */}
        <TouchableOpacity
          style={styles.heartButton}
          activeOpacity={0.5}
          onPress={() => onHeartPress(product.id)}>
          {isLiked ? (
            <FontAwesome name="heart" color={colors.primary} size={18} />
          ) : (
            <Feather name="heart" color="black" size={20} />
          )}
        </TouchableOpacity>

        {/* Share */}
        <TouchableOpacity
          style={styles.shareButton}
          activeOpacity={0.7}
          onPress={() => onSharePress?.(product.id)}>

           <Feather name="share-2" color="grey" size={20} />

        </TouchableOpacity>

      </View>


      {/* Product Name */}
      <Text
        style={styles.productName}
        numberOfLines={1}>

        {product.name}

      </Text>


      {/* Brand */}
      <Text style={styles.brand} numberOfLines={1}>
        {product.brand}
      </Text>


      {/* Price + Rating */}
      <View style={styles.bottomRow}>

        <Text style={styles.price}>
          {product.price}
        </Text>


        {/* Clickable Rating */}
        <TouchableOpacity
          style={styles.ratingButton}
          activeOpacity={0.7}
          onPress={() => onRatingPress(product.id)}>

          <Text
            style={[
              styles.star,
              isRatingSelected && styles.selectedStar,
            ]}>

            ★

          </Text>

          <Text style={styles.rating}>
            {product.rating}
          </Text>

        </TouchableOpacity>

      </View>

    </TouchableOpacity>
  );
});



export default function WishListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const {wishlistItems, likedIds, toggleWishlist} = useWishlist();
  const {addToCart} = useCart();

  const [selectedRatings, setSelectedRatings] = useState<
    Record<string, boolean>
  >({});
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState<SearchableProduct[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const ensureSearchIndexLoaded = useCallback(async () => {
    if (searchIndex.length > 0) {
      return;
    }
    try {
      const allItems = await fetchAllProductsForSearch();
      setSearchIndex(allItems);
    } catch (err) {
      console.log('Wishlist search index load error:', err);
    }
  }, [searchIndex.length]);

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

  const searchableWishlist = useMemo<SearchableProduct[]>(() => {
    const indexById = new Map(searchIndex.map(item => [item.id, item]));
    return wishlistItems.map(item => {
      const meta = indexById.get(item.id);
      if (meta) {
        return {
          ...meta,
          ...item,
        };
      }
      return {
        ...item,
        nameLower: item.name.toLowerCase(),
        brandLower: item.brand.toLowerCase(),
        categoryLower: '',
        descriptionLower: '',
        keywordsLower: [],
      };
    });
  }, [searchIndex, wishlistItems]);

  const isSearching = debouncedQuery.trim().length > 0;

  const displayedProducts = useMemo(() => {
    if (!isSearching) {
      return wishlistItems;
    }
    return hybridSearchProducts(searchableWishlist, debouncedQuery);
  }, [debouncedQuery, isSearching, searchableWishlist, wishlistItems]);

  const handleAddAllToCart = useCallback(() => {
    if (wishlistItems.length === 0) {
      return;
    }
    wishlistItems.forEach(item => {
      const numericPrice =
        Number(String(item.price).replace(/[^0-9.]/g, '')) || 0;
      addToCart({
        id: item.id,
        name: item.name,
        brand: item.brand,
        price: numericPrice,
        image: item.image,
      });
    });
    Alert.alert(
      'Added to Cart',
      `${wishlistItems.length} ${
        wishlistItems.length === 1 ? 'product' : 'products'
      } added to your cart.`,
      [
        {text: 'Continue', style: 'cancel'},
        {
          text: 'View Cart',
          onPress: () => navigation.navigate('Tabs', {screen: 'Cart'}),
        },
      ],
    );
  }, [addToCart, navigation, wishlistItems]);

  const handleHeartPress = useCallback(
    (id: string) => {
      const target = wishlistItems.find(item => item.id === id);
      if (target) {
        toggleWishlist(target);
      }
    },
    [toggleWishlist, wishlistItems],
  );

  const handleRatingPress = useCallback((id: string) => {
    setSelectedRatings(previous => ({
      ...previous,
      [id]: !previous[id],
    }));
  }, []);

  const handleSharePress = useCallback(
    async (id: string) => {
      const target = wishlistItems.find(item => item.id === id);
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
    },
    [wishlistItems],
  );

  const handleProductPress = useCallback(
    (id: string) => {
      navigation.navigate('ProductDetail', {productId: id});
    },
    [navigation],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const renderProduct = useCallback(
    ({item}: {item: Product}) => {
      return (
        <ProductCard
          product={item}
          isLiked={Boolean(likedIds[item.id])}
          isRatingSelected={Boolean(selectedRatings[item.id])}
          onHeartPress={handleHeartPress}
          onRatingPress={handleRatingPress}
          onSharePress={handleSharePress}
          onPress={handleProductPress}
        />
      );
    },
    [
      handleHeartPress,
      handleProductPress,
      handleRatingPress,
      handleSharePress,
      likedIds,
      selectedRatings,
    ],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      {/* Header */}
      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          Wishlist
        </Text>

        <View style={styles.headerActions}>
          {/* Search */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.headerButton}
            onPress={handleToggleSearch}>
            <Feather
              name={isSearchOpen ? 'x' : 'search'}
              size={22}
              color={colors.black}
            />
          </TouchableOpacity>
        </View>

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
            placeholder="Search wishlist by style, brand, or product..."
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

      {/* Product Count */}
      <Text style={styles.productCount}>
        {isSearching
          ? `${displayedProducts.length} Results`
          : `${wishlistItems.length} Products`}
      </Text>

      {/* Product Grid */}
      <FlatList
        data={displayedProducts}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={
          displayedProducts.length === 0
            ? styles.emptyListContent
            : styles.listContent
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather
              name={isSearching ? 'search' : 'heart'}
              size={44}
              color={colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>
              {isSearching ? 'No matching products' : 'Your wishlist is empty'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {isSearching
                ? `No wishlist items found for "${debouncedQuery.trim()}".`
                : 'Tap the heart icon on any product to save it here.'}
            </Text>
          </View>
        }
      />

      {wishlistItems.length > 0 && (
        <View style={styles.addAllContainer}>
          <TouchableOpacity
            style={styles.addAllButton}
            activeOpacity={0.85}
            onPress={handleAddAllToCart}>
            <Text style={styles.addAllText}>Add all to cart</Text>
          </TouchableOpacity>
        </View>
      )}

    </SafeAreaView>
  );
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.white,
  },


  // Header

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

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',

    gap: spacing.lg,
  },

  headerButton: {
    width: 32,
    height: 32,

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

  searchIcon: {
    fontSize: 30,
    color: colors.black,
    fontFamily: fonts.regular,
  },

  bagIcon: {
    fontSize: 27,
    color: colors.black,
    fontFamily: fonts.regular,
  },


  // Product Count

  productCount: {
    ...typography.caption,

    color: colors.placeholder,

    marginLeft: spacing.lg,

    marginBottom: spacing.md,
  },


  // Product List

  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 96,
  },

  columnWrapper: {
    justifyContent: 'space-between',

    marginBottom: spacing.lg,
  },


  // Product Card

  productCard: {
    backgroundColor: colors.white,
  },


  // Image

  imageContainer: {
    width: '100%',
    height: 175,

    borderRadius: 8,

    overflow: 'hidden',

    // Original: backgroundColor: colors.disabled,
    backgroundColor: '#EDEDED',

    position: 'relative',
  },

  productImage: {
    width: '100%',
    height: '100%',
  },


  // Discount

  discountBadge: {
    position: 'absolute',

    top: spacing.sm,
    left: spacing.sm,

    backgroundColor: colors.white,

    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,

    borderRadius: 4,
  },

  discountText: {
    fontFamily: fonts.semiBold,

    fontSize: 10,

    color: colors.primary,
  },


  // Heart

heartButton: {
  position: 'absolute',

  top: spacing.sm,
  right: spacing.sm,

  width: 28,
  height: 28,

  borderRadius: 14,

  backgroundColor: colors.white,

  alignItems: 'center',
  justifyContent: 'center',
},

heart: {
  fontSize: 16,
  color: colors.error,
},

likedHeart: {
  color: colors.error,
},

emptyListContent: {
  flexGrow: 1,
  paddingHorizontal: spacing.lg,
},

emptyContainer: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: spacing.xxxl,
},

emptyTitle: {
  ...typography.bodyMedium,
  color: colors.text,
  marginTop: spacing.md,
},

emptySubtitle: {
  ...typography.caption,
  color: colors.textSecondary,
  marginTop: spacing.xs,
  textAlign: 'center',
},




  // Share

 shareButton: {
  position: 'absolute',

  top: 44,
  right: spacing.sm,

  width: 28,
  height: 28,

  borderRadius: 14,

  backgroundColor: colors.white,

  alignItems: 'center',
  justifyContent: 'center',
},

shareIcon: {
  fontSize: 17,
  color: colors.textSecondary,
},


  // Product Details

  productName: {
    ...typography.caption,

    color: colors.text,

    marginTop: spacing.sm,
  },

  brand: {
    fontFamily: fonts.regular,

    fontSize: 12,

    lineHeight: 17,

    color: colors.textSecondary,

    marginTop: 2,
  },


  // Price + Rating

  bottomRow: {
    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginTop: spacing.xs,
  },

  price: {
    fontFamily: fonts.bold,

    fontSize: 16,

    color: colors.text,
  },

  ratingButton: {
    flexDirection: 'row',

    alignItems: 'center',

    padding: spacing.xs,
  },

  star: {
    fontSize: 17,

    color: '#E9A62A',

    marginRight: 3,
  },

  selectedStar: {
    color: '#FF8C00',
  },

  rating: {
    fontFamily: fonts.medium,

    fontSize: 13,

    color: colors.textSecondary,
  },

  addAllContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 80,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },

  addAllButton: {
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  addAllText: {
    ...typography.button,
    color: colors.white,
  },

});