import React from 'react';

import {NavigationContainer} from '@react-navigation/native';

import {SafeAreaProvider} from 'react-native-safe-area-context';

import {Provider} from 'react-redux';

import {store} from './src/store/store';

import AppNavigator from './src/Navigation/Index';


export default function App() {
  return (
    <Provider store={store}>

      <SafeAreaProvider>

        <NavigationContainer>

          <AppNavigator />

        </NavigationContainer>

      </SafeAreaProvider>

    </Provider>
  );
}