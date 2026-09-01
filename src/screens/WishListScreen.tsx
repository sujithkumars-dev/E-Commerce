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
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';


export interface Product {
  id: string;
  name: string;
  brand: string;
  price: string;
  rating: number;
  image: string;
  discount?: string;
}

const products: Product[] = [
  {
    id: '1',
    name: "Raymond Men's Suit",
    brand: 'American Eagle',
    price: '₹2700',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '2',
    name: "Raymond Men's Suit",
    brand: 'American Eagle',
    price: '₹2700',
    rating: 4.5,
    discount: '23% Off',
    image:
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600',
  },
  {
    id: '3',
    name: "Raymond Men's Suit",
    brand: 'American Eagle',
    price: '₹2700',
    rating: 4.5,
    discount: '23% Off',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
  },
  {
    id: '4',
    name: "Raymond Men's Suit",
    brand: 'American Eagle',
    price: '₹2700',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600',
  },
  {
    id: '5',
    name: "Raymond Men's Suit",
    brand: 'American Eagle',
    price: '₹2700',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600',
  },
  {
    id: '6',
    name: "Raymond Men's Suit",
    brand: 'American Eagle',
    price: '₹2700',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=600',
  },
];


interface ProductCardProps {
  product: Product;
  isLiked: boolean;
  isRatingSelected: boolean;
  onHeartPress: (id: string) => void;
  onRatingPress: (id: string) => void;
  onSharePress?: (id: string) => void;
}

export const ProductCard = ({
  product,
  isLiked,
  isRatingSelected,
  onHeartPress,
  onRatingPress,
  onSharePress,
}: ProductCardProps) => {
  const {width} = useWindowDimensions();

  const cardWidth = (width - spacing.lg * 2 - spacing.md) / 2;

  return (
    <View
      style={[
        styles.productCard,
        {
          width: cardWidth,
        },
      ]}>

      {/* Product Image */}
      <View style={styles.imageContainer}>

        <Image
          source={{uri: product.image}}
          style={styles.productImage}
          resizeMode="cover"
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
          <Feather name = {isLiked ? 'heart' : 'heart'}  color= {isLiked ? 'red' : 'black'} size={20} />

          {/* <Text
            style={[
              styles.heart,
              isLiked && styles.likedHeart,
            ]}>
             name = {isLiked ? 'heart' : 'heart-outline'}
          </Text> */}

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
      <Text style={styles.brand}>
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

    </View>
  );
};



export default function WishListScreen() {

  const [likedProducts, setLikedProducts] = useState<string[]>([]);

  const [selectedRatings, setSelectedRatings] =
    useState<string[]>([]);

  const handleHeartPress = (id: string) => {

    setLikedProducts(previous => {

      if (previous.includes(id)) {
        return previous.filter(item => item !== id);
      }

      return [...previous, id];
    });

  };


  const handleRatingPress = (id: string) => {

    setSelectedRatings(previous => {

      if (previous.includes(id)) {
        return previous.filter(item => item !== id);
      }

      return [...previous, id];
    });

  };



  const handleSharePress = (id: string) => {

    console.log('Share product:', id);

  };


  const renderProduct = ({
    item,
  }: {
    item: Product;
  }) => {

    return (
      <ProductCard
        product={item}
        isLiked={likedProducts.includes(item.id)}
        isRatingSelected={selectedRatings.includes(item.id)}
        onHeartPress={handleHeartPress}
        onRatingPress={handleRatingPress}
        onSharePress={handleSharePress}
      />
    );
  };



  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          Wishlist
        </Text>


        <View style={styles.headerActions}>

          {/* Search */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.headerButton}>

            <Text style={styles.searchIcon}>
              ⌕
            </Text>

          </TouchableOpacity>


          {/* Shopping Bag */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.headerButton}>

            <Text style={styles.bagIcon}>
              ♧
            </Text>

          </TouchableOpacity>

        </View>

      </View>


      {/* Product Count */}
      <Text style={styles.productCount}>
        27 Products
      </Text>


      {/* Product Grid */}
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

    </View>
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
    paddingBottom: spacing.xxl,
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

    backgroundColor: colors.disabled,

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

});