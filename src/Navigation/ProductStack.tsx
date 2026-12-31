import React from 'react';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import ProductsScreen
  from '../screens/ProductsScreen';

import ProductDetailScreen
  from '../screens/ProductDetailsScreen';


export type ProductStackParamList = {
  ProductsMain: undefined;

  ProductDetail: {
    productId: string;
  };
};


const Stack =
  createNativeStackNavigator<
    ProductStackParamList
  >();


export default function ProductStack() {

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >

      <Stack.Screen
        name="ProductsMain"
        component={ProductsScreen}
      />

      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
      />

    </Stack.Navigator>
  );
}