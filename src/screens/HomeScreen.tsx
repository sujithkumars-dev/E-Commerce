// 
import React, {useEffect} from 'react';
import {View, Text} from 'react-native';
import {getApp} from '@react-native-firebase/app';

export default function HomeScreen() {
  useEffect(() => {
    const app = getApp();

    console.log('Firebase app name:', app.name);
    console.log('Firebase project ID:', app.options.projectId);
  }, []);

  return (
    <View>
      <Text>Firebase Test</Text>
    </View>
  );
}