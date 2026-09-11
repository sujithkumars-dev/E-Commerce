import React, {useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {getAuth,sendEmailVerification} from '@react-native-firebase/auth';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../Navigation/AuthStack';

export default function EmailVerificationScreen() {

    const navigation =
      useNavigation<
        NativeStackNavigationProp<AuthStackParamList>
      >();
  const [loading, setLoading] = useState(false);

  const handleCheckVerification = async () => {
    try {
      setLoading(true);

      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        console.log('User not available');
        return;
      }

      // Refresh user's Firebase information
      await user.reload();

      if (user.emailVerified) {
        console.log('Email verified');
        navigation.navigate('MFASetup');
      } else {
        console.log('Email is not verified yet');
      }
    } catch (error: any) {
      console.log('Verification error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        console.log('User not available');
        return;
      }

      await sendEmailVerification(user);

      console.log('Verification email sent again');
    } catch (error: any) {
      console.log('Resend error:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Verify Your Email</Text>

        <Text style={styles.description}>
          We have sent a verification email to your email address.
        </Text>

        <Text style={styles.description}>
          Please check your inbox and click the verification link.
        </Text>

        <Pressable
          style={styles.button}
          onPress={handleCheckVerification}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>I Verified My Email</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.resendButton}
          onPress={handleResendEmail}>
          <Text style={styles.resendText}>
            Resend Verification Email
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 20,
  },

  description: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 10,
  },

  button: {
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },

  buttonText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.white,
  },

  resendButton: {
    alignItems: 'center',
    marginTop: 20,
  },

  resendText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.white,
  },
});