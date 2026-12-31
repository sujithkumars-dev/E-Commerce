import React, {useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, type RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Feather from '@react-native-vector-icons/feather';
import LottieView from 'lottie-react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';

import {useCart, type CartItem} from '../context/CartContext';
import {useAuth} from '../context/AuthContext';
import {
  addUserOrder,
  getUserAddresses,
  saveUserAddresses,
  type SavedAddress,
} from '../services/userDataService';
import type {UserStackParamList} from '../Navigation/UserStack';
import {colors} from '../theme/colors';
import {fonts} from '../theme/fonts';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';

type CheckoutRouteProp = RouteProp<UserStackParamList, 'Checkout'>;

type DeliveryAddress = {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  pincode: string;
};

type PaymentMethodId = 'upi' | 'card' | 'cod' | 'netbanking';

type PromoRule = {
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
  minOrder: number;
};

const DEFAULT_ADDRESS: DeliveryAddress = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  pincode: '',
};

const PROMO_CODES: PromoRule[] = [
  {
    code: 'SHOPQ10',
    label: '10% OFF (up to ₹500)',
    type: 'percent',
    value: 10,
    maxDiscount: 500,
    minOrder: 0,
  },
  {
    code: 'SAVE200',
    label: '₹200 OFF on ₹999+',
    type: 'flat',
    value: 200,
    minOrder: 999,
  },
  {
    code: 'WELCOME50',
    label: 'Flat ₹50 OFF',
    type: 'flat',
    value: 50,
    minOrder: 0,
  },
];

const PAYMENT_METHODS: {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  icon: string;
}[] = [
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'Google Pay, PhonePe, Paytm or UPI ID',
    icon: 'smartphone',
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: 'credit-card',
  },
  {
    id: 'netbanking',
    title: 'Net Banking',
    subtitle: 'All major Indian banks supported',
    icon: 'globe',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    subtitle: 'Pay with cash or UPI on delivery',
    icon: 'package',
  },
];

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

