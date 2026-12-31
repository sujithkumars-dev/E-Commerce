import React from 'react';
import {
  Image,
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

export default function AboutUsScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>About Us</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <Image
            source={require('../assets/images/Logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>ShopQ</Text>
          <Text style={styles.tagline}>
            Curated Fashion & Lifestyle, Delivered Fast
          </Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Version 1.0.0</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Who We Are</Text>
          <Text style={styles.bodyText}>
            ShopQ is your everyday fashion and lifestyle destination offering
            300+ curated products across Men&apos;s Fashion, Women&apos;s
            Fashion, Kids&apos; Fashion, Footwear, Jewellery, Watches, and Bags.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Why ShopQ</Text>
          {[
            {
              icon: 'check-circle',
              title: 'Curated Collections',
              desc: 'Handpicked styles from trusted fashion and footwear brands.',
            },
            {
              icon: 'zap',
              title: 'Smart Search & Discovery',
              desc: 'Find products quickly with hybrid typo-tolerant and natural search.',
            },
            {
              icon: 'shield',
              title: 'Secure & Simple Checkout',
              desc: 'Multiple payment options, promo codes, and saved addresses.',
            },
          ].map(item => (
            <View key={item.title} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Feather
                  name={item.icon as any}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>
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
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 12,
  },
  logo: {
    width: 58,
    height: 58,
    marginBottom: 10,
  },
  appName: {
    fontSize: 22,
    fontFamily: fonts.bold,
    color: colors.text,
  },
  tagline: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  versionBadge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#EEF0FB',
  },
  versionText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 12,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF0FB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  featureDesc: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
