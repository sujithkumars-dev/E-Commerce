import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import DrawerNavigator from './DrawerNavigator';

export type UserStackParamList = {
  Drawer :undefined;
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

      <Stack.Screen name="Drawer">
        {props => (
          <DrawerNavigator
            {...props}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>

    </Stack.Navigator>
  );
}