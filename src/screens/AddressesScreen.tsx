import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';
import {Formik} from 'formik';
import * as Yup from 'yup';

import {useAuth} from '../context/AuthContext';
import {
  getUserAddresses,
  saveUserAddresses,
  type SavedAddress,
} from '../services/userDataService';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';

const AddressSchema = Yup.object().shape({
  fullName: Yup.string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .required('Full name is required'),
  phone: Yup.string()
    .trim()
    .matches(/^\d{10}$/, 'Enter a valid 10-digit mobile number')
    .required('Mobile number is required'),
  street: Yup.string()
    .trim()
    .min(5, 'Enter house, street, or area')
    .required('Address is required'),
  city: Yup.string().trim().required('City is required'),
  pincode: Yup.string()
    .trim()
    .matches(/^\d{6}$/, 'Enter a valid 6-digit pincode')
    .required('Pincode is required'),
});

export default function AddressesScreen() {
  const navigation = useNavigation();
  const {user, userProfile} = useAuth();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        if (!user?.uid) {
          setAddresses([]);
          setLoading(false);
          return;
        }
        setLoading(true);
        const list = await getUserAddresses(user.uid);
        if (active) {
          setAddresses(list);
          setLoading(false);
        }
      };
      load();
      return () => {
        active = false;
      };
    }, [user?.uid]),
  );

  const handleSetDefault = async (id: string) => {
    if (!user?.uid) {
      return;
    }
    const updated = addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === id,
    }));
    setAddresses(updated);
    await saveUserAddresses(user.uid, updated);
  };

  const handleDelete = async (id: string) => {
    if (!user?.uid) {
      return;
    }
    const filtered = addresses.filter(addr => addr.id !== id);
    if (filtered.length > 0 && !filtered.some(a => a.isDefault)) {
      filtered[0].isDefault = true;
    }
    setAddresses(filtered);
    await saveUserAddresses(user.uid, filtered);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Saved Addresses</Text>
        <Pressable
          onPress={() => setShowForm(prev => !prev)}
          style={styles.headerButton}>
          <Feather
            name={showForm ? 'x' : 'plus'}
            size={22}
            color={colors.primary}
          />
        </Pressable>
      </View>

      {showForm && (
        <Formik
          enableReinitialize
          initialValues={{
            fullName: userProfile?.fullName || '',
            phone: '',
            street: '',
            city: '',
            pincode: '',
          }}
          validationSchema={AddressSchema}
          onSubmit={async (values, {resetForm}) => {
            if (!user?.uid) {
              return;
            }
            const newAddress: SavedAddress = {
              id: `addr_${Date.now()}`,
              fullName: values.fullName.trim(),
              phone: values.phone.trim(),
              street: values.street.trim(),
              city: values.city.trim(),
              pincode: values.pincode.trim(),
              isDefault: addresses.length === 0,
            };

            const updated = [newAddress, ...addresses];
            setAddresses(updated);
            setShowForm(false);
            resetForm();
            await saveUserAddresses(user.uid, updated);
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
              <Text style={styles.formTitle}>Add New Address</Text>

              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor={colors.placeholder}
                value={values.fullName}
                onChangeText={handleChange('fullName')}
                onBlur={handleBlur('fullName')}
              />
              {touched.fullName && errors.fullName && (
                <Text style={styles.errorText}>{errors.fullName}</Text>
              )}

              <TextInput
                style={styles.input}
                placeholder="10-digit Mobile Number"
                placeholderTextColor={colors.placeholder}
                keyboardType="phone-pad"
                maxLength={10}
                value={values.phone}
                onChangeText={handleChange('phone')}
                onBlur={handleBlur('phone')}
              />
              {touched.phone && errors.phone && (
                <Text style={styles.errorText}>{errors.phone}</Text>
              )}

              <TextInput
                style={styles.input}
                placeholder="House / Street / Area"
                placeholderTextColor={colors.placeholder}
                value={values.street}
                onChangeText={handleChange('street')}
                onBlur={handleBlur('street')}
              />
              {touched.street && errors.street && (
                <Text style={styles.errorText}>{errors.street}</Text>
              )}

              <View style={styles.rowInputs}>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="City"
                    placeholderTextColor={colors.placeholder}
                    value={values.city}
                    onChangeText={handleChange('city')}
                    onBlur={handleBlur('city')}
                  />
                  {touched.city && errors.city && (
                    <Text style={styles.errorText}>{errors.city}</Text>
                  )}
                </View>

                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="Pincode"
                    placeholderTextColor={colors.placeholder}
                    keyboardType="number-pad"
                    maxLength={6}
                    value={values.pincode}
                    onChangeText={handleChange('pincode')}
                    onBlur={handleBlur('pincode')}
                  />
                  {touched.pincode && errors.pincode && (
                    <Text style={styles.errorText}>{errors.pincode}</Text>
                  )}
                </View>
              </View>

              <TouchableOpacity
                style={styles.saveButton}
                activeOpacity={0.85}
                onPress={() => handleSubmit()}>
                <Text style={styles.saveButtonText}>Save Address</Text>
              </TouchableOpacity>
            </View>
          )}
        </Formik>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : addresses.length === 0 && !showForm ? (
        <View style={styles.center}>
          <Feather name="map-pin" size={52} color="#A9ADB3" />
          <Text style={styles.emptyTitle}>No saved addresses</Text>
          <Text style={styles.emptySubtitle}>
            Tap + to add a delivery address.
          </Text>
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <View style={styles.addressCard}>
              <View style={styles.addressHeader}>
                <Text style={styles.addressName}>
                  {item.fullName} • {item.phone}
                </Text>
                {item.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                )}
              </View>
              <Text style={styles.addressDetail}>
                {item.street}, {item.city} - {item.pincode}
              </Text>
              <View style={styles.addressActions}>
                {!item.isDefault && (
                  <TouchableOpacity onPress={() => handleSetDefault(item.id)}>
                    <Text style={styles.actionLink}>Set as Default</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={styles.deleteLink}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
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
  formCard: {
    backgroundColor: colors.white,
    margin: spacing.md,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    gap: 8,
  },
  formTitle: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.text,
    marginBottom: 4,
  },
  input: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.text,
    backgroundColor: '#FAFAFA',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 8,
  },
  halfInput: {
    flex: 1,
  },
  errorText: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: colors.error,
    marginTop: -4,
  },
  saveButton: {
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: 24,
  },
  addressCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addressName: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.text,
    flex: 1,
  },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#EEF0FB',
  },
  defaultBadgeText: {
    fontSize: 11,
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  addressDetail: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  addressActions: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 10,
  },
  actionLink: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  deleteLink: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: '#EF4444',
  },
});
