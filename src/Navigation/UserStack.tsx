import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import BottomTabNavigator from './BottomTabNavigator';

export type UserStackParamList = {
  Tabs: undefined;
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
        {props => (
          <BottomTabNavigator
            {...props}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>

    </Stack.Navigator>
  );
}