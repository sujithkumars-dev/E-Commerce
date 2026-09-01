import React, { useEffect, useState } from 'react';
import {

  Text,
  StyleSheet,
  TextInput,
  Pressable,
  View,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Feather from '@react-native-vector-icons/feather';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { AuthStackParamList } from '../Navigation/AuthStack';

type LoginScreenProps = {
  onLogin: () => void;
};

const LoginSchema = Yup.object().shape({
  mobile: Yup.string()
    .required('Mobile number is required')
    .matches(/^[0-9]+$/, 'Only numbers are allowed')
    .length(10, 'Mobile number must be 10 digits'),

  agreed: Yup.boolean()
    .oneOf([true], 'Please accept Terms and Conditions'),
});

export default function LoginScreen({
  onLogin,
}: LoginScreenProps) {

  const navigation =
    useNavigation<
      NativeStackNavigationProp<AuthStackParamList>
    >();

  const [focused, setFocused] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>
          <View style={styles.header}>
            <Pressable onPress={() => { }}>
              <Text style={styles.skip}>
                Skip
              </Text>
            </Pressable>
          </View>

          <Formik
            initialValues={{
              mobile: '',
              agreed: false,
            }}
            validationSchema={LoginSchema}
            onSubmit={async values => {
              try {

                await AsyncStorage.setItem(
                  'mobileNumber',
                  values.mobile,
                );

                navigation.navigate('Otp');

              } catch (error) {

                console.log(
                  'Error saving mobile number:',
                  error,
                );

              }
            }}
          >
            {({
              values,
              errors,
              touched,
              setFieldValue,
              handleSubmit,
              isValid,
              dirty,
            }) => (

              <>
                {/* Main Content */}

                <View style={styles.content}>

                  <Text style={styles.title}>
                    Login/Create Account
                  </Text>

                  <Text style={styles.subtitle}>
                    Please enter your mobile number to continue.
                  </Text>

                  {/* Mobile Number */}

                  <View style={styles.mobileContainer}>

                    <Text style={styles.label}>
                      Mobile number
                      <Text style={styles.required}>
                        *
                      </Text>
                    </Text>

                    <TextInput
                      value={values.mobile}
                      onChangeText={text => {
                        const numericText = text.replace(/[^0-9]/g, '');

                        setFieldValue('mobile', numericText);
                      }}
                      placeholder="Ex: 8056841024"
                      placeholderTextColor={
                        colors.placeholder
                      }
                      keyboardType="number-pad"
                      maxLength={10}
                      style={[
                        styles.input,
                        focused && styles.inputFocused,
                        touched.mobile &&
                        errors.mobile &&
                        styles.inputError,
                      ]}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                    />

                    {errors.mobile && (
                      <Text style={styles.errorText}>
                        {errors.mobile}
                      </Text>
                    )}

                  </View>

                  {/* Terms */}

                  <Pressable
                    style={styles.termsRow}
                    onPress={() =>
                      setFieldValue(
                        'agreed',
                        !values.agreed,
                      )
                    }
                  >

                    <View
                      style={[
                        styles.checkbox,
                        values.agreed && styles.checkboxSelected,
                      ]}
                    >
                      {values.agreed && (
                        <Feather
                          name="check"
                          size={14}
                          color={colors.white}
                        />
                      )}
                    </View>

                    <Text style={styles.termsText}>
                      I agree to{' '}
                      <Text style={styles.termsLink}>
                        Terms and Conditions.
                      </Text>
                    </Text>

                  </Pressable>

                  {touched.agreed && errors.agreed && (
                    <Text style={styles.errorText}>
                      {errors.agreed}
                    </Text>
                  )}

                </View>

                {/* Bottom */}

                <View style={styles.bottom}>

                  <Pressable
                    disabled={!isValid || !dirty}
                    onPress={() => handleSubmit()}
                    style={[
                      styles.continueButton,
                      (!isValid || !dirty) && styles.continueButtonDisabled,
                    ]}
                  >
                    <Text style={styles.continueText}>
                      Continue
                    </Text>
                  </Pressable>

                  <View style={styles.changeNumberRow}>

                    <Text style={styles.lostText}>
                      Lost Mobile number?
                    </Text>

                    <Pressable
                      onPress={() =>
                        navigation.navigate('LostOtp')
                      }
                    >
                      <Text style={styles.changeNumber}>
                        Change Number
                      </Text>
                    </Pressable>

                  </View>

                </View>

              </>
            )}

          </Formik>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 24,
  },

  // ---------------- HEADER ----------------

  header: {
    alignItems: 'flex-end',
    paddingTop: 0,
  },

  skip: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.primary,
  },

  // ---------------- CONTENT ----------------

  content: {
    flex: 1,
    paddingTop: 32,
  },

  title: {
    fontSize: 22,
    fontFamily: fonts.bold,
    lineHeight: 30,
  },

  subtitle: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
  },

  // ---------------- MOBILE ----------------

  mobileContainer: {
    marginTop: 34,
  },

  label: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 8,
  },

  required: {
    color: colors.error,
  },

  input: {
    height: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },

  inputFocused: {
    borderColor: colors.primary,
  },

  // ---------------- TERMS ----------------

  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  termsText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },

  termsLink: {
    fontFamily: fonts.bold,
    color: colors.text,
  },

  // ---------------- BOTTOM ----------------

  bottom: {
    paddingBottom: 28,
  },

  continueButton: {
    height: 58,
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
  continueButtonDisabled: {
    backgroundColor: colors.border,
  },


  // ---------------- CHANGE NUMBER ----------------

  changeNumberRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },

  lostText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
  },

  changeNumber: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.black,
    marginLeft: 4,
  },
  inputError: {
    borderColor: colors.error,
  },

  errorText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.error,
    marginTop: 5,
  },
});