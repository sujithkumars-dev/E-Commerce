import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {AuthStackParamList} from '../Navigation/AuthStack';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';

export default function NewMobileNumberScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [mobile, setMobile] = useState('');

  const handleContinue = async () => {
    const cleaned = mobile.replace(/[^0-9]/g, '');
    if (cleaned.length !== 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    try {
      await AsyncStorage.setItem('mobileNumber', cleaned);
      navigation.navigate('PhoneNumberChanged');
    } catch (error) {
      console.log('Error saving new mobile number:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Back */}
      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}>
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>

      {/* Content */}
      <View style={styles.content}>

        <Text style={styles.title}>
          Lost mobile number
        </Text>

        <Text style={styles.subtitle}>
          Kindly enter your new mobile number to complete{'\n'}
          ypur account registration
        </Text>

        {/* Mobile Number */}
        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
           New Mobile number
            <Text style={styles.required}>*</Text>
          </Text>

          <TextInput
            value={mobile}
            onChangeText={setMobile}
            placeholder="Ex: +91 8056841024"
            placeholderTextColor={colors.placeholder}
            keyboardType="phone-pad"
            style={styles.input}
          />

        </View>

   
   

      </View>

      {/* Bottom */}
      <View style={styles.footer}>

        <Pressable
          style={styles.continueButton}
          onPress={handleContinue}>
          <Text style={styles.continueText}>
            Continue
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
    paddingHorizontal: 21,
  },

  // ---------------- BACK ----------------

  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginTop: 4,
  },

  backArrow: {
    fontSize: 34,
    lineHeight: 34,
    fontFamily: fonts.regular,
    color: colors.text,
  },

  // ---------------- CONTENT ----------------

  content: {
    flex: 1,
    paddingTop: 25,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 30,
    color: colors.text,
  },

  subtitle: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
  },

  // ---------------- INPUTS ----------------

  fieldContainer: {
    marginTop: 23,
  },

  emailContainer: {
    marginTop: 14,
  },

  label: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 7,
  },

  required: {
    color: colors.error,
  },

  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },

  // ---------------- BOTTOM ----------------

  footer: {
    paddingBottom: 24,
  },

  continueButton: {
    height: 57,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  continueText: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.white,
  },
});