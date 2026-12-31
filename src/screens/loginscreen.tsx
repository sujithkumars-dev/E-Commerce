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
import {sendPasswordResetEmail} from '@react-native-firebase/auth';
import Feather from '@react-native-vector-icons/feather';
import {Formik} from 'formik';
import * as Yup from 'yup';

import {useAuth} from '../context/AuthContext';
import {auth} from '../services/firebase';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import type {AuthStackParamList} from '../Navigation/AuthStack';

type LoginScreenProps = {
  onLogin: () => void;
};

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export default function LoginScreen({onLogin: _onLogin}: LoginScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const {loginWithEmail} = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const handleForgotPassword = async (email: string) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      Alert.alert(
        'Enter Email',
        'Please enter your email address first to reset your password.',
      );
      return;
    }
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      Alert.alert(
        'Reset Email Sent',
        `A password reset link has been sent to ${trimmedEmail}.`,
      );
    } catch (err: any) {
      Alert.alert(
        'Reset Failed',
        err?.message || 'Unable to send password reset email.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <Formik
            initialValues={{email: '', password: ''}}
            validationSchema={LoginSchema}
            onSubmit={async (values, {setSubmitting}) => {
              try {
                await loginWithEmail(values.email.trim(), values.password);
              } catch (err: any) {
                const code = err?.code || '';
                if (
                  code === 'auth/invalid-credential' ||
                  code === 'auth/wrong-password' ||
                  code === 'auth/user-not-found'
                ) {
                  Alert.alert('Login Failed', 'Invalid email or password.');
                } else if (code === 'auth/invalid-email') {
                  Alert.alert(
                    'Invalid Email',
                    'Please enter a valid email address.',
                  );
                } else {
                  Alert.alert(
                    'Login Failed',
                    err?.message || 'Unable to sign in. Please try again.',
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
              handleSubmit,
              isSubmitting,
              isValid,
              dirty,
            }) => {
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

                <Text style={styles.title}>Login</Text>
                <Text style={styles.subtitle}>
                  Enter your email and password
                </Text>

                <View style={styles.fieldContainer}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    placeholder="Ex: robert@gmail.com"
                    placeholderTextColor={colors.placeholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.underlineInput}
                  />
                  {touched.email && errors.email && (
                    <Text style={styles.errorText}>{errors.email}</Text>
                  )}
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.passwordUnderlineRow}>
                    <TextInput
                      value={values.password}
                      onChangeText={handleChange('password')}
                      onBlur={handleBlur('password')}
                      placeholder="Enter your password"
                      placeholderTextColor={colors.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      style={styles.passwordInput}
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

                <Pressable
                  onPress={() => handleForgotPassword(values.email)}
                  style={styles.forgotButton}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </Pressable>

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
                    <Text style={styles.primaryButtonText}>Log In</Text>
                  )}
                </Pressable>

                <Pressable
                  style={styles.switchAuthButton}
                  onPress={() => navigation.navigate('Signup')}>
                  <Text style={styles.switchAuthText}>
                    Don&apos;t have an account?{' '}
                    <Text style={styles.switchAuthLink}>Sign up</Text>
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
    paddingTop: 32,
    paddingBottom: 32,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 36,
    marginTop: 12,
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
    marginBottom: 32,
  },
  fieldContainer: {
    marginBottom: 22,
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
  passwordUnderlineRow: {
    height: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.text,
    paddingVertical: 8,
    paddingHorizontal: 0,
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
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -6,
    marginBottom: 28,
  },
  forgotText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.text,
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
