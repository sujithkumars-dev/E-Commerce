import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation, useRoute, type RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import LinearGradient from 'react-native-linear-gradient';

import type {UserStackParamList} from '../Navigation/UserStack';
import {
  fetchAllProductsForSearch,
  fetchProductById,
  type ProductDetail,
} from '../services/productService';
import type {SearchableProduct} from '../utils/fuzzySearch';
import {useWishlist} from '../context/WishlistContext';
import {useCart} from '../context/CartContext';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';

type ProductDetailRouteProp = RouteProp<UserStackParamList, 'ProductDetail'>;

type SizeOption = {
  label: string;
  delta: number;
  guideRow: string;
};

function getSizeOptionsForCategory(category: string): SizeOption[] {
  const lower = category.toLowerCase();
  if (lower.includes('shoe')) {
    return [
      {label: 'UK 6', delta: -100, guideRow: 'UK 6  •  EU 40  •  25.0 cm'},
      {label: 'UK 7', delta: 0, guideRow: 'UK 7  •  EU 41  •  25.8 cm'},
      {label: 'UK 8', delta: 0, guideRow: 'UK 8  •  EU 42  •  26.7 cm'},
      {label: 'UK 9', delta: 150, guideRow: 'UK 9  •  EU 43  •  27.5 cm'},
      {label: 'UK 10', delta: 250, guideRow: 'UK 10 •  EU 44  •  28.4 cm'},
    ];
  }
  if (lower.includes('jewellery') || lower.includes('bag')) {
    return [
      {label: 'S', delta: -100, guideRow: 'Small   •  Compact Fit'},
      {label: 'M', delta: 0, guideRow: 'Medium  •  Standard Fit'},
      {label: 'L', delta: 150, guideRow: 'Large   •  Spacious Fit'},
    ];
  }
  return [
    {label: 'XS', delta: -100, guideRow: 'XS  •  Chest 36"  •  Length 26"'},
    {label: 'S', delta: 0, guideRow: 'S   •  Chest 38"  •  Length 27"'},
    {label: 'M', delta: 0, guideRow: 'M   •  Chest 40"  •  Length 28"'},
    {label: 'L', delta: 100, guideRow: 'L   •  Chest 42"  •  Length 29"'},
    {label: 'XL', delta: 200, guideRow: 'XL  •  Chest 44"  •  Length 30"'},
    {label: 'XXL', delta: 300, guideRow: 'XXL •  Chest 46"  •  Length 31"'},
  ];
}

