import React, {useCallback} from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Feather from '@react-native-vector-icons/feather';

import {useCart, type CartItem} from '../context/CartContext';
import type {UserStackParamList} from '../Navigation/UserStack';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';

export default function CartScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const {
    cartItems,
    totalItems,
    subtotal,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
  } = useCart();

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  const renderCartItem = useCallback(
    ({item}: {item: CartItem}) => (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('ProductDetail', {productId: item.id})
          }>
          <Image source={{uri: item.image}} style={styles.productImage} />
        </TouchableOpacity>

        <View style={styles.itemDetails}>
          <View style={styles.itemHeader}>
            <TouchableOpacity
              style={styles.titleBlock}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('ProductDetail', {productId: item.id})
              }>
              <Text style={styles.productName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.brand} numberOfLines={1}>
                {item.brand}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => removeFromCart(item.id)}
              style={styles.removeButton}
              hitSlop={8}>
              <Feather name="trash-2" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <View style={styles.itemFooter}>
            <Text style={styles.price}>₹{item.price * item.quantity}</Text>

            <View style={styles.qtyContainer}>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => decrementQuantity(item.id)}
                activeOpacity={0.7}>
                <Feather name="minus" size={14} color={colors.text} />
              </TouchableOpacity>

              <Text style={styles.qtyText}>{item.quantity}</Text>

              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => incrementQuantity(item.id)}
                activeOpacity={0.7}>
                <Feather name="plus" size={14} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    ),
    [decrementQuantity, incrementQuantity, navigation, removeFromCart],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Cart</Text>
        <Text style={styles.subtitle}>
          {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
        </Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="shopping-cart" size={56} color="#A9ADB3" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Add products to your cart to view them here.
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Tabs', {screen: 'Home'})}>
            <Text style={styles.browseButtonText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          <FlatList
            data={cartItems}
            keyExtractor={item => item.id}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{subtotal}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={styles.freeText}>Free</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{subtotal}</Text>
            </View>

            <TouchableOpacity
              style={styles.checkoutButton}
              activeOpacity={0.85}
              onPress={handleCheckout}>
              <Text style={styles.checkoutText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: typography.h1.fontSize,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  productImage: {
    width: 84,
    height: 84,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    resizeMode: 'cover',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    marginRight: 8,
  },
  productName: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  brand: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    padding: 2,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  price: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
  },
  qtyButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  qtyText: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  summaryContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  freeText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#16A34A',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  totalValue: {
    fontSize: 17,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  checkoutButton: {
    marginTop: 12,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkoutText: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: '#FFFFFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  browseButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  browseButtonText: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#FFFFFF',
  },
});
