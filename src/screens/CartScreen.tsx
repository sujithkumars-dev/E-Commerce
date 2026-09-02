import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
} from 'react-native';

import Feather from '@react-native-vector-icons/feather';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useDispatch,
  useSelector,
} from 'react-redux';

import type {
  RootState,
  AppDispatch,
} from '../store/store';


import {colors} from '../theme/colors';
import {typography} from '../theme/typography';
import {spacing} from '../theme/spacing';


export default function CartScreen() {

  const dispatch =
    useDispatch<AppDispatch>();

  const carts =
    useSelector(
      (state: RootState) =>
        state.cart.carts,
    );


  return (

    <SafeAreaView
      style={styles.safeArea}
    >

      {/* Header */}

      <View style={styles.header}>

        <Text style={styles.title}>
          My Cart
        </Text>

        <Feather
          name="shopping-bag"
          size={22}
          color={colors.text}
        />

      </View>


      {/* Empty cart */}

      {carts.length === 0 ? (

        <View
          style={
            styles.emptyContainer
          }
        >

          <Feather
            name="shopping-cart"
            size={50}
            color={
              colors.textSecondary
            }
          />

          <Text
            style={
              styles.emptyTitle
            }
          >
            Your cart is empty
          </Text>

          <Text
            style={
              styles.emptyText
            }
          >
            Add some products to your
            cart
          </Text>

        </View>

      ) : (

        /* Cart products */

      <FlatList
  data={carts}
  keyExtractor={item => item.id.toString()}
  renderItem={({ item }) => (
    <View>
      {item.products.map(product => (
        <View
          key={product.id}
          style={styles.cartItem}
        >
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            resizeMode="contain"
          />

          <View style={styles.productInfo}>
            <Text
              style={styles.productTitle}
              numberOfLines={2}
            >
              {product.title}
            </Text>

            <Text style={styles.category}>
              {product.category}
            </Text>

            <Text style={styles.price}>
              ₹{product.price}
            </Text>
          </View>
        </View>
      ))}
    </View>
  )}
/>

      )}

    </SafeAreaView>
  );
}


const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor:
      colors.white,
  },


  header: {
    height: 56,

    paddingHorizontal:
      spacing.lg,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent:
      'space-between',

    borderBottomWidth: 1,

    borderBottomColor:
      colors.border,
  },


  title: {
    ...typography.h2,

    color:
      colors.text,
  },


  listContent: {
    padding:
      spacing.lg,
  },


  cartItem: {
    flexDirection: 'row',

    alignItems: 'center',

    padding:
      spacing.md,

    marginBottom:
      spacing.md,

    borderWidth: 1,

    borderColor:
      colors.border,

    borderRadius: 10,

    backgroundColor:
      colors.white,
  },


  productImage: {
    width: 80,
    height: 80,
  },


  productInfo: {
    flex: 1,

    marginLeft:
      spacing.md,

    marginRight:
      spacing.sm,
  },


  productTitle: {
    ...typography.bodyMedium,

    color:
      colors.text,
  },


  category: {
    ...typography.caption,

    color:
      colors.textSecondary,

    marginTop:
      spacing.xs,
  },


  price: {
    ...typography.bodyMedium,

    color:
      colors.primary,

    marginTop:
      spacing.sm,
  },


  deleteButton: {
    padding:
      spacing.sm,
  },


  emptyContainer: {
    flex: 1,

    alignItems: 'center',

    justifyContent:
      'center',

    padding:
      spacing.xl,
  },


  emptyTitle: {
    ...typography.h2,

    color:
      colors.text,

    marginTop:
      spacing.lg,
  },


  emptyText: {
    ...typography.body,

    color:
      colors.textSecondary,

    marginTop:
      spacing.sm,

    textAlign: 'center',
  },

});