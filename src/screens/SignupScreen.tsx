import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';

export default function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');

  return (
    <SafeAreaView style={styles.container}>

      {/* Back */}
      <Pressable
        style={styles.backButton}
        onPress={() => {}}>
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>

      {/* Content */}
      <View style={styles.content}>

        <Text style={styles.title}>
          Signup to your Account
        </Text>

        <Text style={styles.subtitle}>
          Kindly enter the details to create your account.
        </Text>

        {/* Full Name */}
        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Full name
          </Text>

          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Ex: Robert"
            placeholderTextColor={colors.placeholder}
            style={styles.input}
          />

        </View>

        {/* Email */}
        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Email address
          </Text>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Ex: robert@gmail.com"
            placeholderTextColor={colors.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

        </View>

        {/* Gender */}
        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Gender
          </Text>

          <Pressable
            style={styles.genderInput}
            onPress={() => {}}>

            <Text
              style={[
                styles.genderText,
                gender && styles.selectedGender,
              ]}>
              {gender || 'Select'}
            </Text>

            <Text style={styles.arrow}>
              ˅
            </Text>

          </Pressable>

        </View>

      </View>

      {/* Bottom */}
      <View style={styles.footer}>

        <Pressable
          style={styles.createButton}
          onPress={() => {}}>
          <Text style={styles.createText}>
            Create
          </Text>
        </Pressable>

        <Pressable
          style={styles.skipButton}
          onPress={() => {}}>
          <Text style={styles.skipText}>
            Skip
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
    paddingHorizontal: 16,
  },

  // Back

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

  // Content

  content: {
    flex: 1,
    paddingTop: 26,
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

  // Fields

  fieldContainer: {
    marginTop: 20,
  },

  label: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 8,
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

  // Gender

  genderInput: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  genderText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.placeholder,
  },

  selectedGender: {
    color: colors.text,
  },

  arrow: {
    fontSize: 22,
    color: colors.textSecondary,
  },

  // Bottom

  footer: {
    paddingBottom: 18,
  },

  createButton: {
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  createText: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.white,
  },

  skipButton: {
    alignItems: 'center',
    marginTop: 18,
  },

  skipText: {
    fontFamily: fonts.regular,
    fontSize: 18,
    color: colors.textSecondary,
  },
});