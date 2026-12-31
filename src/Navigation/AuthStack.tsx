import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import LoginScreen from '../screens/loginscreen';
import SignupScreen from '../screens/SignupScreen';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  LostOtp: undefined;
  Otp: {mobile?: string} | undefined;
  EmailOtp: {email?: string; mobile?: string} | undefined;
  NewMobileNumber: undefined;
  PhoneNumberChanged: undefined;
};

type AuthStackProps = {
  onLogin: () => void;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack({onLogin}: AuthStackProps) {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Login">
        {props => <LoginScreen {...props} onLogin={onLogin} />}
      </Stack.Screen>

      <Stack.Screen name="Signup">
        {props => <SignupScreen {...props} onLogin={onLogin} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
