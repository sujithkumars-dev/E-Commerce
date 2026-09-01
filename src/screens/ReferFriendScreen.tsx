import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';

export default function referFriendScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Feather
            name="arrow-left"
            size={24}
            color="#111"
          />
        </Pressable>

        <Text style={styles.title}>
          Refer a Friend
        </Text>
      </View>

      <Text>
       Refer your friends
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },

  title: {
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 15,
  },
});