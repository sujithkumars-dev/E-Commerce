import React, {useEffect, useState} from 'react';
import {ActivityIndicator, View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AuthStack from './AuthStack';
import UserStack from './UserStack';

export default function AppNavigator() {

  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);


  // Check login status when app starts
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const mobileNumber =
          await AsyncStorage.getItem('mobileNumber');

        if (mobileNumber) {
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
        }

      } catch (error) {
        console.log('Error checking login:', error);
        setIsLoggedIn(false);

      } finally {
        setIsLoading(false);
      }
    };

    checkLogin();
  }, []);


  // Login
  const handleLogin = () => {
    setIsLoggedIn(true);
  };


  // Logout
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('mobileNumber');

      setIsLoggedIn(false);

    } catch (error) {
      console.log('Error during logout:', error);
    }
  };


  // Wait for AsyncStorage
  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}>

        <ActivityIndicator />

      </View>
    );
  }


  // Decide which stack to show
  if (isLoggedIn) {
    return (
      <UserStack
        onLogout={handleLogout}
      />
    );
  }


  return (
    <AuthStack
      onLogin={handleLogin}
    />
  );
}