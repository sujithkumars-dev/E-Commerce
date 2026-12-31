import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {AuthStackParamList} from '../Navigation/AuthStack';

import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from 'react-native-confirmation-code-field';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';

const CELL_COUNT = 6;

export default function EmailOtpScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'EmailOtp'>>();
  const email = route.params?.email || 'robert@gmail.com';
  const [otp, setOtp] = useState('');

  const ref = useBlurOnFulfill({
    value: otp,
    cellCount: CELL_COUNT,
  });

  const [props, getCellOnLayoutHandler] =
    useClearByFocusCell({
      value: otp,
      setValue: setOtp,
    });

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
          Enter OTP
        </Text>

        <Text style={styles.subtitle}>
          An OTP has been sent to{' '}
          <Text style={styles.mobileNumber}>
            {email}
          </Text>
          .
        </Text>

        {/* OTP Label */}
        <Text style={styles.label}>
          Enter OTP
          <Text style={styles.required}>*</Text>
        </Text>

        {/* OTP Input */}
        <CodeField
          ref={ref}
          {...props}
          value={otp}
          onChangeText={setOtp}
          cellCount={CELL_COUNT}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          rootStyle={styles.codeField}
          renderCell={({index, symbol, isFocused}) => (
            <View
              key={index}
              style={[
                styles.cell,
                isFocused && styles.focusedCell,
              ]}
              onLayout={getCellOnLayoutHandler(index)}
            >
              <Text style={styles.cellText}>
                {symbol || (isFocused ? <Cursor /> : null)}
              </Text>
            </View>
          )}
        />

        {/* Resend */}
        <View style={styles.resendRow}>
          <Text style={styles.resendText}>
            Didn't receive OTP?
          </Text>

          <Pressable
            onPress={() => {
              setOtp('');
              Alert.alert('OTP Sent', `A new OTP has been sent to ${email}.`);
            }}>
            <Text style={styles.resendLink}>
              Resend
            </Text>
          </Pressable>
        </View>

      </View>

      {/* Verify */}
      <View style={styles.footer}>
        <Pressable
          style={styles.verifyButton}
          onPress={() => {
            if (otp.length === 6) {
              navigation.navigate('NewMobileNumber');
            } else {
              Alert.alert('Invalid OTP', 'Please enter the 6-digit OTP.');
            }
          }}>
          <Text style={styles.verifyText}>
            Verify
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

  // Back arrow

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

  mobileNumber: {
    fontFamily: fonts.medium,
    color: colors.text,
  },

  // OTP

  label: {
    marginTop: 26,
    marginBottom: 9,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },

  required: {
    color: colors.error,
  },

  codeField: {
    width: '100%',
    justifyContent: 'space-between',
  },

  cell: {
    width: 52,
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },

  focusedCell: {
    borderColor: colors.primary,
  },

  cellText: {
    fontFamily: fonts.medium,
    fontSize: 20,
    color: colors.text,
  },

  // Resend

  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },

  resendText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.textSecondary,
  },

  resendLink: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
    marginLeft: 4,
  },

  // Bottom

  footer: {
    paddingBottom: 18,
  },

  verifyButton: {
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  verifyText: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.white,
  },
});