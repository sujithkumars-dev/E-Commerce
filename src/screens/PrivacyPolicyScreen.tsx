import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';

const POLICY_SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'When you create a ShopQ account, we collect your full name, email address, gender (optional), saved delivery addresses, and order history so we can personalize and fulfill your shopping experience.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your information is used strictly to authenticate your account, manage your cart and wishlist, process checkout and delivery, and provide customer support.',
  },
  {
    title: '3. Data Storage & Per-User Isolation',
    body: 'Your account profile, addresses, and orders are stored securely in Firebase Authentication and Cloud Firestore, isolated to your unique user ID so other users cannot access your data.',
  },
  {
    title: '4. Your Rights & Contact',
    body: 'You can update your profile details, manage saved addresses, or sign out at any time from the Profile tab. For privacy questions, contact support@shopq.in.',
  },
];

export default function PrivacyPolicyScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Text style={styles.updatedText}>Last updated: December 2026</Text>

        {POLICY_SECTIONS.map(section => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  content: {
    padding: spacing.md,
    paddingBottom: 28,
  },
  updatedText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginBottom: 6,
  },
  sectionBody: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
