import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';

type Props = {
  navigation: any;
};

export default function NewMobileNumberScreen() {
  return (
    <SafeAreaView style={styles.container}>

      {/* Success Content */}
      <View style={styles.content}>

        {/* Green Check */}
        <Image
  source={require('../assets/images/tick.png')}
                  style={styles.tickImage}
              />

        {/* Title */}
        <Text style={styles.title}>
          Mobile number changed
        </Text>

        {/* Description */}
        <Text style={styles.description}>
          Your mobile number has been successfully{'\n'}
          changed.
        </Text>

      </View>

      {/* Bottom */}
      <View style={styles.footer}>

        <Pressable
          style={styles.shoppingButton}
        //   onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.shoppingText}>
            Go Shopping
          </Text>
        </Pressable>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 18,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },

  checkCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#10B968',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
  },

  check: {
    fontSize: 43,
    lineHeight: 48,
    color: colors.white,
    fontFamily: fonts.medium,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 30,
    color: colors.text,
    textAlign: 'center',
  },

  description: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  footer: {
    paddingBottom: 24,
  },

  shoppingButton: {
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  shoppingText: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.white,
  },
  tickImage: {
  width: 60,
  height: 60,
  resizeMode: 'contain',
  marginBottom: 26,
},
});