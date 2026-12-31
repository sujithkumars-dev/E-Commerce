import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {NavigatorScreenParams} from '@react-navigation/native';

import BottomTabNavigator, {
  type BottomTabParamList,
} from './BottomTabNavigator';
import ProductDetailScreen from '../screens/ProductDetailsScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import type {CartItem} from '../context/CartContext';

export type UserStackParamList = {
  Tabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  ProductDetail: {
    productId: string;
  };
  Checkout:
    | {
        buyNowItem?: CartItem;
      }
    | undefined;
};

type Props = {
  onLogout: () => void;
};

const Stack = createNativeStackNavigator<UserStackParamList>();

export default function UserStack({onLogout}: Props) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Tabs">
        {props => <BottomTabNavigator {...props} onLogout={onLogout} />}
      </Stack.Screen>

      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />

      <Stack.Screen name="Checkout" component={CheckoutScreen} />
    </Stack.Navigator>
  );
}
