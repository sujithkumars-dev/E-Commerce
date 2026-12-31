import React, {useMemo, useState} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';

type FaqItem = {
  id: string;
  category: string;
  question: string;
  answer: string;
};

const FAQ_DATA: FaqItem[] = [
  {
    id: '1',
    category: 'Delivery',
    question: 'How do I check delivery availability for my pincode?',
    answer:
      'Open any product and enter your 6-digit pincode in the "Deliver to" box, then tap Check to see delivery availability and the expected delivery date.',
  },
  {
    id: '2',
    category: 'Payments',
    question: 'Which promo codes can I use at checkout?',
    answer:
      'You can apply SHOPQ10 (10% OFF up to ₹500), SAVE200 (₹200 OFF on orders ₹999+), or WELCOME50 (Flat ₹50 OFF) directly on the Checkout screen.',
  },
  {
    id: '3',
    category: 'Orders',
    question: 'Where can I view my placed orders?',
    answer:
      'Go to Profile → My Orders & Activity → My Orders to see all your placed orders, items, payment method, and order status.',
  },
  {
    id: '4',
    category: 'Delivery',
    question: 'How do I add or change my default delivery address?',
    answer:
      'Go to Profile → Saved Addresses to add a new address, delete old ones, or set a default address. You can also edit it during Checkout.',
  },
  {
    id: '5',
    category: 'Payments',
    question: 'What payment methods are supported?',
    answer:
      'ShopQ supports UPI (Google Pay, PhonePe, Paytm), Credit/Debit Cards, Net Banking, and Cash on Delivery (COD).',
  },
  {
    id: '6',
    category: 'Account',
    question: 'How do I reset my password?',
    answer:
      'On the Login screen, enter your registered email address and tap "Forgot Password?" to receive a password reset link.',
  },
];

const CATEGORIES = ['All', 'Orders', 'Delivery', 'Payments', 'Account'];

export default function FaqScreen() {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>('1');

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === 'All') {
      return FAQ_DATA;
    }
    return FAQ_DATA.filter(item => item.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>FAQ</Text>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}>
          {CATEGORIES.map(cat => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}>
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {filteredFaqs.map(item => {
          const isExpanded = expandedId === item.id;
          return (
            <Pressable
              key={item.id}
              style={styles.faqCard}
              onPress={() => setExpandedId(isExpanded ? null : item.id)}>
              <View style={styles.questionRow}>
                <Text style={styles.questionText}>{item.question}</Text>
                <Feather
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.textSecondary}
                />
              </View>
              {isExpanded && (
                <Text style={styles.answerText}>{item.answer}</Text>
              )}
            </Pressable>
          );
        })}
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
  chipsWrapper: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  chipsContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  content: {
    padding: spacing.md,
    paddingBottom: 28,
  },
  faqCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  questionText: {
    flex: 1,
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.text,
    lineHeight: 20,
  },
  answerText: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
