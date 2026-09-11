import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import LoginScreen from '../screens/loginscreen';
import LostOtpScreen from '../screens/LostMobileNumberScreen';
import OtpScreen from '../screens/OtpScreen';
import SignupScreen from '../screens/SignupScreen';
import MFAScreen from '../screens/MFAScreen';
import EmailVerificationScreen from '../screens/EmailVerificationScreen';

export type AuthStackParamList = {
  Login: undefined;
  LostOtp: undefined;
  Signup :undefined;
  MFASetup:undefined;
   Otp: {
    verificationId: string;
    phoneNumber: string;
  };
  EmailVerification :undefined;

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
      initialRouteName="Signup"
    > 
        <Stack.Screen
        name="Signup"
        component={SignupScreen}
      />
        <Stack.Screen
        name="EmailVerification"
        component={EmailVerificationScreen}
      />
        <Stack.Screen
        name="MFASetup"
        component={MFAScreen}
      />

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