export default function ProductDetailScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const route = useRoute<ProductDetailRouteProp>();
  const {productId} = route.params;

  const {isInWishlist, toggleWishlist} = useWishlist();
  const {addToCart} = useCart();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedDesc, setExpandedDesc] = useState(false);

  // Offers state
  const [offersExpanded, setOffersExpanded] = useState(false);
  const [selectedOfferIndex, setSelectedOfferIndex] = useState(0);

  // Size & Size Guide state
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeGuideVisible, setSizeGuideVisible] = useState(false);

  // Pincode check state
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState<{
    available: boolean;
    message: string;
  } | null>(null);

  // Similar products state
  const [similarProducts, setSimilarProducts] = useState<SearchableProduct[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      setOffersExpanded(false);
      setPincodeResult(null);
      try {
        const [data, allProducts] = await Promise.all([
          fetchProductById(productId),
          fetchAllProductsForSearch().catch(() => [] as SearchableProduct[]),
        ]);
        if (active) {
          setProduct(data);
          if (data) {
            const opts = getSizeOptionsForCategory(data.category);
            setSelectedSize(opts[1]?.label || opts[0]?.label || 'M');
            const targetCat = data.category.toLowerCase();
            setSimilarProducts(
              allProducts
                .filter(
                  item =>
                    item.categoryLower === targetCat && item.id !== data.id,
                )
                .slice(0, 10),
            );
          }
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || 'Failed to load product details');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [productId]);

  const sizeOptions = useMemo(
    () => (product ? getSizeOptionsForCategory(product.category) : []),
    [product],
  );

  const selectedSizeDelta = useMemo(() => {
    const match = sizeOptions.find(opt => opt.label === selectedSize);
    return match ? match.delta : 0;
  }, [selectedSize, sizeOptions]);

  const activePrice = product
    ? Math.max(99, product.price + selectedSizeDelta)
    : 0;

  const activeOriginalPrice =
    product && product.hasOffer && product.originalPrice > product.price
      ? Math.max(activePrice + 50, product.originalPrice + selectedSizeDelta)
      : 0;

  const handleCheckPincode = () => {
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPincodeResult({
        available: false,
        message: 'Please enter a valid 6-digit pincode.',
      });
      return;
    }

    const isAvailable =
      /^[1-8]\d{5}$/.test(cleaned) && !cleaned.endsWith('000');

    if (!isAvailable) {
      setPincodeResult({
        available: false,
        message: `Delivery is not available for pincode ${cleaned}.`,
      });
      return;
    }

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    const formattedDate = deliveryDate.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });

    setPincodeResult({
      available: true,
      message: `Delivery available • Expected by ${formattedDate}`,
    });
  };

  const handleToggleWishlist = () => {
    if (!product) {
      return;
    }
    toggleWishlist({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: `₹${product.price}`,
      rating: product.rating,
      image: product.image,
      discount:
        product.hasOffer && product.offerLabel
          ? product.offerLabel
          : undefined,
    });
  };

  const handleShare = async () => {
    if (!product) {
      return;
    }
    try {
      await Share.share({
        message: `Check out ${product.name} by ${product.brand} for ₹${product.price} on ShopQ!`,
      });
    } catch (err) {
      console.log('Share error:', err);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.headerButton}>
            <Feather name="chevron-left" size={25} color="#111111" />
          </Pressable>
          <Text style={styles.headerTitle}>Product details</Text>
          <View style={styles.headerButton} />
        </View>
        <View style={styles.center}>
          <Text style={styles.error}>{error || 'Product not found'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isLiked = isInWishlist(product.id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color="#111111" />
        </Pressable>

        <Text style={styles.headerTitle}>Product details</Text>

        <Pressable
          style={styles.headerButton}
          onPress={() => navigation.navigate('Tabs', {screen: 'Cart'})}>
          <Feather name="shopping-cart" size={21} color="#111111" />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{uri: product.image}}
            style={styles.productImage}
            resizeMode="cover"
          />

          <Pressable
            style={[styles.imageAction, styles.heartButton]}
            onPress={handleToggleWishlist}>
            {isLiked ? (
              <FontAwesome name="heart" size={19} color={colors.primary} />
            ) : (
              <Feather name="heart" size={20} color="#555555" />
            )}
          </Pressable>

          <Pressable
            style={[styles.imageAction, styles.shareButton]}
            onPress={handleShare}>
            <Feather name="share-2" size={20} color="#555555" />
          </Pressable>
        </View>

        {/* Product Title & Brand */}
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.brand}>{product.brand}</Text>

        {/* Description with Read more */}
        <Text
          style={styles.description}
          numberOfLines={expandedDesc ? undefined : 2}>
          {product.description}
        </Text>
        <Pressable onPress={() => setExpandedDesc(prev => !prev)}>
          <Text style={styles.readMoreText}>
            {expandedDesc ? 'Show less' : 'Read more'}
          </Text>
        </Pressable>

        {/* Offer Pill */}
        {product.hasOffer && product.offerLabel && (
          <View style={styles.offerPillWrapper}>
            <LinearGradient
              colors={['#F62862', '#F17C08']}
              start={{x: 0, y: 0.5}}
              end={{x: 1, y: 0.5}}
              style={styles.offerCard}>
              <Text style={styles.offerText}>{product.offerLabel}</Text>
            </LinearGradient>
          </View>
        )}

        {/* Offers Box (only shown for products that have offers) */}
        {product.hasOffer && (
          <View style={styles.offersWrapper}>
            <Pressable
              style={styles.offersCard}
              onPress={() => setOffersExpanded(prev => !prev)}>
              <View>
                <Text style={styles.offersTitle}>
                  Offers{' '}
                  <Text style={styles.offerGreen}>(2 Offers available)</Text>
                </Text>
                <Text style={styles.offerSubtitle}>
                  Pick your offer and enjoy the benefits!
                </Text>
              </View>

              <View style={styles.viewOffer}>
                <Text style={styles.viewText}>View</Text>
                <Feather
                  name={offersExpanded ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color="#777777"
                />
              </View>
            </Pressable>

            {offersExpanded && (
              <View style={styles.offersExpandedList}>
                {[
                  {
                    title: product.offerLabel
                      ? `${product.offerLabel} ON THIS ITEM`
                      : 'BUY ONE, GET ONE FREE!',
                    subtitle: 'Applied automatically on eligible orders',
                  },
                  {
                    title: 'EXTRA 10% BANK DISCOUNT',
                    subtitle: 'Valid on UPI & Credit/Debit Card payments',
                  },
                ].map((offer, idx) => {
                  const isSelected = selectedOfferIndex === idx;
                  return (
                    <Pressable
                      key={offer.title}
                      style={[
                        styles.offerOptionRow,
                        idx === 0 && styles.offerOptionBorder,
                      ]}
                      onPress={() => setSelectedOfferIndex(idx)}>
                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterSelected,
                        ]}>
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                      <View style={styles.offerOptionInfo}>
                        <Text style={styles.offerOptionTitle}>
                          {offer.title}
                        </Text>
                        <Text style={styles.offerOptionSubtitle}>
                          {offer.subtitle}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* Price & Original Price */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{activePrice}</Text>
          {product.hasOffer && activeOriginalPrice > activePrice && (
            <>
              <Text style={styles.originalPrice}>₹{activeOriginalPrice}</Text>
              {product.discountPercentage > 0 && (
                <Text style={styles.discountPercent}>
                  {product.discountPercentage}% off
                </Text>
              )}
            </>
          )}
        </View>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Text style={styles.star}>★</Text>
          <Text style={styles.rating}>{product.rating}</Text>
          <Text style={styles.ratingCount}>
            ({product.reviewCount} reviews)
          </Text>
        </View>

        {/* Size & Size Guide */}
        <View style={styles.sectionBlock}>
          <View style={styles.sizeHeader}>
            <Text style={styles.sectionLabel}>Size</Text>
            <Pressable
              style={styles.sizeGuideButton}
              onPress={() => setSizeGuideVisible(true)}>
              <Feather name="sliders" size={13} color={colors.textSecondary} />
              <Text style={styles.sizeGuideText}>Size guide</Text>
            </Pressable>
          </View>

          <View style={styles.sizeChipsRow}>
            {sizeOptions.map(opt => {
              const isSelected = selectedSize === opt.label;
              return (
                <Pressable
                  key={opt.label}
                  style={[
                    styles.sizeChip,
                    isSelected && styles.sizeChipSelected,
                  ]}
                  onPress={() => setSelectedSize(opt.label)}>
                  <Text
                    style={[
                      styles.sizeChipText,
                      isSelected && styles.sizeChipTextSelected,
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Pincode Delivery Check */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Deliver to</Text>
          <View style={styles.pincodeRow}>
            <TextInput
              style={styles.pincodeInput}
              placeholder="Zip code"
              placeholderTextColor={colors.placeholder}
              keyboardType="number-pad"
              maxLength={6}
              value={pincode}
              onChangeText={text => {
                setPincode(text);
                if (pincodeResult) {
                  setPincodeResult(null);
                }
              }}
            />
            <TouchableOpacity
              style={styles.checkButton}
              activeOpacity={0.8}
              onPress={handleCheckPincode}>
              <Text style={styles.checkButtonText}>Check</Text>
            </TouchableOpacity>
          </View>

          {pincodeResult && (
            <View style={styles.pincodeStatusRow}>
              <Feather
                name={pincodeResult.available ? 'check-circle' : 'x-circle'}
                size={15}
                color={pincodeResult.available ? '#16A34A' : '#EF4444'}
              />
              <Text
                style={[
                  styles.pincodeResultText,
                  {color: pincodeResult.available ? '#16A34A' : '#EF4444'},
                ]}>
                {pincodeResult.message}
              </Text>
            </View>
          )}
        </View>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <View style={styles.sectionBlock}>
            <Text style={styles.similarTitle}>Similar Products</Text>
            <FlatList
              data={similarProducts}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.similarList}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.similarCard}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.push('ProductDetail', {productId: item.id})
                  }>
                  <Image
                    source={{uri: item.image}}
                    style={styles.similarImage}
                    resizeMode="cover"
                  />
                  <Text style={styles.similarName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.similarBrand} numberOfLines={1}>
                    {item.brand}
                  </Text>
                  <View style={styles.similarBottomRow}>
                    <Text style={styles.similarPrice}>{item.price}</Text>
                    <Text style={styles.similarRating}>★ {item.rating}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </ScrollView>

      {/* Size Guide Modal */}
      <Modal
        visible={sizeGuideVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSizeGuideVisible(false)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSizeGuideVisible(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Size Chart</Text>
              <Pressable onPress={() => setSizeGuideVisible(false)}>
                <Feather name="x" size={20} color={colors.text} />
              </Pressable>
            </View>
            {sizeOptions.map(opt => (
              <View key={opt.label} style={styles.guideRow}>
                <Text style={styles.guideText}>{opt.guideRow}</Text>
              </View>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Bottom Sticky Buttons */}
      <View style={styles.bottomContainer}>
        <Pressable
          style={styles.cartButton}
          onPress={() => {
            addToCart({
              id: product.id,
              name: product.name,
              brand: product.brand,
              price: activePrice,
              originalPrice: activeOriginalPrice || product.originalPrice,
              image: product.image,
            });
            Alert.alert(
              'Added to Cart',
              `${product.name} (${selectedSize}) added to your cart.`,
              [
                {text: 'Continue', style: 'cancel'},
                {
                  text: 'View Cart',
                  onPress: () =>
                    navigation.navigate('Tabs', {screen: 'Cart'}),
                },
              ],
            );
          }}>
          <Text style={styles.cartText}>Add to cart</Text>
        </Pressable>

        <Pressable
          style={styles.buyButton}
          onPress={() =>
            navigation.navigate('Checkout', {
              buyNowItem: {
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: activePrice,
                originalPrice: activeOriginalPrice || product.originalPrice,
                image: product.image,
                quantity: 1,
              },
            })
          }>
          <Text style={styles.buyText}>Buy now</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  error: {
    color: colors.error,
    fontSize: 15,
  },

  header: {
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },

  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#111111',
    marginLeft: 5,
  },

  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 110,
  },

  imageContainer: {
    width: '100%',
    height: 330,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F1F5F7',
    position: 'relative',
  },

  productImage: {
    width: '100%',
    height: '100%',
  },

  imageAction: {
    position: 'absolute',
    right: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },

  heartButton: {
    top: 12,
  },

  shareButton: {
    top: 58,
  },

  productName: {
    fontSize: 19,
    fontFamily: fonts.bold,
    color: '#111111',
    marginTop: 18,
  },

  brand: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#8A9097',
    marginTop: 4,
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#555555',
    marginTop: 10,
  },

  readMoreText: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: '#111111',
    marginTop: 4,
  },

  offerPillWrapper: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },

  offerCard: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },

  offerText: {
    color: colors.white,
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },

  offersCard: {
    minHeight: 58,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },

  offersTitle: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#222222',
  },

  offerGreen: {
    color: '#00A878',
    fontSize: 12,
  },

  offerSubtitle: {
    fontSize: 12,
    color: '#8A9097',
    marginTop: 3,
  },

  viewOffer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  viewText: {
    fontSize: 12,
    color: '#777777',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 10,
  },

  price: {
    fontSize: 22,
    fontFamily: fonts.bold,
    color: '#111111',
  },

  originalPrice: {
    fontSize: 15,
    color: '#999999',
    textDecorationLine: 'line-through',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },

  star: {
    fontSize: 16,
    color: '#F5A623',
  },

  rating: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#333333',
    marginLeft: 5,
  },

  ratingCount: {
    fontSize: 12,
    color: '#8A9097',
    marginLeft: 4,
  },

  bottomContainer: {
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
    flexDirection: 'row',
    gap: spacing.sm,
  },

  cartButton: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },

  cartText: {
    ...typography.button,
    color: colors.text,
  },

  buyButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  buyText: {
    ...typography.button,
    color: colors.white,
  },

  offersWrapper: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    overflow: 'hidden',
  },

  offersExpandedList: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
  },

  offerOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },

  offerOptionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  radioOuterSelected: {
    borderColor: '#111111',
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#111111',
  },

  offerOptionInfo: {
    flex: 1,
  },

  offerOptionTitle: {
    fontSize: 12,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },

  offerOptionSubtitle: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: '#8A9097',
    marginTop: 2,
  },

  discountPercent: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#00A878',
  },

  sectionBlock: {
    marginTop: 20,
  },

  sizeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },

  sectionLabel: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },

  sizeGuideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  sizeGuideText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },

  sizeChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  sizeChip: {
    minWidth: 46,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E3E5E8',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  sizeChipSelected: {
    borderColor: '#111111',
    borderWidth: 1.5,
    backgroundColor: '#F5F6FA',
  },

  sizeChipText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: '#555555',
  },

  sizeChipTextSelected: {
    color: '#111111',
    fontFamily: fonts.semiBold,
  },

  pincodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },

  pincodeInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#E3E5E8',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.text,
    backgroundColor: '#FFFFFF',
  },

  checkButton: {
    height: 44,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#111111',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  checkButtonText: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },

  pincodeStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  pincodeResultText: {
    fontSize: 13,
    fontFamily: fonts.medium,
  },

  similarTitle: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: '#111111',
    marginBottom: 12,
  },

  similarList: {
    gap: 12,
  },

  similarCard: {
    width: 146,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    backgroundColor: '#FFFFFF',
    padding: 8,
  },

  similarImage: {
    width: '100%',
    height: 136,
    borderRadius: 8,
    backgroundColor: '#F4F4F4',
  },

  similarName: {
    marginTop: 8,
    fontSize: 13,
    fontFamily: fonts.medium,
    color: '#111111',
  },

  similarBrand: {
    marginTop: 2,
    fontSize: 11,
    fontFamily: fonts.regular,
    color: '#8A9097',
  },

  similarBottomRow: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  similarPrice: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: '#111111',
  },

  similarRating: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: '#F5A623',
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  modalTitle: {
    fontSize: 17,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },

  guideRow: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },

  guideText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.text,
  },
});
