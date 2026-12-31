import React, {useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Feather from '@react-native-vector-icons/feather';
import {Formik} from 'formik';
import * as Yup from 'yup';

import {useAuth} from '../context/AuthContext';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import type {AuthStackParamList} from '../Navigation/AuthStack';

type SignupScreenProps = {
  onLogin: () => void;
};

const GENDER_OPTIONS = ['Male', 'Female', 'Other'] as const;

const SignupSchema = Yup.object().shape({
  fullName: Yup.string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .required('Full name is required'),
  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),
  gender: Yup.string().required('Please select your gender'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export default function SignupScreen({onLogin: _onLogin}: SignupScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const {signupWithEmail} = useAuth();

  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleToggleGenderDropdown = () => {
    Keyboard.dismiss();
    setShowGenderDropdown(prev => !prev);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback
          onPress={() => {
            Keyboard.dismiss();
            setShowGenderDropdown(false);
          }}>
          <Formik
            initialValues={{
              fullName: '',
              email: '',
              gender: '',
              password: '',
            }}
            validationSchema={SignupSchema}
            onSubmit={async (values, {setSubmitting}) => {
              try {
                await signupWithEmail(
                  values.fullName.trim(),
                  values.email.trim(),
                  values.gender,
                  values.password,
                );
              } catch (err: any) {
                const code = err?.code || '';
                if (code === 'auth/email-already-in-use') {
                  Alert.alert(
                    'Email Already Registered',
                    'This email is already in use. Please login instead.',
                  );
                } else if (code === 'auth/invalid-email') {
                  Alert.alert(
                    'Invalid Email',
                    'Please enter a valid email address.',
                  );
                } else if (code === 'auth/weak-password') {
                  Alert.alert(
                    'Weak Password',
                    'Password must be at least 6 characters long.',
                  );
                } else {
                  Alert.alert(
                    'Signup Failed',
                    err?.message ||
                      'Unable to create account. Please try again.',
                  );
                }
              } finally {
                setSubmitting(false);
              }
            }}>
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              setFieldValue,
              setFieldTouched,
              handleSubmit,
              isSubmitting,
              isValid,
              dirty,
            }) => {
              const isEmailValid =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());
              const canSubmit = isValid && dirty && !isSubmitting;

              return (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.scrollContent}>
                  <View style={styles.logoWrapper}>
                    <Image
                      source={require('../assets/images/Logo.png')}
                      style={styles.logo}
                      resizeMode="contain"
                    />
                  </View>

                  <Text style={styles.title}>Sign Up</Text>
                  <Text style={styles.subtitle}>
                    Enter your credentials to continue
                  </Text>

                  {/* Full Name */}
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                      value={values.fullName}
                      onChangeText={handleChange('fullName')}
                      onBlur={handleBlur('fullName')}
                      placeholder="Ex: Robert"
                      placeholderTextColor={colors.placeholder}
                      style={styles.underlineInput}
                    />
                    {touched.fullName && errors.fullName && (
                      <Text style={styles.errorText}>{errors.fullName}</Text>
                    )}
                  </View>

                  {/* Email */}
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Email</Text>
                    <View style={styles.underlineRow}>
                      <TextInput
                        value={values.email}
                        onChangeText={handleChange('email')}
                        onBlur={handleBlur('email')}
                        placeholder="Ex: robert@gmail.com"
                        placeholderTextColor={colors.placeholder}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.rowInput}
                      />
                      {isEmailValid && (
                        <Feather
                          name="check"
                          size={18}
                          color={colors.primary}
                        />
                      )}
                    </View>
                    {touched.email && errors.email && (
                      <Text style={styles.errorText}>{errors.email}</Text>
                    )}
                  </View>

                  {/* Gender Dropdown */}
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Gender</Text>
                    <Pressable
                      style={styles.underlineRow}
                      onPress={handleToggleGenderDropdown}>
                      <Text
                        style={[
                          styles.selectText,
                          !values.gender && styles.selectPlaceholder,
                        ]}>
                        {values.gender || 'Select'}
                      </Text>
                      <Feather
                        name={
                          showGenderDropdown ? 'chevron-up' : 'chevron-down'
                        }
                        size={18}
                        color={colors.textSecondary}
                      />
                    </Pressable>

                    {showGenderDropdown && (
                      <View style={styles.dropdownMenu}>
                        {GENDER_OPTIONS.map((option, index) => {
                          const isSelected = values.gender === option;
                          return (
                            <Pressable
                              key={option}
                              style={[
                                styles.dropdownItem,
                                index < GENDER_OPTIONS.length - 1 &&
                                  styles.dropdownItemBorder,
                                isSelected && styles.dropdownItemSelected,
                              ]}
                              onPress={() => {
                                setFieldValue('gender', option);
                                setFieldTouched('gender', true, false);
                                setShowGenderDropdown(false);
                              }}>
                              <Text
                                style={[
                                  styles.dropdownItemText,
                                  isSelected &&
                                    styles.dropdownItemTextSelected,
                                ]}>
                                {option}
                              </Text>
                              {isSelected && (
                                <Feather
                                  name="check"
                                  size={16}
                                  color={colors.primary}
                                />
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                    {touched.gender && errors.gender && (
                      <Text style={styles.errorText}>{errors.gender}</Text>
                    )}
                  </View>

                  {/* Password */}
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Password</Text>
                    <View style={styles.underlineRow}>
                      <TextInput
                        value={values.password}
                        onChangeText={handleChange('password')}
                        onBlur={handleBlur('password')}
                        placeholder="Minimum 6 characters"
                        placeholderTextColor={colors.placeholder}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        style={styles.rowInput}
                      />
                      <Pressable
                        onPress={() => setShowPassword(prev => !prev)}
                        style={styles.eyeButton}>
                        <Feather
                          name={showPassword ? 'eye-off' : 'eye'}
                          size={18}
                          color={colors.textSecondary}
                        />
                      </Pressable>
                    </View>
                    {touched.password && errors.password && (
                      <Text style={styles.errorText}>{errors.password}</Text>
                    )}
                  </View>

                  <Text style={styles.legalText}>
                    By continuing you agree to our{' '}
                    <Text style={styles.legalLink}>Terms of Service</Text> and{' '}
                    <Text style={styles.legalLink}>Privacy Policy</Text>.
                  </Text>

                  <Pressable
                    style={[
                      styles.primaryButton,
                      !canSubmit && styles.primaryButtonDisabled,
                    ]}
                    disabled={!canSubmit}
                    onPress={() => handleSubmit()}>
                    {isSubmitting ? (
                      <ActivityIndicator color={colors.white} />
                    ) : (
                      <Text style={styles.primaryButtonText}>Sign Up</Text>
                    )}
                  </Pressable>

                  <Pressable
                    style={styles.switchAuthButton}
                    onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.switchAuthText}>
                      Already have an account?{' '}
                      <Text style={styles.switchAuthLink}>Login</Text>
                    </Text>
                  </Pressable>
                </ScrollView>
              );
            }}
          </Formik>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 8,
  },
  logo: {
    width: 56,
    height: 56,
  },
  title: {
    fontSize: 26,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginBottom: 28,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  underlineInput: {
    height: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.text,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  underlineRow: {
    height: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.text,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  selectText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  selectPlaceholder: {
    color: colors.placeholder,
  },
  dropdownMenu: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.white,
    overflow: 'hidden',
    elevation: 2,
  },
  dropdownItem: {
    height: 44,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownItemSelected: {
    backgroundColor: '#F5F6FD',
  },
  dropdownItemText: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: colors.text,
  },
  dropdownItemTextSelected: {
    fontFamily: fonts.medium,
    color: colors.primary,
  },
  eyeButton: {
    padding: 6,
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.error,
  },
  legalText: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 24,
  },
  legalLink: {
    color: colors.primary,
    fontFamily: fonts.medium,
  },
  primaryButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
  switchAuthButton: {
    marginTop: 22,
    alignItems: 'center',
  },
  switchAuthText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  switchAuthLink: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
