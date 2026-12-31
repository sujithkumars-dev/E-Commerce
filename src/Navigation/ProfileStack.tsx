import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import ProfileScreen from '../screens/ProfileScreen';
import MyAccountScreen from '../screens/MyAccountScreen';
import OrdersScreen from '../screens/OrdersScreen';
import AddressesScreen from '../screens/AddressesScreen';
import ContactUsScreen from '../screens/ContactUsScreen';
import referFriendScreen from '../screens/ReferFriendScreen';
import FaqScreen from '../screens/FaqScreen';
import AboutUsScreen from '../screens/AboutUsScreen';
import TermsOfUseScreen from '../screens/TermsOfUseScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';

export type ProfileStackParamList = {
  ProfileMain: undefined;
  MyAccount: undefined;
  Orders: undefined;
  Addresses: undefined;
  ContactUs: undefined;
  ReferFriend: undefined;
  FAQ: undefined;
  AboutUs: undefined;
  PrivacyPolicy: undefined;
  TermsOfUse: undefined;
};

const Stack =
  createNativeStackNavigator<ProfileStackParamList>();

type ProfileStackProps = {
  onLogout: () => void;
};

export default function ProfileStack({
  onLogout,
}: ProfileStackProps) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >

      <Stack.Screen name="ProfileMain">
        {props => (
          <ProfileScreen
            {...props}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="MyAccount"
        component={MyAccountScreen}
      />
      <Stack.Screen
        name="Orders"
        component={OrdersScreen}
      />
      <Stack.Screen
        name="Addresses"
        component={AddressesScreen}
      />
        <Stack.Screen
        name="ContactUs"
        component={ContactUsScreen}
      />
       <Stack.Screen
        name="ReferFriend"
        component={referFriendScreen}
      />
      <Stack.Screen
        name="FAQ"
        component={FaqScreen}
      />
        <Stack.Screen
        name="AboutUs"
        component={AboutUsScreen}
      />
         <Stack.Screen
        name="TermsOfUse"
        component={TermsOfUseScreen}
      />
          <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
      />
      
      
      


    </Stack.Navigator>
  );
}