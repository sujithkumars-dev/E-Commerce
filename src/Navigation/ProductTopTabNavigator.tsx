import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';

import ProductsScreen from '../screens/ProductsScreen';

type ProductTopTabParamList = {
  All: undefined;
  Electronics: undefined;
  Clothing: undefined;
  Jewellery: undefined;
};

const TopTab = createMaterialTopTabNavigator<ProductTopTabParamList>();

export default function ProductTopTabNavigator() {
  return (
    <TopTab.Navigator>
      <TopTab.Screen
        name="All"
        component={ProductsScreen}
      />

      <TopTab.Screen
        name="Electronics"
        component={ProductsScreen}
      />

      <TopTab.Screen
        name="Clothing"
        component={ProductsScreen}
      />

      <TopTab.Screen
        name="Jewellery"
        component={ProductsScreen}
      />
    </TopTab.Navigator>
  );
}