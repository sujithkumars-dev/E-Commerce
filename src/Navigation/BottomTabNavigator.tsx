import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feather from '@react-native-vector-icons/feather';

import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoryScreen';
import WishListScreen from '../screens/WishListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileStack from './ProfileStack';
import ProductsScreen from '../screens/ProductsScreen';
import ProductStack from './ProductStack';
import { Pressable } from 'react-native';
import ProductTopTabNavigator from './ProductTopTabNavigator';

type BottomTabNavigatorProps = {
    onLogout: () => void;
};

export type BottomTabParamList = {
    Home: undefined;
    Categories: undefined;
    Wishlist: undefined;
    Profile: undefined;
    Products: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();
type MainTabProps = {
    handleLogout: () => void;
};

export default function BottomTabNavigator({
    onLogout,
}: BottomTabNavigatorProps) {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,

                // Selected icon/text
                tabBarActiveTintColor: '#2B38AC',

                // Unselected icon/text
                tabBarInactiveTintColor: '#A9ADB3',

                tabBarStyle: {
                    height: 70,
                    paddingBottom: 8,
                    paddingTop: 8,
                    backgroundColor: '#FFFFFF',
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color, size, focused }) => (
                        <Feather
                            name="home"
                            size={focused ? 25 : 23}
                            color={focused ? '#2B38AC' : '#A9ADB3'}
                        />
                    ),

                    tabBarButton: (props) => (
                        <Pressable
                            {...props}
                            android_ripple={{ color: 'transparent' }}
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Categories"
                component={CategoriesScreen}
                options={{
                    tabBarIcon: ({ color, size, focused }) => (
                        <Feather
                            name="grid"
                            size={focused ? 25 : 23}
                            color={color}
                        />
                    ),

                    tabBarButton: (props) => (
                        <Pressable
                            {...props}
                            android_ripple={{ color: 'transparent' }}
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="Products"
                component={ProductTopTabNavigator}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Feather
                            name="shopping-bag"
                            size={focused ? 25 : 23}
                            color={color}
                        />
                    ),

                    tabBarButton: (props) => (
                        <Pressable
                            {...props}
                            android_ripple={{ color: 'transparent' }}
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Wishlist"
                component={WishListScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Feather
                            name="heart"
                            size={focused ? 25 : 23}
                            color={focused ? '#2B38AC' : '#A9ADB3'}

                        />
                    ),

                    tabBarButton: (props) => (
                        <Pressable
                            {...props}
                            android_ripple={{ color: 'transparent' }}
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Profile"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Feather
                            name="user"
                            size={focused ? 25 : 23}
                            color={focused ? '#2B38AC' : '#A9ADB3'}
                        />
                    ),

                    tabBarButton: (props) => (
                        <Pressable
                            {...props}
                            android_ripple={{ color: 'transparent' }}
                        />
                    ),
                }}
            >
                {() => (
                    <ProfileStack
                        onLogout={onLogout}
                    />
                )}
            </Tab.Screen>
        </Tab.Navigator>
    );
}