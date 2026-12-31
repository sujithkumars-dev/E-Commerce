import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';

const TERMS_SECTIONS = [
  {
    title: '1. Account & Eligibility',
    body: 'By creating an account on ShopQ, you agree to provide accurate registration details and keep your login credentials confidential.',
  },
  {
    title: '2. Pricing, Sizes & Promo Codes',
    body: 'Product prices are listed in Indian Rupees (INR) and may vary by selected size. Promo codes (such as SHOPQ10, SAVE200, and WELCOME50) are subject to minimum order values and eligibility.',
  },
  {
    title: '3. Delivery & Pincode Serviceability',
    body: 'Estimated delivery dates depend on your 6-digit delivery pincode. You can verify serviceability directly on any Product Details page before placing an order.',
  },
  {
    title: '4. Payments & Orders',
    body: 'Orders placed via UPI, Card, Net Banking, or Cash on Delivery are recorded under your My Orders section. ShopQ reserves the right to cancel orders in case of pricing or stock errors.',
  },
];

export default function TermsOfUseScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Terms of Use</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Text style={styles.updatedText}>Effective: December 2026</Text>

        {TERMS_SECTIONS.map(section => (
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
