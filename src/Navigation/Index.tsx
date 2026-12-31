import React, {useEffect} from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import BootSplash from 'react-native-bootsplash';

import {useAuth} from '../context/AuthContext';
import {colors} from '../theme/colors';
import AuthStack from './AuthStack';
import UserStack from './UserStack';

export default function AppNavigator() {
  const {isAuthenticated, isLoading, logout} = useAuth();

  useEffect(() => {
    if (!isLoading) {
      BootSplash.hide({fade: true});
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <AuthStack onLogin={() => {}} />;
  }

  return <UserStack onLogout={logout} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
});