const PaymentSchema = Yup.object().shape({
  paymentMethod: Yup.string().required(),
  upiId: Yup.string().when('paymentMethod', {
    is: 'upi',
    then: schema =>
      schema
        .trim()
        .matches(
          /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/,
          'Enter a valid UPI ID (e.g. name@upi)',
        )
        .required('UPI ID is required'),
    otherwise: schema => schema.notRequired(),
  }),
  cardNumber: Yup.string().when('paymentMethod', {
    is: 'card',
    then: schema =>
      schema
        .transform(v => (v ? v.replace(/\s+/g, '') : ''))
        .matches(/^\d{12,19}$/, 'Enter a valid 12-19 digit card number')
        .required('Card number is required'),
    otherwise: schema => schema.notRequired(),
  }),
  cardExpiry: Yup.string().when('paymentMethod', {
    is: 'card',
    then: schema =>
      schema
        .trim()
        .matches(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Enter expiry in MM/YY format')
        .required('Expiry (MM/YY) is required'),
    otherwise: schema => schema.notRequired(),
  }),
  cardCvv: Yup.string().when('paymentMethod', {
    is: 'card',
    then: schema =>
      schema
        .trim()
        .matches(/^\d{3,4}$/, 'Enter a valid 3 or 4 digit CVV')
        .required('CVV is required'),
    otherwise: schema => schema.notRequired(),
  }),
});

function calculateDiscount(rule: PromoRule, subtotal: number): number {
  if (subtotal < rule.minOrder) {
    return 0;
  }
  if (rule.type === 'percent') {
    const raw = Math.round((subtotal * rule.value) / 100);
    return rule.maxDiscount ? Math.min(raw, rule.maxDiscount) : raw;
  }
  return Math.min(rule.value, subtotal);
}

export default function CheckoutScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<UserStackParamList>>();
  const route = useRoute<CheckoutRouteProp>();
  const buyNowItem = route.params?.buyNowItem;

  const {user, userProfile} = useAuth();
  const {cartItems, clearCart} = useCart();

  const checkoutItems: CartItem[] = useMemo(
    () => (buyNowItem ? [buyNowItem] : cartItems),
    [buyNowItem, cartItems],
  );

  // Address state
  const [address, setAddress] = useState<DeliveryAddress>(DEFAULT_ADDRESS);
  const [editingAddress, setEditingAddress] = useState(false);

  // Promo code state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoRule | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Order confirmation state
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmedPaymentTitle, setConfirmedPaymentTitle] = useState('UPI');

  useEffect(() => {
    const loadAddress = async () => {
      if (!user?.uid) {
        return;
      }
      const list = await getUserAddresses(user.uid);
      const primary = list.find(a => a.isDefault) || list[0];
      if (primary) {
        const next: DeliveryAddress = {
          fullName: primary.fullName,
          phone: primary.phone,
          street: primary.street,
          city: primary.city,
          pincode: primary.pincode,
        };
        setAddress(next);
      } else {
        const initial: DeliveryAddress = {
          ...DEFAULT_ADDRESS,
          fullName: userProfile?.fullName || '',
        };
        setAddress(initial);
        setEditingAddress(true);
      }
    };
    loadAddress();
  }, [user?.uid, userProfile?.fullName]);

  const subtotal = useMemo(
    () =>
      checkoutItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
    [checkoutItems],
  );

  const discount = useMemo(() => {
    if (!appliedPromo) {
      return 0;
    }
    return calculateDiscount(appliedPromo, subtotal);
  }, [appliedPromo, subtotal]);

  const deliveryFee = 0;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleSaveAddress = async (values: DeliveryAddress) => {
    const cleaned: DeliveryAddress = {
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      street: values.street.trim(),
      city: values.city.trim(),
      pincode: values.pincode.trim(),
    };

    setAddress(cleaned);
    setEditingAddress(false);
    if (user?.uid) {
      const existing = await getUserAddresses(user.uid);
      const newEntry: SavedAddress = {
        id: `addr_${Date.now()}`,
        ...cleaned,
        isDefault: true,
      };
      const updated = [
        newEntry,
        ...existing.map(a => ({...a, isDefault: false})),
      ];
      await saveUserAddresses(user.uid, updated);
    }
  };

  const applyPromoCode = (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    setPromoError(null);

    if (!normalized) {
      setPromoError('Please enter a promo code.');
      return;
    }

    const matched = PROMO_CODES.find(p => p.code === normalized);
    if (!matched) {
      setPromoError('Invalid promo code. Try SHOPQ10, SAVE200, or WELCOME50.');
      return;
    }

    if (subtotal < matched.minOrder) {
      setPromoError(
        `${matched.code} requires a minimum order of ₹${matched.minOrder}.`,
      );
      return;
    }

    setAppliedPromo(matched);
    setPromoInput(matched.code);
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError(null);
  };

  const handlePlaceOrder = async (selectedMethod: PaymentMethodId) => {
    if (checkoutItems.length === 0) {
      Alert.alert('Empty Checkout', 'No items to place an order.');
      return;
    }

    if (
      editingAddress ||
      !address.fullName.trim() ||
      !address.street.trim() ||
      !address.city.trim() ||
      !/^\d{10}$/.test(address.phone.trim()) ||
      !/^\d{6}$/.test(address.pincode.trim())
    ) {
      Alert.alert(
        'Delivery Address Required',
        'Please save a valid delivery address before placing your order.',
      );
      setEditingAddress(true);
      return;
    }

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const selectedPaymentTitle =
      PAYMENT_METHODS.find(m => m.id === selectedMethod)?.title ||
      selectedMethod;

    if (user?.uid) {
      await addUserOrder(user.uid, {
        id: orderId,
        items: checkoutItems,
        address: {
          id: `addr_${Date.now()}`,
          ...address,
        },
        subtotal,
        discount,
        promoCode: appliedPromo?.code ?? null,
        paymentMethod: selectedPaymentTitle,
        total: finalTotal,
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
      });
    }

    setConfirmedPaymentTitle(selectedPaymentTitle);
    setConfirmedTotal(finalTotal);
    setConfirmedOrderId(orderId);

    if (!buyNowItem) {
      clearCart();
    }
  };

  if (confirmedOrderId) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.successContainer}>
          <LottieView
            source={require('../animation/Success Check.json')}
            autoPlay
            loop={false}
            style={styles.successAnimation}
          />
          <Text style={styles.successTitle}>Order Confirmed!</Text>
          <Text style={styles.successOrderId}>Order ID: {confirmedOrderId}</Text>
          <Text style={styles.successSubtitle}>
            Thank you for shopping with ShopQ. Your order of ₹{confirmedTotal}{' '}
            will be delivered to {address.city} ({address.pincode}).
          </Text>

          <View style={styles.successCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Method</Text>
              <Text style={styles.summaryValue}>{confirmedPaymentTitle}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount Paid</Text>
              <Text style={styles.totalValue}>₹{confirmedTotal}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.continueButton}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Tabs', {screen: 'Home'})}>
            <Text style={styles.continueButtonText}>Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerButton}>
          <Feather name="chevron-left" size={25} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Formik
          initialValues={{
            paymentMethod: 'upi' as PaymentMethodId,
            upiId: '',
            cardNumber: '',
            cardExpiry: '',
            cardCvv: '',
          }}
          validationSchema={PaymentSchema}
          onSubmit={async values => {
            await handlePlaceOrder(values.paymentMethod);
          }}>
          {({
            values: payValues,
            errors: payErrors,
            touched: payTouched,
            handleChange: handlePayChange,
            handleBlur: handlePayBlur,
            setFieldValue: setPayFieldValue,
            setFieldTouched: setPayFieldTouched,
            handleSubmit: handlePaySubmit,
          }) => (
            <>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.scrollContent}>
                {/* 1. Delivery Address */}
                <View style={styles.sectionCard}>
                  <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                      <Feather
                        name="map-pin"
                        size={17}
                        color={colors.primary}
                      />
                      <Text style={styles.sectionTitle}>Delivery Address</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setEditingAddress(prev => !prev)}>
                      <Text style={styles.editLink}>
                        {editingAddress ? 'Cancel' : 'Edit'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {editingAddress ? (
                    <Formik
                      enableReinitialize
                      initialValues={address}
                      validationSchema={AddressSchema}
                      onSubmit={handleSaveAddress}>
                      {({
                        values: addrValues,
                        errors: addrErrors,
                        touched: addrTouched,
                        handleChange: handleAddrChange,
                        handleBlur: handleAddrBlur,
                        handleSubmit: handleAddrSubmit,
                      }) => (
                        <View style={styles.addressForm}>
                          <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            placeholderTextColor={colors.placeholder}
                            value={addrValues.fullName}
                            onChangeText={handleAddrChange('fullName')}
                            onBlur={handleAddrBlur('fullName')}
                          />
                          {addrTouched.fullName && addrErrors.fullName && (
                            <Text style={styles.fieldError}>
                              {addrErrors.fullName}
                            </Text>
                          )}

                          <TextInput
                            style={styles.input}
                            placeholder="10-digit Mobile Number"
                            placeholderTextColor={colors.placeholder}
                            keyboardType="phone-pad"
                            maxLength={10}
                            value={addrValues.phone}
                            onChangeText={handleAddrChange('phone')}
                            onBlur={handleAddrBlur('phone')}
                          />
                          {addrTouched.phone && addrErrors.phone && (
                            <Text style={styles.fieldError}>
                              {addrErrors.phone}
                            </Text>
                          )}

                          <TextInput
                            style={styles.input}
                            placeholder="House / Street / Area"
                            placeholderTextColor={colors.placeholder}
                            value={addrValues.street}
                            onChangeText={handleAddrChange('street')}
                            onBlur={handleAddrBlur('street')}
                          />
                          {addrTouched.street && addrErrors.street && (
                            <Text style={styles.fieldError}>
                              {addrErrors.street}
                            </Text>
                          )}

                          <View style={styles.rowInputs}>
                            <View style={styles.halfInput}>
                              <TextInput
                                style={styles.input}
                                placeholder="City"
                                placeholderTextColor={colors.placeholder}
                                value={addrValues.city}
                                onChangeText={handleAddrChange('city')}
                                onBlur={handleAddrBlur('city')}
                              />
                              {addrTouched.city && addrErrors.city && (
                                <Text style={styles.fieldError}>
                                  {addrErrors.city}
                                </Text>
                              )}
                            </View>
                            <View style={styles.halfInput}>
                              <TextInput
                                style={styles.input}
                                placeholder="Pincode"
                                placeholderTextColor={colors.placeholder}
                                keyboardType="number-pad"
                                maxLength={6}
                                value={addrValues.pincode}
                                onChangeText={handleAddrChange('pincode')}
                                onBlur={handleAddrBlur('pincode')}
                              />
                              {addrTouched.pincode && addrErrors.pincode && (
                                <Text style={styles.fieldError}>
                                  {addrErrors.pincode}
                                </Text>
                              )}
                            </View>
                          </View>

                          <TouchableOpacity
                            style={styles.saveAddressButton}
                            activeOpacity={0.85}
                            onPress={() => handleAddrSubmit()}>
                            <Text style={styles.saveAddressText}>
                              Save Address
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </Formik>
                  ) : (
                    <View>
                      <Text style={styles.addressName}>
                        {address.fullName} • {address.phone}
                      </Text>
                      <Text style={styles.addressDetail}>
                        {address.street}, {address.city} - {address.pincode}
                      </Text>
                    </View>
                  )}
                </View>

          {/* 2. Order Items */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionTitleRow}>
              <Feather name="shopping-bag" size={17} color={colors.primary} />
              <Text style={styles.sectionTitle}>
                Order Items ({checkoutItems.length})
              </Text>
            </View>

            {checkoutItems.map(item => (
              <View key={item.id} style={styles.itemRow}>
                <Image source={{uri: item.image}} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {item.brand} • Qty: {item.quantity}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  ₹{item.price * item.quantity}
                </Text>
              </View>
            ))}
          </View>

          {/* 3. Promo Code */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionTitleRow}>
              <Feather name="tag" size={17} color={colors.primary} />
              <Text style={styles.sectionTitle}>Promo Code</Text>
            </View>

            <View style={styles.promoInputRow}>
              <TextInput
                style={styles.promoInput}
                placeholder="Enter promo code (e.g. SHOPQ10)"
                placeholderTextColor={colors.placeholder}
                autoCapitalize="characters"
                value={promoInput}
                onChangeText={text => {
                  setPromoInput(text);
                  if (promoError) {
                    setPromoError(null);
                  }
                }}
              />
              {appliedPromo ? (
                <TouchableOpacity
                  style={styles.removePromoButton}
                  onPress={handleRemovePromo}>
                  <Text style={styles.removePromoText}>Remove</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.applyPromoButton}
                  onPress={() => applyPromoCode(promoInput)}>
                  <Text style={styles.applyPromoText}>Apply</Text>
                </TouchableOpacity>
              )}
            </View>

            {promoError && <Text style={styles.promoError}>{promoError}</Text>}

            {appliedPromo && (
              <Text style={styles.promoSuccess}>
                {appliedPromo.code} applied! You save ₹{discount}.
              </Text>
            )}

            <View style={styles.couponChipsRow}>
              {PROMO_CODES.map(coupon => {
                const isSelected = appliedPromo?.code === coupon.code;
                return (
                  <TouchableOpacity
                    key={coupon.code}
                    style={[
                      styles.couponChip,
                      isSelected && styles.couponChipSelected,
                    ]}
                    onPress={() => applyPromoCode(coupon.code)}>
                    <Text
                      style={[
                        styles.couponChipCode,
                        isSelected && styles.couponChipCodeSelected,
                      ]}>
                      {coupon.code}
                    </Text>
                    <Text style={styles.couponChipLabel}>{coupon.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* 4. Payment Method */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionTitleRow}>
              <Feather name="credit-card" size={17} color={colors.primary} />
              <Text style={styles.sectionTitle}>Payment Method</Text>
            </View>

            {PAYMENT_METHODS.map(method => {
              const selected = payValues.paymentMethod === method.id;
              return (
                <View key={method.id}>
                  <Pressable
                    style={[
                      styles.paymentOption,
                      selected && styles.paymentOptionSelected,
                    ]}
                    onPress={() => {
                      setPayFieldValue('paymentMethod', method.id);
                      setPayFieldTouched('upiId', false, false);
                      setPayFieldTouched('cardNumber', false, false);
                      setPayFieldTouched('cardExpiry', false, false);
                      setPayFieldTouched('cardCvv', false, false);
                    }}>
                    <View style={styles.paymentLeft}>
                      <Feather
                        name={method.icon as any}
                        size={18}
                        color={selected ? colors.primary : colors.textSecondary}
                      />
                      <View style={styles.paymentTextBlock}>
                        <Text style={styles.paymentTitle}>{method.title}</Text>
                        <Text style={styles.paymentSubtitle}>
                          {method.subtitle}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.radioOuter,
                        selected && styles.radioOuterSelected,
                      ]}>
                      {selected && <View style={styles.radioInner} />}
                    </View>
                  </Pressable>

                  {selected && method.id === 'upi' && (
                    <View>
                      <TextInput
                        style={styles.paymentSubInput}
                        placeholder="Enter UPI ID (e.g. name@okaxis)"
                        placeholderTextColor={colors.placeholder}
                        autoCapitalize="none"
                        value={payValues.upiId}
                        onChangeText={handlePayChange('upiId')}
                        onBlur={handlePayBlur('upiId')}
                      />
                      {payTouched.upiId && payErrors.upiId && (
                        <Text style={styles.paymentErrorText}>
                          {payErrors.upiId}
                        </Text>
                      )}
                    </View>
                  )}

                  {selected && method.id === 'card' && (
                    <View style={styles.cardForm}>
                      <TextInput
                        style={styles.paymentSubInput}
                        placeholder="Card Number"
                        placeholderTextColor={colors.placeholder}
                        keyboardType="number-pad"
                        maxLength={19}
                        value={payValues.cardNumber}
                        onChangeText={handlePayChange('cardNumber')}
                        onBlur={handlePayBlur('cardNumber')}
                      />
                      {payTouched.cardNumber && payErrors.cardNumber && (
                        <Text style={styles.paymentErrorText}>
                          {payErrors.cardNumber}
                        </Text>
                      )}
                      <View style={styles.rowInputs}>
                        <View style={styles.halfInput}>
                          <TextInput
                            style={styles.paymentSubInput}
                            placeholder="MM/YY"
                            placeholderTextColor={colors.placeholder}
                            maxLength={5}
                            value={payValues.cardExpiry}
                            onChangeText={handlePayChange('cardExpiry')}
                            onBlur={handlePayBlur('cardExpiry')}
                          />
                          {payTouched.cardExpiry && payErrors.cardExpiry && (
                            <Text style={styles.paymentErrorText}>
                              {payErrors.cardExpiry}
                            </Text>
                          )}
                        </View>
                        <View style={styles.halfInput}>
                          <TextInput
                            style={styles.paymentSubInput}
                            placeholder="CVV"
                            placeholderTextColor={colors.placeholder}
                            keyboardType="number-pad"
                            secureTextEntry
                            maxLength={4}
                            value={payValues.cardCvv}
                            onChangeText={handlePayChange('cardCvv')}
                            onBlur={handlePayBlur('cardCvv')}
                          />
                          {payTouched.cardCvv && payErrors.cardCvv && (
                            <Text style={styles.paymentErrorText}>
                              {payErrors.cardCvv}
                            </Text>
                          )}
                        </View>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {/* 5. Price Breakdown */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Price Details</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{subtotal}</Text>
            </View>

            {discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Promo Discount ({appliedPromo?.code})
                </Text>
                <Text style={styles.discountValue}>-₹{discount}</Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={styles.freeText}>Free</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>₹{finalTotal}</Text>
            </View>
          </View>
        </ScrollView>

                {/* Bottom Sticky Place Order Button */}
                <View style={styles.bottomBar}>
                  <View>
                    <Text style={styles.bottomTotalLabel}>Total</Text>
                    <Text style={styles.bottomTotalValue}>₹{finalTotal}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.placeOrderButton}
                    activeOpacity={0.85}
                    onPress={() => handlePaySubmit()}>
                    <Text style={styles.placeOrderText}>Place Order</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </Formik>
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
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 24,
  },
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  editLink: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  addressName: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  addressDetail: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginTop: 3,
  },
  addressForm: {
    gap: 8,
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
  saveAddressButton: {
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  saveAddressText: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  itemImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  itemInfo: {
    flex: 1,
    marginHorizontal: 10,
  },
  itemName: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  itemMeta: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  promoInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  promoInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.text,
    backgroundColor: '#FAFAFA',
  },
  applyPromoButton: {
    paddingHorizontal: 18,
    height: 42,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyPromoText: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
  removePromoButton: {
    paddingHorizontal: 14,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePromoText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    color: '#EF4444',
  },
  promoError: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#EF4444',
  },
  promoSuccess: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: fonts.medium,
    color: '#16A34A',
  },
  couponChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  couponChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  couponChipSelected: {
    borderColor: colors.primary,
    backgroundColor: '#EEF0FB',
  },
  couponChipCode: {
    fontSize: 12,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  couponChipCodeSelected: {
    color: colors.primary,
  },
  couponChipLabel: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  paymentOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: '#F5F6FD',
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  paymentTextBlock: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  paymentSubtitle: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  paymentSubInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.text,
    backgroundColor: '#FAFAFA',
    marginBottom: 8,
  },
  cardForm: {
    gap: 2,
  },
  fieldError: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: colors.error,
    marginTop: -4,
  },
  paymentErrorText: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: colors.error,
    marginTop: -4,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  discountValue: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#16A34A',
  },
  freeText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#16A34A',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginTop: 10,
    marginBottom: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  bottomTotalLabel: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  bottomTotalValue: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  placeOrderButton: {
    flex: 1,
    marginLeft: 20,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeOrderText: {
    ...typography.button,
    color: colors.white,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.white,
  },
  successAnimation: {
    width: 120,
    height: 120,
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 22,
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  successOrderId: {
    marginTop: 6,
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
  successSubtitle: {
    marginTop: 10,
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  successCard: {
    width: '100%',
    marginTop: 22,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    backgroundColor: '#FAFAFA',
  },
  continueButton: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  continueButtonText: {
    ...typography.button,
    color: colors.white,
  },
});
