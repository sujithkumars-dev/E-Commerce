import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Feather from '@react-native-vector-icons/feather';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';
import {useAuth} from '../context/AuthContext';
import {useWishlist} from '../context/WishlistContext';
import {fetchAllProductsForSearch} from '../services/productService';
import type {SearchableProduct} from '../utils/fuzzySearch';
import type {UserStackParamList} from '../Navigation/UserStack';
import {ProductCard} from './WishListScreen';

const categories = ['Men', 'Women', 'Kids', 'Shoes', 'Jewellery', 'Bags'] as const;
type CategoryLabel = (typeof categories)[number];

const CATEGORY_FIRESTORE_MAP: Record<CategoryLabel, string> = {
  Men: "men's fashion",
  Women: "women's fashion",
  Kids: "kids' fashion",
  Shoes: 'shoes – men, women & kids',
  Jewellery: 'jewellery & watches',
  Bags: 'bags & accessories',
};

type SubcategoryConfig = {
  title: string;
  match: (item: SearchableProduct) => boolean;
};

type SectionConfig = {
  sectionTitle: string;
  subcategories: SubcategoryConfig[];
};

const CATEGORY_SECTIONS: Record<CategoryLabel, SectionConfig[]> = {
  Men: [
    {
      sectionTitle: 'Traditional',
      subcategories: [
        {title: 'Ethnic Kurta', match: i => i.nameLower.includes('kurta')},
      ],
    },
    {
      sectionTitle: 'Shirts & T-Shirts',
      subcategories: [
        {
          title: 'Formal Shirt',
          match: i => i.nameLower.includes('formal shirt'),
        },
        {
          title: 'Casual Shirt',
          match: i => i.nameLower.includes('casual shirt'),
        },
        {
          title: 'Polo T-Shirt',
          match: i => i.nameLower.includes('polo'),
        },
        {
          title: 'T-Shirt',
          match: i =>
            i.nameLower.includes('t-shirt') && !i.nameLower.includes('polo'),
        },
      ],
    },
    {
      sectionTitle: 'Bottomwear',
      subcategories: [
        {title: 'Jeans', match: i => i.nameLower.includes('jeans')},
        {title: 'Trousers', match: i => i.nameLower.includes('trousers')},
        {title: 'Shorts', match: i => i.nameLower.includes('shorts')},
      ],
    },
    {
      sectionTitle: 'Outerwear & Suits',
      subcategories: [
        {title: 'Blazer', match: i => i.nameLower.includes('blazer')},
        {title: 'Suit', match: i => i.nameLower.includes('suit')},
        {title: 'Jacket', match: i => i.nameLower.includes('jacket')},
      ],
    },
  ],
  Women: [
    {
      sectionTitle: 'Ethnic Wear',
      subcategories: [
        {title: 'Kurti', match: i => i.nameLower.includes('kurti')},
        {title: 'Saree', match: i => i.nameLower.includes('saree')},
        {title: 'Ethnic Suit', match: i => i.nameLower.includes('ethnic suit')},
      ],
    },
    {
      sectionTitle: 'Dresses & Tops',
      subcategories: [
        {title: 'Dress', match: i => i.nameLower.includes('dress')},
        {title: 'Top', match: i => i.nameLower.includes(' top')},
        {title: 'T-Shirt', match: i => i.nameLower.includes('t-shirt')},
        {
          title: 'Shirt',
          match: i =>
            i.nameLower.includes('shirt') && !i.nameLower.includes('t-shirt'),
        },
      ],
    },
    {
      sectionTitle: 'Bottomwear & Jackets',
      subcategories: [
        {title: 'Jeans', match: i => i.nameLower.includes('jeans')},
        {title: 'Leggings', match: i => i.nameLower.includes('leggings')},
        {title: 'Skirt', match: i => i.nameLower.includes('skirt')},
        {title: 'Jacket', match: i => i.nameLower.includes('jacket')},
      ],
    },
  ],
  Kids: [
    {
      sectionTitle: 'Boys & Girls',
      subcategories: [
        {title: "Boys' T-Shirt", match: i => i.nameLower.includes('t-shirt')},
        {title: "Girls' Dress", match: i => i.nameLower.includes('dress')},
        {title: 'Frock', match: i => i.nameLower.includes('frock')},
        {
          title: 'Kids Shirt',
          match: i =>
            i.nameLower.includes('shirt') && !i.nameLower.includes('t-shirt'),
        },
      ],
    },
    {
      sectionTitle: 'Bottomwear & Baby',
      subcategories: [
        {title: 'Kids Jeans', match: i => i.nameLower.includes('jeans')},
        {title: 'Kids Shorts', match: i => i.nameLower.includes('shorts')},
        {title: 'Baby Romper', match: i => i.nameLower.includes('romper')},
      ],
    },
    {
      sectionTitle: 'Outerwear & Ethnic',
      subcategories: [
        {title: 'Kids Jacket', match: i => i.nameLower.includes('jacket')},
        {title: 'Ethnic Wear', match: i => i.nameLower.includes('ethnic')},
      ],
    },
  ],
  Shoes: [
    {
      sectionTitle: 'Sports & Casual',
      subcategories: [
        {title: 'Sneakers', match: i => i.nameLower.includes('sneakers')},
        {title: 'Running', match: i => i.nameLower.includes('running')},
        {title: 'Sports', match: i => i.nameLower.includes('sports')},
        {title: 'Casual', match: i => i.nameLower.includes('casual')},
      ],
    },
    {
      sectionTitle: 'Formal & Women',
      subcategories: [
        {title: 'Formal', match: i => i.nameLower.includes('formal')},
        {title: 'Heels', match: i => i.nameLower.includes('heels')},
        {title: 'Sandals', match: i => i.nameLower.includes('sandals')},
        {title: 'Flats', match: i => i.nameLower.includes('flats')},
      ],
    },
    {
      sectionTitle: 'Kids Footwear',
      subcategories: [
        {title: "Kids' Shoes", match: i => i.nameLower.includes("kids'")},
      ],
    },
  ],
  Jewellery: [
    {
      sectionTitle: 'Jewellery',
      subcategories: [
        {title: 'Necklace', match: i => i.nameLower.includes('necklace')},
        {title: 'Earrings', match: i => i.nameLower.includes('earrings')},
        {title: 'Ring', match: i => i.nameLower.includes('ring')},
        {title: 'Bracelet', match: i => i.nameLower.includes('bracelet')},
        {title: 'Bangles', match: i => i.nameLower.includes('bangles')},
      ],
    },
    {
      sectionTitle: 'Watches & Sets',
      subcategories: [
        {title: "Men's Watch", match: i => i.nameLower.includes("men's watch")},
        {
          title: "Women's Watch",
          match: i => i.nameLower.includes("women's watch"),
        },
        {
          title: 'Kids Watch',
          match: i => i.nameLower.includes('kids watch'),
        },
      ],
    },
  ],
  Bags: [
    {
      sectionTitle: 'Bags',
      subcategories: [
        {title: 'Backpack', match: i => i.nameLower.includes('backpack')},
        {title: 'Handbag', match: i => i.nameLower.includes('handbag')},
        {title: 'Travel Bag', match: i => i.nameLower.includes('travel')},
        {title: 'Sling Bag', match: i => i.nameLower.includes('sling')},
        {title: 'Clutch', match: i => i.nameLower.includes('clutch')},
      ],
    },
    {
      sectionTitle: 'Accessories',
      subcategories: [
        {title: 'Wallet', match: i => i.nameLower.includes('wallet')},
        {title: 'Sunglasses', match: i => i.nameLower.includes('sunglasses')},
        {title: 'Belt', match: i => i.nameLower.includes('belt')},
        {title: 'Cap & Scarf', match: i => i.nameLower.includes('cap')},
      ],
    },
  ],
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const RIGHT_PANE_PADDING = 14;
const SUB_GAP = 10;
const CIRCLE_SIZE = Math.floor(
  (SCREEN_WIDTH * 0.69 - RIGHT_PANE_PADDING * 2 - SUB_GAP * 2) / 3,
);

type BuiltSubcategory = {
  title: string;
  image: string;
  items: SearchableProduct[];
};

type BuiltSection = {
  sectionTitle: string;
  subcategories: BuiltSubcategory[];
};

export default function CategoriesScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const {isAuthenticated, isLoading: authLoading} = useAuth();
  const {likedIds, toggleWishlist} = useWishlist();

  const [selectedCategory, setSelectedCategory] = useState<CategoryLabel>('Men');
  const [selectedSubcategory, setSelectedSubcategory] =
    useState<BuiltSubcategory | null>(null);
  const [selectedRatings, setSelectedRatings] = useState<
    Record<string, boolean>
  >({});

  const [allProducts, setAllProducts] = useState<SearchableProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const products = await fetchAllProductsForSearch();
      setAllProducts(products);
    } catch (err) {
      setError('Failed to load category products. Please try again.');
      console.error('CategoryScreen loadProducts error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadProducts();
    }
  }, [authLoading, isAuthenticated, loadProducts]);

  const categoryProducts = useMemo(() => {
    const targetCategory = CATEGORY_FIRESTORE_MAP[selectedCategory];
    return allProducts.filter(item => item.categoryLower === targetCategory);
  }, [allProducts, selectedCategory]);

  const builtSections = useMemo<BuiltSection[]>(() => {
    const configs = CATEGORY_SECTIONS[selectedCategory] || [];
    return configs
      .map(section => {
        const subs = section.subcategories
          .map(sub => {
            const matched = categoryProducts.filter(sub.match);
            if (matched.length === 0) {
              return null;
            }
            return {
              title: sub.title,
              image: matched[0].image,
              items: matched,
            };
          })
          .filter((s): s is BuiltSubcategory => s !== null);

        if (subs.length === 0) {
          return null;
        }
        return {
          sectionTitle: section.sectionTitle,
          subcategories: subs,
        };
      })
      .filter((s): s is BuiltSection => s !== null);
  }, [categoryProducts, selectedCategory]);

  const handleHeartPress = useCallback(
    (id: string) => {
      const target = selectedSubcategory?.items.find(item => item.id === id);
      if (target) {
        toggleWishlist(target);
      }
    },
    [selectedSubcategory, toggleWishlist],
  );

  const handleRatingPress = useCallback((id: string) => {
    setSelectedRatings(previous => ({
      ...previous,
      [id]: !previous[id],
    }));
  }, []);

  const handleSharePress = useCallback(
    async (id: string) => {
      const target = selectedSubcategory?.items.find(item => item.id === id);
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
    [selectedSubcategory],
  );

  const handleProductPress = useCallback(
    (id: string) => {
      navigation.navigate('ProductDetail', {productId: id});
    },
    [navigation],
  );

  if (selectedSubcategory) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.subHeader}>
          <Pressable
            onPress={() => setSelectedSubcategory(null)}
            style={styles.backButton}>
            <Feather name="chevron-left" size={24} color={colors.text} />
          </Pressable>
          <View style={styles.subTitleBlock}>
            <Text style={styles.subTitle}>{selectedSubcategory.title}</Text>
            <Text style={styles.subCount}>
              {selectedSubcategory.items.length}{' '}
              {selectedSubcategory.items.length === 1 ? 'Product' : 'Products'}
            </Text>
          </View>
          <Pressable
            style={styles.headerIconButton}
            onPress={() => navigation.navigate('Tabs', {screen: 'Cart'})}>
            <Feather name="shopping-cart" color={colors.text} size={20} />
          </Pressable>
        </View>

        <FlatList
          data={selectedSubcategory.items}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.productColumnWrapper}
          contentContainerStyle={styles.productListContent}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <ProductCard
              product={item}
              isLiked={Boolean(likedIds[item.id])}
              isRatingSelected={Boolean(selectedRatings[item.id])}
              onHeartPress={handleHeartPress}
              onRatingPress={handleRatingPress}
              onSharePress={handleSharePress}
              onPress={handleProductPress}
            />
          )}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Categories</Text>
          <Pressable
            style={styles.headerIconButton}
            onPress={() => navigation.navigate('Tabs', {screen: 'Cart'})}>
            <Feather name="shopping-cart" color="grey" size={20} />
          </Pressable>
        </View>

        <View style={styles.mainContainer}>
          <View style={styles.leftContainer}>
            <FlatList
              data={categories}
              keyExtractor={item => item}
              showsVerticalScrollIndicator={false}
              renderItem={({item}) => {
                const isSelected = selectedCategory === item;
                return (
                  <Pressable
                    onPress={() => {
                      setSelectedCategory(item);
                      setSelectedSubcategory(null);
                    }}
                    style={[
                      styles.categoryItem,
                      isSelected && styles.selectedCategoryItem,
                    ]}>
                    <Text
                      style={[
                        styles.categoryText,
                        isSelected && styles.selectedCategoryText,
                      ]}>
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>

          <View style={styles.rightContainer}>
            {authLoading || loading ? (
              <View style={styles.centerState}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : error ? (
              <View style={styles.centerState}>
                <Text style={styles.placeholderText}>{error}</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.retryButton}
                  onPress={loadProducts}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : builtSections.length === 0 ? (
              <View style={styles.centerState}>
                <Text style={styles.placeholderText}>
                  No {selectedCategory.toLowerCase()} products found
                </Text>
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.sectionsContent}>
                {builtSections.map(section => (
                  <View key={section.sectionTitle} style={styles.sectionBlock}>
                    <Text style={styles.sectionTitle}>
                      {section.sectionTitle}
                    </Text>
                    <View style={styles.subGrid}>
                      {section.subcategories.map(sub => (
                        <TouchableOpacity
                          key={sub.title}
                          activeOpacity={0.8}
                          style={styles.subItemCard}
                          onPress={() => setSelectedSubcategory(sub)}>
                          <Image
                            source={{uri: sub.image}}
                            style={styles.subCircleImage}
                          />
                          <Text style={styles.subLabel} numberOfLines={2}>
                            {sub.title}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 50,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerIconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 21,
    fontWeight: '600',
    color: '#111111',
  },
  mainContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContainer: {
    width: '31%',
    backgroundColor: '#F4F4F4',
  },
  categoryItem: {
    height: 56,
    justifyContent: 'center',
    paddingLeft: 13,
  },
  selectedCategoryItem: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  categoryText: {
    fontSize: 15,
    color: '#666666',
  },
  selectedCategoryText: {
    color: colors.primary,
    fontWeight: '600',
  },
  rightContainer: {
    flex: 1,
    paddingHorizontal: RIGHT_PANE_PADDING,
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionsContent: {
    paddingTop: 14,
    paddingBottom: 28,
  },
  sectionBlock: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginBottom: 12,
  },
  subGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SUB_GAP,
  },
  subItemCard: {
    width: CIRCLE_SIZE,
    alignItems: 'center',
    marginBottom: 6,
  },
  subCircleImage: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: '#F4F4F4',
    resizeMode: 'cover',
  },
  subLabel: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#555555',
    textAlign: 'center',
    lineHeight: 16,
  },
  placeholderText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  retryText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: fonts.medium,
  },
  subHeader: {
    height: 56,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subTitleBlock: {
    flex: 1,
    marginLeft: 6,
  },
  subTitle: {
    fontSize: 17,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  subCount: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  productListContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  productColumnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
});
