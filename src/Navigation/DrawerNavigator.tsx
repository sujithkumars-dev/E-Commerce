import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {createDrawerNavigator ,  DrawerItem,  DrawerItemList} from '@react-navigation/drawer';
import BottomTabNavigator from './BottomTabNavigator';
import BestSellersScreen from '../screens/BestSellersScreen';
import ReviewsScreen from '../screens/ReviewsScreen';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import Feather from '@react-native-vector-icons/feather';
import ProfileScreen from '../screens/ProfileScreen';
import WishListScreen from '../screens/WishListScreen';
import {Pressable} from 'react-native';
import type {NavigatorScreenParams} from '@react-navigation/native';

import type {BottomTabParamList} from './BottomTabNavigator';
type DrawerParamList = {
  Tabs: NavigatorScreenParams<BottomTabParamList>;
  BestSellers: undefined;
  offers: undefined;
  Wishlist : undefined;
  Profile :undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

type DrawerNavigatorProps = {
  onLogout: () => void;
};

export default function DrawerNavigator({
  onLogout,
}: DrawerNavigatorProps) {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },

        headerTintColor: colors.white,

        headerTitleStyle: {
          fontFamily: fonts.semiBold,
          color: colors.white,
        },

        drawerStyle: {
          backgroundColor: colors.background,
          width: 280,
        },

        drawerActiveBackgroundColor: colors.primary,

        drawerActiveTintColor: colors.white,

        drawerInactiveTintColor: colors.textSecondary,

        drawerLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 15,
        },
      }}
    >
          <Drawer.Screen
              name="Tabs"
              options={({ navigation }) => ({
                  title: 'Home',
                  drawerLabel: 'Home',

                  drawerIcon: ({ color, size }) => (
                      <Feather
                          name="home"
                          color={color}
                          size={size}
                      />
                  ),

                  headerRight: () => (
                      <Pressable
                          onPress={() =>
                              navigation.navigate('Tabs', {
                                  screen: 'Wishlist',
                              })
                          }
                          style={{ marginRight: 20 }}
                      >
                        
                          <Feather
                              name="heart"
                              size={25}
                              color={colors.white}
                          />
                      </Pressable>
                  ),
              })}
          >
              {props => (
                  <BottomTabNavigator
                      {...props}
                      onLogout={onLogout}
                  />
              )}
          </Drawer.Screen>
          <Drawer.Screen
              name="BestSellers"
              component={BestSellersScreen}
              options={{
                  title: 'Best Sellers',
                  drawerLabel: 'Best Sellers',

                  drawerIcon: ({ color, size }) => (
                      <Feather
                          name="shopping-bag"
                          color={color}
                          size={size}
                      />
                  ),
              }}
          />

          <Drawer.Screen
              name="offers"
              component={ReviewsScreen}
              options={{
                  title: 'Offers',
                  drawerLabel: 'Offers',

                  drawerIcon: ({ color, size }) => (
                      <Feather
                          name="star"
                          color={color}
                          size={size}
                      />
                  ),
              }}
          />
          <Drawer.Screen
              name="Wishlist"
              component={WishListScreen}
              options={{
                  title: 'Wishlist',
                  drawerLabel: 'Wishlist',
                  drawerIcon: ({ color, size }) => (
                      <Feather
                          name="heart"
                          color={color}
                          size={size}
                      />
                  ),
              }}
          />
          <Drawer.Screen
              name="Profile"
              component={ProfileScreen}
              options={{
                  title: 'Profile',
                  drawerLabel: 'Profile',
                  drawerIcon: ({ color, size }) => (
                      <Feather
                          name="user"
                          color={color}
                          size={size}
                      />
                  ),
              }}
          />

          
    </Drawer.Navigator>
  );
}