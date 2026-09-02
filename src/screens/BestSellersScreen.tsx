import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';

import {useDispatch, useSelector} from 'react-redux';
import type {
  RootState,
  AppDispatch,
} from '../store/store';
import {fetchPromoProducts} from '../store/slices/amazonSlice';
import { colors } from '../theme/colors';

export default function BestSellersScreen() {
  const dispatch = useDispatch<AppDispatch>();

  const {
    products,
    loading,
    error,
  } = useSelector((state: RootState) => state.amazon);

  useEffect(() => {
    dispatch(fetchPromoProducts());
  }, [dispatch]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
    
      <FlatList
        data={products}
        keyExtractor={item => item.asin}
        renderItem={({item}) => (
          <View style={styles.card}>

            <Image
              source={{uri: item.product_photo}}
              style={styles.image}
            />

            <View style={styles.details}>
              <Text
                style={styles.title}
                numberOfLines={2}>
                {item.product_title}
              </Text>

              <Text style={styles.price}>
                {item.product_price}
              </Text>

              {/* <Text>
                 {item.product_star_rating}
              </Text>

              <Text>
                {item.product_num_ratings} ratings
              </Text> */}

              <Text>
                {item.product_availability}
              </Text>
            </View>

          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  card: {
    flexDirection: 'row',
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor:'white',
    borderColor :colors.black,
  },

  image: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
  },

  details: {
    flex: 1,
    marginLeft: 12,
  },

  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  price: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});