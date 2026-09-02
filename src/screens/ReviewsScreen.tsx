import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';

import {useDispatch, useSelector} from 'react-redux';
import type {
  RootState,
  AppDispatch,
} from '../store/store';

import {fetchProductOffers} from '../store/slices/amazonSlice';

export default function ReviewsScreen() {
  const dispatch = useDispatch<AppDispatch>();

  const {
    offers,
    loading,
    error,
  } = useSelector((state: RootState) => state.amazon);

  useEffect(() => {
    dispatch(fetchProductOffers());
  }, [dispatch]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading offers...</Text>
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
        data={offers}
        keyExtractor={(item, index) =>
          `${item.seller_id}-${index}`
        }
        renderItem={({item}) => (
          <View style={styles.card}>

            <Text style={styles.seller}>
              {item.seller}
            </Text>

            <Text style={styles.price}>
              ${item.product_price}
            </Text>

            <Text style={styles.condition}>
              {item.product_condition}
            </Text>

            <Text>
              ⭐ {item.seller_star_rating}
            </Text>

            <Text style={styles.info}>
              {item.seller_star_rating_info}
            </Text>

            <Text style={styles.delivery}>
              Delivery: {item.delivery_price ?? 'N/A'}
            </Text>

            <Text style={styles.delivery}>
              {item.delivery_time ?? 'Delivery date unavailable'}
            </Text>

            <Text style={styles.ships}>
              Ships from: {item.ships_from}
            </Text>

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

  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  card: {
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 10,
  },

  seller: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  price: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  condition: {
    marginBottom: 6,
  },

  info: {
    marginTop: 5,
  },

  delivery: {
    marginTop: 6,
  },

  ships: {
    marginTop: 6,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});