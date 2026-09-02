import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import {
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import type {
  RouteProp,
} from '@react-navigation/native';

import {
  useDispatch,
  useSelector,
} from 'react-redux';

import type {
  RootState,
  AppDispatch,
} from '../store/store';

import {
  fetchProductById,
} from '../store/slices/productSlice';

import type {
  ProductStackParamList,
} from '../Navigation/ProductStack';

import Feather from '@react-native-vector-icons/feather';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';
import { typography } from '../theme/typography';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import LinearGradient from 'react-native-linear-gradient';
import { fonts } from '../theme/fonts';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';


type ProductDetailRouteProp =
  RouteProp<
    ProductStackParamList,
    'ProductDetail'
  >;


export default function ProductDetailScreen() {

  const [isLiked, setIsLiked] = useState(false);

  type ProductDetailNavigationProp =
  NativeStackNavigationProp<
    ProductStackParamList,
    'ProductDetail'
  >;
 const navigation =
  useNavigation<ProductDetailNavigationProp>();

  const route =
    useRoute<ProductDetailRouteProp>();

  const { id } = route.params;


  const dispatch =
    useDispatch<AppDispatch>();


  const {
    selectedProduct,
    loading,
    error,
  } = useSelector(
    (state: RootState) =>
      state.products,
  );


  useEffect(() => {

    dispatch(
      fetchProductById(id),
    );

  }, [dispatch, id]);


  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator></ActivityIndicator>
      </SafeAreaView>
    );
  }


  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.error}>
          {error}
        </Text>
      </SafeAreaView>
    );
  }


  if (!selectedProduct) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>
          No product found
        </Text>
      </SafeAreaView>
    );
  }



  return (
    <SafeAreaView style={styles.safeArea}>


      <View style={styles.header}>

        <Pressable
          onPress={() =>
            navigation.goBack()
          }
          style={styles.headerButton}
        >
          <Feather
            name="chevron-left"
            size={25}
            color="#111111"
          />
        </Pressable>


        <Text style={styles.headerTitle}>
          Product details
        </Text>


        <Pressable
          style={styles.headerButton}
        >
          <Feather
            name="shopping-bag"
            size={21}
            color="#111111"
          />
        </Pressable>

      </View>



      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >


        <View style={styles.imageContainer}>

          <Image
            source={{
              uri: selectedProduct.image,
            }}
            style={styles.productImage}
            resizeMode="contain"
          />



          <Pressable
            style={[
              styles.imageAction,
              styles.heartButton,
            ]}
            onPress={() => setIsLiked(!isLiked)}
          >
            <Feather
              name="heart"
              size={21}
              color={isLiked ? 'red' : '#555555'}
            />
          </Pressable>



          <Pressable
            style={[
              styles.imageAction,
              styles.shareButton,
            ]}
          >

            <Feather
              name="share-2"
              size={20}
              color="#555555"
            />

          </Pressable>

        </View>

        <Text style={styles.productName}>
          {selectedProduct.title}
        </Text>


        <Text
          style={styles.description}
          numberOfLines={3}
        >
          {selectedProduct.description}
        </Text>

        <View style={styles.offerCard}>

          <LinearGradient
            colors={['#F62862', '#F17C08']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.offerCard}
          >
            <Text style={styles.offerText}>
              BUY 1 GET 1
            </Text>
          </LinearGradient>

        </View>

        <Text style={styles.price}>
          ₹{selectedProduct.price}
        </Text>

      </ScrollView>

      <View style={styles.bottomContainer}>

        <Pressable
          style={styles.cartButton}
        >

          <Text style={styles.cartText}>
            Add to cart
          </Text>

        </Pressable>

        <Pressable
          style={styles.buyButton}
        >

          <Text style={styles.buyText}>
            Buy now
          </Text>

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
    color: 'red',
  },


  // Header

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
    fontWeight: '500',
    color: '#111111',
    marginLeft: 5,
  },


  // Scroll

  scrollContent: {
    paddingHorizontal: 12,
    paddingBottom: 120,
  },


  // Image

  imageContainer: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F1F5F7',
    position: 'relative',
  },

  productImage: {
    width: '100%',
    height: '100%',
  },


  // Heart / Share

  imageAction: {
    position: 'absolute',
    right: 12,
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  heartButton: {
    top: 12,
  },

  shareButton: {
    top: 58,
  },


  // Product details

  productName: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111111',
    marginTop: 18,
  },

  brand: {
    fontSize: 13,
    color: '#999999',
    marginTop: 5,
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#666666',
    marginTop: 8,
  },


  // Buy 1 Get 1

  offerCard: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 4,
  },

  offerText: {
    color: colors.white,
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },

  // Offers

  offersCard: {
    minHeight: 55,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  offersTitle: {
    fontSize: 14,
    color: '#222222',
  },

  offerGreen: {
    color: '#00A878',
    fontSize: 12,
  },

  offerSubtitle: {
    fontSize: 11,
    color: '#AAAAAA',
    marginTop: 5,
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


  // Price

  price: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111111',
    marginTop: 18,
  },


  // Rating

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
    color: '#333333',
    marginLeft: 5,
  },

  ratingCount: {
    fontSize: 12,
    color: '#999999',
    marginLeft: 4,
  },


  // Bottom buttons

  bottomContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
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

});