import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {AuthStackParamList} from '../Navigation/AuthStack';
import {Formik} from 'formik';
import * as Yup from 'yup';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';

const LostMobileSchema = Yup.object().shape({
  mobile: Yup.string()
    .required('Mobile number is required')
    .matches(/^[0-9]+$/, 'Only numbers are allowed')
    .length(10, 'Mobile number must be 10 digits'),

  email: Yup.string()
    .required('Email address is required')
    .email('Enter a valid email address'),
});

export default function LostMobileNumberScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [mobileFocused, setMobileFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);

  return (
    <SafeAreaView style={styles.container}>

      {/* Back */}
      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>

      <Formik
        initialValues={{
          mobile: '',
          email: '',
        }}
        validationSchema={LostMobileSchema}
        validateOnChange={true}
        validateOnBlur={true}
        onSubmit={values => {
          navigation.navigate('EmailOtp', {
            email: values.email,
            mobile: values.mobile,
          });
        }}
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleBlur,
          handleSubmit,
          isValid,
          dirty,
        }) => {

          const canContinue =
            isValid &&
            dirty &&
            values.mobile.length === 10 &&
            values.email.length > 0;

          return (
            <>
              {/* Content */}
              <View style={styles.content}>

                <Text style={styles.title}>
                  Lost mobile number
                </Text>

                <Text style={styles.subtitle}>
                  Kindly enter the mobile number and email address{'\n'}
                  registered with your account.
                </Text>

                {/* Mobile Number */}
                <View style={styles.fieldContainer}>

                  <Text style={styles.label}>
                    Mobile number
                    <Text style={styles.required}>*</Text>
                  </Text>

                  <TextInput
                    value={values.mobile}
                    onChangeText={text => {
                      const numericText =
                        text.replace(/[^0-9]/g, '');

                      setFieldValue(
                        'mobile',
                        numericText,
                      );
                    }}
                    onBlur={handleBlur('mobile')}
                    onFocus={() => setMobileFocused(true)}
                    placeholder="Ex: 8056841024"
                    placeholderTextColor={
                      colors.placeholder
                    }
                    keyboardType="number-pad"
                    maxLength={10}
                    style={[
                      styles.input,
                      mobileFocused &&
                        styles.inputFocused,
                      touched.mobile &&
                        errors.mobile &&
                        styles.inputError,
                    ]}
                  />

                  {touched.mobile &&
                    errors.mobile && (
                      <Text style={styles.errorText}>
                        {errors.mobile}
                      </Text>
                    )}

                </View>

                {/* Email */}
                <View style={styles.emailContainer}>

                  <Text style={styles.label}>
                    Email address
                    <Text style={styles.required}>*</Text>
                  </Text>

                  <TextInput
                    value={values.email}
                    onChangeText={text =>
                      setFieldValue(
                        'email',
                        text,
                      )
                    }
                    onBlur={handleBlur('email')}
                    onFocus={() => setEmailFocused(true)}
                    placeholder="Ex: robert@gmail.com"
                    placeholderTextColor={
                      colors.placeholder
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={[
                      styles.input,
                      emailFocused &&
                        styles.inputFocused,
                      touched.email &&
                        errors.email &&
                        styles.inputError,
                    ]}
                  />

                  {touched.email &&
                    errors.email && (
                      <Text style={styles.errorText}>
                        {errors.email}
                      </Text>
                    )}

                </View>

              </View>

              {/* Bottom */}
              <View style={styles.footer}>

                <Pressable
                  disabled={!canContinue}
                  onPress={() => handleSubmit()}
                  style={[
                    styles.continueButton,
                    !canContinue &&
                      styles.continueButtonDisabled,
                  ]}
                >
                  <Text style={styles.continueText}>
                    Continue
                  </Text>
                </Pressable>

              </View>
            </>
          );
        }}
      </Formik>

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
  inputFocused: {
  borderColor: colors.primary,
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

continueButtonDisabled: {
  backgroundColor: colors.border,
},
});