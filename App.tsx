import React from 'react';

import {NavigationContainer} from '@react-navigation/native';

import {SafeAreaProvider} from 'react-native-safe-area-context';

import {Provider} from 'react-redux';

import {store} from './src/store/store';

import {AuthProvider} from './src/context/AuthContext';
import {WishlistProvider} from './src/context/WishlistContext';
import {CartProvider} from './src/context/CartContext';

import AppNavigator from './src/Navigation/Index';


export default function App() {
  return (
    <Provider store={store}>

      <SafeAreaProvider>

        <AuthProvider>

          <WishlistProvider>

            <CartProvider>

              <NavigationContainer>

                <AppNavigator />

              </NavigationContainer>

            </CartProvider>

          </WishlistProvider>

        </AuthProvider>

      </SafeAreaProvider>

    </Provider>
  );
}