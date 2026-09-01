import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import LoginScreen from '../screens/loginscreen';
import LostOtpScreen from '../screens/LostMobileNumberScreen';
import OtpScreen from '../screens/OtpScreen';

export type AuthStackParamList = {
  Login: undefined;
  LostOtp: undefined;
  Otp : undefined;
};

type AuthStackProps = {
  onLogin: () => void;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack({
  onLogin,
}: AuthStackProps) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >

      {/* Login Screen */}
      <Stack.Screen name="Login">
        {props => (
          <LoginScreen
            {...props}
            onLogin={onLogin}
          />
        )}
      </Stack.Screen>
          <Stack.Screen name="Otp">
              {props => (
                  <OtpScreen
                      {...props}
                      onLogin={onLogin}
                  />
              )}
          </Stack.Screen>

      {/* Lost Mobile Number */}
      <Stack.Screen
        name="LostOtp"
        component={LostOtpScreen}
      />

    </Stack.Navigator>
  );
}