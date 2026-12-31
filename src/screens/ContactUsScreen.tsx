import React, {useState} from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';
import {Formik} from 'formik';
import * as Yup from 'yup';

import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';

const TOPICS = [
  'Order Issue',
  'Delivery / Pincode',
  'Payment / Refund',
  'Account Help',
] as const;

const ContactSchema = Yup.object().shape({
  message: Yup.string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .required('Please enter your message'),
});

export default function ContactUsScreen() {
  const navigation = useNavigation();
  const [selectedTopic, setSelectedTopic] = useState<string>(TOPICS[0]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Contact Us</Text>
        <View style={styles.headerButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}>
          {/* Quick Contact Options */}
          <TouchableOpacity
            style={styles.contactCard}
            activeOpacity={0.8}
            onPress={() => Linking.openURL('mailto:support@shopq.in')}>
            <View style={[styles.iconBox, {backgroundColor: '#EEF0FB'}]}>
              <Feather name="mail" size={20} color={colors.primary} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Email Support</Text>
              <Text style={styles.contactValue}>support@shopq.in</Text>
            </View>
            <Feather
              name="chevron-right"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactCard}
            activeOpacity={0.8}
            onPress={() => Linking.openURL('tel:18001234567')}>
            <View style={[styles.iconBox, {backgroundColor: '#E6F9F2'}]}>
              <Feather name="phone" size={20} color="#00A878" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Customer Care</Text>
              <Text style={styles.contactValue}>+91 1800-123-4567</Text>
            </View>
            <Feather
              name="chevron-right"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <View style={styles.contactCard}>
            <View style={[styles.iconBox, {backgroundColor: '#FFF4E5'}]}>
              <Feather name="clock" size={20} color="#F4921A" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Support Hours</Text>
              <Text style={styles.contactValue}>
                Mon – Sat, 9:00 AM – 8:00 PM IST
              </Text>
            </View>
          </View>

          {/* Send Message Form */}
          <Formik
            initialValues={{message: ''}}
            validationSchema={ContactSchema}
            onSubmit={(_values, {resetForm}) => {
              const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
              resetForm();
              Alert.alert(
                'Request Submitted',
                `Your support ticket (${ticketId}) for "${selectedTopic}" has been received. Our team will reply within 24 hours.`,
              );
            }}>
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
            }) => (
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Send us a message</Text>
                <Text style={styles.fieldLabel}>Select Topic</Text>
                <View style={styles.topicsRow}>
                  {TOPICS.map(topic => {
                    const active = selectedTopic === topic;
                    return (
                      <Pressable
                        key={topic}
                        style={[
                          styles.topicChip,
                          active && styles.topicChipActive,
                        ]}
                        onPress={() => setSelectedTopic(topic)}>
                        <Text
                          style={[
                            styles.topicText,
                            active && styles.topicTextActive,
                          ]}>
                          {topic}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.fieldLabel}>Message</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Write your query or order ID here..."
                  placeholderTextColor={colors.placeholder}
                  multiline
                  textAlignVertical="top"
                  value={values.message}
                  onChangeText={handleChange('message')}
                  onBlur={handleBlur('message')}
                />
                {touched.message && errors.message && (
                  <Text style={styles.errorText}>{errors.message}</Text>
                )}

                <TouchableOpacity
                  style={styles.submitButton}
                  activeOpacity={0.85}
                  onPress={() => handleSubmit()}>
                  <Text style={styles.submitButtonText}>Submit Request</Text>
                </TouchableOpacity>
              </View>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  flex: {
    flex: 1,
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
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  contactLabel: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  contactValue: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  formTitle: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  topicsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  topicChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FAFAFA',
  },
  topicChipActive: {
    borderColor: colors.primary,
    backgroundColor: '#EEF0FB',
  },
  topicText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
  },
  topicTextActive: {
    color: colors.primary,
    fontFamily: fonts.semiBold,
  },
  textArea: {
    height: 110,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.text,
    backgroundColor: '#FAFAFA',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.error,
    marginBottom: 10,
  },
  submitButton: {
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  submitButtonText: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});
