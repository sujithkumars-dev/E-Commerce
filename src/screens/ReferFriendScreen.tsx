import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';

import {useAuth} from '../context/AuthContext';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';

export default function ReferFriendScreen() {
  const navigation = useNavigation();
  const {user} = useAuth();

  const referralCode = user?.uid
    ? `SHOPQ-${user.uid.slice(0, 6).toUpperCase()}`
    : 'SHOPQ-WELCOME';

  const handleShareInvite = async () => {
    try {
      await Share.share({
        message: `Shop on ShopQ and get ₹200 OFF on your first order! Use my referral code: ${referralCode}`,
      });
    } catch (err) {
      console.log('Refer share error:', err);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Refer a Friend</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.giftBadge}>
            <Feather name="gift" size={32} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Invite & Earn ₹200</Text>
          <Text style={styles.heroSubtitle}>
            Share ShopQ with your friends. When they place their first order,
            you both get ₹200 off!
          </Text>

          <View style={styles.codeBox}>
            <View>
              <Text style={styles.codeLabel}>Your Referral Code</Text>
              <Text style={styles.codeValue}>{referralCode}</Text>
            </View>
            <TouchableOpacity
              style={styles.copyButton}
              activeOpacity={0.8}
              onPress={() =>
                Alert.alert(
                  'Referral Code',
                  `Share code ${referralCode} with your friends!`,
                )
              }>
              <Feather name="copy" size={16} color={colors.primary} />
              <Text style={styles.copyText}>Copy</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.shareButton}
            activeOpacity={0.85}
            onPress={handleShareInvite}>
            <Feather name="share-2" size={18} color={colors.white} />
            <Text style={styles.shareButtonText}>Share Invite Link</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>How It Works</Text>
          {[
            {
              step: '1',
              title: 'Share your referral code',
              desc: 'Send your unique code via WhatsApp, SMS, or any app.',
            },
            {
              step: '2',
              title: 'Friend signs up & shops',
              desc: 'Your friend creates a ShopQ account and places an order.',
            },
            {
              step: '3',
              title: 'Earn ₹200 reward',
              desc: 'Enjoy ₹200 discount on your next checkout.',
            },
          ].map(item => (
            <View key={item.step} style={styles.stepRow}>
              <View style={styles.stepCircle}>
                <Text style={styles.stepNumber}>{item.step}</Text>
              </View>
              <View style={styles.stepInfo}>
                <Text style={styles.stepItemTitle}>{item.title}</Text>
                <Text style={styles.stepItemDesc}>{item.desc}</Text>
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
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 14,
  },
  giftBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#EEF0FB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
    color: colors.text,
  },
  heroSubtitle: {
    marginTop: 6,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  codeBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: '#F5F6FD',
    marginBottom: 16,
  },
  codeLabel: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  codeValue: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.primary,
    marginTop: 2,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: colors.white,
  },
  copyText: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  shareButton: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  shareButtonText: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
  stepsCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  stepsTitle: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginBottom: 14,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 12,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEF0FB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  stepInfo: {
    flex: 1,
  },
  stepItemTitle: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  stepItemDesc: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
