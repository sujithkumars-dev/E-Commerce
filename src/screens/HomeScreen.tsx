import React from 'react';
import {View, Text} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView>
    <View>
      <Text style={{fontSize:25,color:"blue"}}>Home Screen</Text>
    </View>
    </SafeAreaView>
  );
}